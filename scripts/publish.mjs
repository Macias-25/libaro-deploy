#!/usr/bin/env node
/**
 * Publica el sitio LÍBARO conservando los cambios manuales del panel /admin.
 *
 * Flujo:
 *  1. Exporta el estado actual del sitio publicado (BD SQLite + imágenes subidas).
 *  2. Sincroniza la BD local con lo que hay en la nube.
 *  3. Arma el stage con el build standalone + BD actual + imágenes (media-payload).
 *  4. Ejecuta `zcode-site check` y `zcode-site deploy`.
 *
 * Requisito previo: `npm run build` con DATABASE_URL apuntando a la BD local
 * (el build debe incluir .next/standalone).
 *
 * Uso: node scripts/publish.mjs [--skip-export]
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { DatabaseSync } from "node:sqlite";
import { spawnSync } from "child_process";

const ROOT = "/home/z/my-project/libaro";
const STAGE = path.join(ROOT, ".zcode-site/stage");
const LOCAL_DB = "/home/z/my-project/db/custom.db";
const BACKUPS = "/home/z/my-project/db/backups";
const LAST_HASH = "/home/z/my-project/db/last-deployed.hash";
const MEDIA_DIR = path.join(ROOT, "media-cloud");
const URL = "https://libaro-muebles-eca9.zai-ai.site";
const ADMIN_SECRET = "1eee6e93fb264591e2c511cc198fd51a345d168d5c9010c3";
const ZSITE = "/home/z/my-project/skills/site-deploy/scripts/zcode-site.mjs";

const log = (...a) => console.log("[publish]", ...a);
const die = (msg) => { console.error("[publish] ERROR:", msg); process.exit(1); };

async function exportCloudState() {
  const res = await fetch(`${URL}/api/admin/export`, {
    headers: { "x-export-key": ADMIN_SECRET },
  });
  if (!res.ok) {
    throw new Error(`export no disponible (HTTP ${res.status})`);
  }
  const data = await res.json();
  // 1) sincronizar BD local con el estado de la nube
  fs.mkdirSync(path.dirname(LOCAL_DB), { recursive: true });
  fs.writeFileSync(LOCAL_DB, Buffer.from(data.db, "base64"));
  log(`BD de la nube guardada en ${LOCAL_DB} (${data.db.length} b64 chars)`);
  // 2) guardar imágenes subidas
  fs.rmSync(MEDIA_DIR, { recursive: true, force: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  for (const f of data.files || []) {
    fs.writeFileSync(path.join(MEDIA_DIR, f.name), Buffer.from(f.b64, "base64"));
  }
  log(`${(data.files || []).length} imágenes del panel guardadas en ${MEDIA_DIR}`);
  return data;
}

function buildStage() {
  const standalone = path.join(ROOT, ".next/standalone");
  if (!fs.existsSync(path.join(standalone, "server.js"))) {
    die("No existe .next/standalone; ejecuta primero: DATABASE_URL=\"file:/home/z/my-project/db/custom.db\" npm run build");
  }
  fs.rmSync(STAGE, { recursive: true, force: true });
  fs.cpSync(standalone, STAGE, { recursive: true });
  fs.rmSync(path.join(STAGE, "data"), { recursive: true, force: true });
  fs.rmSync(path.join(STAGE, "data.db"), { force: true });
  // estáticos de Next (JS/CSS)
  fs.cpSync(path.join(ROOT, ".next/static"), path.join(STAGE, ".next/static"), { recursive: true });
  // públicos (img/, favicon…)
  fs.rmSync(path.join(STAGE, "public"), { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, "public"), path.join(STAGE, "public"), { recursive: true });
  // BD actual (recién sincronizada con la nube)
  fs.mkdirSync(path.join(STAGE, "prisma"), { recursive: true });
  fs.copyFileSync(LOCAL_DB, path.join(STAGE, "prisma/libaro.db"));
  // la BD del paquete va SIN los blobs de imágenes (límite del paquete: 25 MB
  // por archivo); las imágenes viajan como archivos en media-payload y quedan
  // en los respaldos históricos de /home/z/my-project/db/backups
  try {
    const db = new DatabaseSync(path.join(STAGE, "prisma/libaro.db"));
    db.exec("DELETE FROM Media");
    db.exec("VACUUM");
    db.close();
    log("BD del paquete depurada (sin blobs; tamaño controlado)");
  } catch (e) { log("depuración de Media omitida:", e.message); }
  // migración idempotente que se aplica al arrancar el servidor en la nube
  fs.writeFileSync(path.join(STAGE, "migrate.js"), MIGRATE_JS);
  // imágenes subidas en la nube -> se restauran al arranque
  fs.rmSync(path.join(STAGE, "media-payload"), { recursive: true, force: true });
  if (fs.existsSync(MEDIA_DIR)) {
    fs.cpSync(MEDIA_DIR, path.join(STAGE, "media-payload"), { recursive: true });
  }
  // sin .env en el paquete
  fs.rmSync(path.join(STAGE, ".env"), { force: true });
  log("stage armado en", STAGE);
}

// migración idempotente: se ejecuta en cada arranque y añade columnas que falten
const MIGRATE_JS = `const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const MIME_BY_EXT = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".gif": "image/gif", ".svg": "image/svg+xml" };
(async () => {
  const p = new PrismaClient();
  try {
    await p.$executeRawUnsafe(\`ALTER TABLE Category ADD COLUMN modalities TEXT NOT NULL DEFAULT 'RENOVACION,FABRICADO'\`);
    console.log('[migrate] Category.modalities añadida');
  } catch (e) { /* ya existe: nada que hacer */ }
  try {
    // tabla BeforeAfter: pares antes/después por mueble
    await p.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS BeforeAfter (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, beforeImageUrl TEXT NOT NULL, afterImageUrl TEXT NOT NULL, order INTEGER NOT NULL DEFAULT 0, active BOOLEAN NOT NULL DEFAULT 1)');
    console.log('[migrate] tabla BeforeAfter lista');
  } catch (e) { console.log('[migrate] BeforeAfter omitido:', e.message); }
  try {
    // tabla Media: imágenes dentro de la BD (sobreviven al reciclaje del disco)
    await p.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS Media (name TEXT PRIMARY KEY, bytes BLOB NOT NULL, thumb BLOB, mime TEXT NOT NULL, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP)');
    console.log('[migrate] tabla Media lista');
    // respaldo: copiar a la BD las imágenes que existan solo en el disco temporal
    const dir = process.env.UPLOAD_DIR;
    if (dir && fs.existsSync(dir)) {
      const rows = await p.$queryRawUnsafe('SELECT name FROM Media');
      const have = new Set(rows.map((r) => r.name));
      let copied = 0;
      for (const f of fs.readdirSync(dir)) {
        if (f.endsWith('.thumb.webp') || have.has(f)) continue;
        const mime = MIME_BY_EXT[path.extname(f).toLowerCase()];
        if (!mime) continue;
        const bytes = fs.readFileSync(path.join(dir, f));
        let thumb = null;
        try { thumb = fs.readFileSync(path.join(dir, f + '.thumb.webp')); } catch {}
        await p.$executeRawUnsafe('INSERT INTO Media (name, bytes, thumb, mime) VALUES (?, ?, ?, ?) ON CONFLICT(name) DO NOTHING', f, bytes, thumb, mime);
        copied++;
      }
      console.log('[migrate] ' + copied + ' imágenes del disco respaldadas en la BD');
    }
  } catch (e) { console.log('[migrate] Media omitido:', e.message); }
  await p.$disconnect();
  process.exit(0);
})().catch((e) => { console.error('[migrate]', e.message); process.exit(0); });
`;

function writeStartSh() {
  const sh = `#!/usr/bin/env bash
