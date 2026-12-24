// Migración idempotente de la BD SQLite de LÍBARO.
// Se puede ejecutar cuantas veces sea necesario; ignora los cambios ya aplicados.
// Uso: node scripts/migrate.mjs   (usa DATABASE_URL o la BD local por defecto)
const path = "/home/z/my-project/db/custom.db";

const MEDIA_DDL =
  "CREATE TABLE IF NOT EXISTS Media (name TEXT PRIMARY KEY, bytes BLOB NOT NULL, thumb BLOB, mime TEXT NOT NULL, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP)";

const BEFORE_AFTER_DDL =
  "CREATE TABLE IF NOT EXISTS BeforeAfter (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, beforeImageUrl TEXT NOT NULL, afterImageUrl TEXT NOT NULL, order INTEGER NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT 1)";

const MIME_BY_EXT = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml",
};

async function main() {
  const { PrismaClient } = await import("@prisma/client").then((m) => ({ PrismaClient: m.PrismaClient }));
  const prisma = new PrismaClient();

  // 1) Category.modalities (secciones del catálogo en que se muestra la categoría)
  try {
    await prisma.$executeRawUnsafe(
      `ALTER TABLE Category ADD COLUMN modalities TEXT NOT NULL DEFAULT 'RENOVACION,FABRICADO'`
    );
    console.log("igrate] Category.modalities añadida");
  } catch (e) {
    if (String(e.message).includes("duplicate column")) {
      console.log("igrate] Category.modalities ya existe");
    } else {
      throw e;
    }
  }

  // 2) Tabla Media: imágenes dentro de la BD (duran lo mismo que los datos)
  await prisma.$executeRawUnsafe(MEDIA_DDL);
  console.log("igrate] tabla Media lista");

  // 2b) Tabla BeforeAfter: pares de fotos antes/después por mueble
  await prisma.$executeRawUnsafe(BEFORE_AFTER_DDL);
  console.log("igrate] tabla BeforeAfter lista");

  // 3) Respaldo: copiar a la BD las imágenes que existan solo en el disco
  //    (así las fotos ya subidas quedan protegidas con la BD)
  try {
    const fs = await import("fs");
    const pathM = await import("path");
    const dir = process.env.UPLOAD_DIR;
    if (dir && fs.existsSync(dir)) {
      const rows = await prisma.$queryRawUnsafe("SELECT name FROM Media");
      const have = new Set(rows.map((r) => r.name));
      let copied = 0;
      for (const f of fs.readdirSync(dir)) {
        if (f.endsWith(".thumb.webp") || have.has(f)) continue;
        const ext = pathM.extname(f).toLowerCase();
        const mime = MIME_BY_EXT[ext];
        if (!mime) continue;
        const bytes = fs.readFileSync(pathM.join(dir, f));
        let thumb = null;
        try { thumb = fs.readFileSync(pathM.join(dir, `${f}.thumb.webp`)); } catch {}
        await prisma.$executeRawUnsafe(
          `INSERT INTO Media (name, bytes, thumb, mime) VALUES (?, ?, ?, ?)
           ON CONFLICT(name) DO NOTHING`,
          f, bytes, thumb, mime
        );
        copied++;
      }
      console.log(`igrate] ${copied} imágenes del disco respaldadas en la BD`);
    }
  } catch (e) {
    console.log("igrate] respaldo de imágenes al disco omitido:", e.message);
  }

  // 4) Normalizar modalidades de productos (valores válidos, sin espacios)
  const products = await prisma.product.findMany({ select: { id: true, modality: true } });
  for (const p of products) {
    const norm = String(p.modality || "")
      .split(",").map((x) => x.trim()).filter((x) => x === "RENOVACION" || x === "FABRICADO")
      .join(",");
    if (norm && norm !== p.modality) {
      await prisma.product.update({ where: { id: p.id }, data: { modality: norm } });
      console.log(`igrate] producto ${p.id}: modalidad normalizada -> ${norm}`);
    }
  }

  await prisma.$disconnect();
  console.log("igrate] OK");
}

main().catch((e) => { console.error("igrate] ERROR:", e.message); process.exit(1); });
