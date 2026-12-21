import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/auth";
import { readFileSync, readdirSync, statSync, existsSync } from "fs";
import { join, basename } from "path";

export const dynamic = "force-dynamic";

// Descarga el estado completo del sitio en la nube: base de datos + imágenes
// subidas por el administrador. Sirve para que cada nueva publicación
// conserve los cambios manuales hechos en /admin.
// Autorización: sesión de administrador O cabecera x-export-key con ADMIN_SECRET.

const dbPath = () => (process.env.DATABASE_URL || "").replace(/^file:/, "");

export async function GET(req: Request) {
  const sessionOk = await getAdminEmail();
  const key = req.headers.get("x-export-key") || "";
  const secret = process.env.ADMIN_SECRET || "";
  if (!sessionOk && !(secret && key === secret)) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const db = dbPath();
  if (!db || !existsSync(db)) {
    return NextResponse.json({ error: "Base de datos no encontrada" }, { status: 500 });
  }

  const files: { name: string; b64: string }[] = [];
  const uploadDir = process.env.UPLOAD_DIR || join(process.cwd(), "data", "uploads");
  if (existsSync(uploadDir)) {
    let total = 0;
    for (const f of readdirSync(uploadDir)) {
      const p = join(uploadDir, f);
      try {
        if (!statSync(p).isFile()) continue;
        const buf = readFileSync(p);
        total += buf.length;
        if (total > 120 * 1024 * 1024) break; // límite de seguridad
        files.push({ name: basename(f), b64: buf.toString("base64") });
      } catch { /* omitir archivos ilegibles */ }
    }
  }

  return NextResponse.json({
    db: readFileSync(db).toString("base64"),
    files,
  });
}