# ZCode Sites start.sh para el sitio LÍBARO (Next.js standalone + SQLite + Prisma)
set -euo pipefail
cd "$(dirname "\${BASH_SOURCE[0]}")"

export NODE_ENV=production
export PORT="\${PORT:-3000}"
export HOST=0.0.0.0 HOSTNAME=0.0.0.0
export NODE_OPTIONS="\${NODE_OPTIONS:---max-old-space-size=768}"

# Almacenamiento writable (temporal en la nube, se pierde al reciclarse la instancia)
export DATA_DIR="\${DATA_DIR:-$PWD/data}"
mkdir -p "$DATA_DIR"

# Base de datos SQLite: se crea desde la copia incluida en el paquete si no existe
export DATABASE_URL="file:$DATA_DIR/libaro.db"
if [ ! -f "$DATA_DIR/libaro.db" ]; then
  cp prisma/libaro.db "$DATA_DIR/libaro.db"
fi

# Carpeta de imágenes subidas por el administrador (se sirven vía /api/media)
export UPLOAD_DIR="$DATA_DIR/uploads"
mkdir -p "$UPLOAD_DIR"
# Restaurar imágenes incluidas en el paquete (solo las que falten)
if [ -d "$PWD/media-payload" ]; then
  find "$PWD/media-payload" -type f -maxdepth 1 -exec cp -n {} "$UPLOAD_DIR/" \\; 2>/dev/null || true
fi

# Migración idempotente de la BD (añade columnas nuevas si faltan)
node migrate.js || true

# Secreto para firmar la sesión del administrador (fijo para no cerrar sesiones al reiniciar)
export ADMIN_SECRET="\${ADMIN_SECRET:-${ADMIN_SECRET}}"

exec node server.js
`;
  fs.writeFileSync(path.join(STAGE, "start.sh"), sh);
  fs.chmodSync(path.join(STAGE, "start.sh"), 0o755);
  log("start.sh escrito (con restauración de media-payload)");
}

function run(cmd, args) {
  const r = spawnSync("node", [ZSITE, ...args], { cwd: ROOT, stdio: "inherit" });
  if (r.status !== 0) die(`comando falló: zcode-site ${args.join(" ")}`);
}

// "peso" de una BD: total de registros de contenido (productos, categorías,
// imágenes, textos...). Sirve para detectar si la nube retrocedió de datos.
function dbScore(file) {
  try {
    const db = new DatabaseSync(file, { readOnly: true });
    const q = (sql) => { try { return Number(db.prepare(sql).get().n) || 0; } catch { return 0; } };
    const score =
      q("SELECT COUNT(*) n FROM Product") +
      q("SELECT COUNT(*) n FROM Category") +
      q("SELECT COUNT(*) n FROM Media") +
      q("SELECT COUNT(*) n FROM SiteSetting") +
      q("SELECT COUNT(*) n FROM Faq") +
      q("SELECT COUNT(*) n FROM Page") +
      q("SELECT COUNT(*) n FROM BeforeAfter");
    db.close();
    return score;
  } catch { return -1; }
}

function migrateDb() {
  const mig = spawnSync("node", ["scripts/migrate.mjs"], {
    cwd: ROOT,
    env: { ...process.env, DATABASE_URL: `file:${LOCAL_DB}` },
    stdio: "inherit",
  });
  if (mig.status !== 0) die("la migración de la BD falló");
}

// hash sobre la BD "depurada" (sin blobs de Media), que es lo que realmente
// se empaqueta; así los blobs que la nube re-agrega al arrancar no provocan
// redespliegues inútiles
function slimHash(file) {
  const tmp = path.join(BACKUPS, ".hash-tmp.db");
  fs.copyFileSync(file, tmp);
  try {
    const db = new DatabaseSync(tmp);
    db.exec("DELETE FROM Media");
    db.exec("VACUUM");
    db.close();
    return crypto.createHash("sha256").update(fs.readFileSync(tmp)).digest("hex");
  } finally { try { fs.rmSync(tmp); } catch {} }
}

(async () => {
  const skipExport = process.argv.includes("--skip-export");
  let force = process.argv.includes("--force");
  if (skipExport) {
    log("--skip-export: se usa la BD local tal cual (solo emergencias)");
  } else {
    // SIN ESTE EXPORT NO SE PUBLICA: desplegar sin el estado actual de la
    // nube podría borrar cambios hechos por el administrador.
    const ok = await exportCloudState().then(() => true)
      .catch((e) => { log("export falló:", e.message); return false; });
    if (!ok) {
      die("no se pudo exportar el estado de la nube; publicación cancelada para no perder datos");
    }
  }
  migrateDb();

  // el respaldo anterior más reciente (antes de guardar el de ahora)
  const prevBackup = (() => {
    try {
      const list = fs.readdirSync(BACKUPS).filter((f) => f.startsWith("db-")).sort();
      return list.length ? path.join(BACKUPS, list[list.length - 1]) : null;
    } catch { return null; }
  })();

  // AUTO-RESTAURACIÓN: si la nube regresó con menos contenido que el último
  // respaldo (el servidor se reinició y perdió la BD), se restaura el
  // respaldo en vez de publicar el retroceso.
  if (prevBackup && fs.existsSync(prevBackup)) {
    const cloudScore = dbScore(LOCAL_DB);
    const backupScore = dbScore(prevBackup);
    if (cloudScore >= 0 && backupScore > cloudScore && cloudScore < backupScore * 0.95) {
      log(`¡RETROCESO DETECTADO! nube=${cloudScore} < respaldo=${backupScore}; restaurando el respaldo`);
      fs.copyFileSync(prevBackup, LOCAL_DB);
      migrateDb();
      force = true; // restaurar obliga a redesplegar
    }
  }

  // respaldo histórico: cada estado queda guardado, nunca se pierde nada
  try {
    fs.mkdirSync(BACKUPS, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 17);
    fs.copyFileSync(LOCAL_DB, path.join(BACKUPS, `db-${stamp}.db`));
    const olds = fs.readdirSync(BACKUPS).filter((f) => f.startsWith("db-")).sort();
    while (olds.length > 40) { fs.rmSync(path.join(BACKUPS, olds.shift())); }
    log("respaldo guardado:", stamp);
  } catch (e) { log("respaldo omitido:", e.message); }

  // si la BD no cambió desde la última publicación, no hace falta redesplegar
  const hash = slimHash(LOCAL_DB);
  if (!force && fs.existsSync(LAST_HASH) && fs.readFileSync(LAST_HASH, "utf8").trim() === hash) {
    log("SIN CAMBIOS: la BD es idéntica a la última publicación; no se redespliega.");
    return;
  }

  buildStage();
  writeStartSh();
  run("check", ["check", ".zcode-site/stage"]);
  run("deploy", ["deploy", ".zcode-site/stage"]);
  fs.writeFileSync(LAST_HASH, hash);
  log("PUBLICACIÓN COMPLETA:", URL);
})().catch((e) => die(e.message));
