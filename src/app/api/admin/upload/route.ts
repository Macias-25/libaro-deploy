import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { randomBytes } from "crypto";

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

const uploadDir = () =>
  process.env.UPLOAD_DIR || join(process.cwd(), "data", "uploads");

export async function POST(req: Request) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const ct = req.headers.get("content-type") || "";
  let buf: Buffer;
  let mime: string;

  if (ct.includes("multipart/form-data")) {
    // binario puro: hasta ~25% más rápido y menos memoria que base64
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Archivo no válido" }, { status: 400 });
    }
    mime = file.type || "image/jpeg";
    buf = Buffer.from(await file.arrayBuffer());
  } else {
    // compatibilidad con el formato base64 antiguo
    const { data, mime: m } = await req.json().catch(() => ({}));
    if (!data || !m || !EXT[m]) {
      return NextResponse.json({ error: "Archivo no válido (usa JPG, PNG, WEBP o GIF)" }, { status: 400 });
    }
    mime = m;
    buf = Buffer.from(String(data).split(",").pop() || "", "base64");
  }

  if (!EXT[mime]) {
    return NextResponse.json({ error: "Archivo no válido (usa JPG, PNG, WEBP o GIF)" }, { status: 400 });
  }
  if (buf.length > 8 * 1024 * 1024) {
    return NextResponse.json({ error: "La imagen no debe superar 8 MB" }, { status: 400 });
  }

  const name = `${Date.now()}-${randomBytes(4).toString("hex")}.${EXT[mime]}`;

  // miniatura para vistas previas del panel (el original nunca se modifica)
  let thumb: Buffer | null = null;
  if (mime !== "image/svg+xml") {
    try {
      const sharp = (await import("sharp")).default;
      thumb = await sharp(buf)
        .rotate() // respeta la orientación EXIF solo en la miniatura
        .resize(480, 480, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();
    } catch {
      /* si falla, la ruta /api/media sirve el original como respaldo */
    }
  }

  // 1) FUENTE DURABLE: dentro de la base de datos SQLite.
  //    La BD se respalda en cada publicación y sobrevive a reinicios,
  //    así la foto no se pierde aunque el disco temporal se recicle.
  try {
    await prisma.$executeRawUnsafe(
      `INSERT INTO Media (name, bytes, thumb, mime) VALUES (?, ?, ?, ?)
       ON CONFLICT(name) DO UPDATE SET bytes = excluded.bytes, thumb = excluded.thumb, mime = excluded.mime`,
      name, buf, thumb, mime
    );
  } catch (e) {
    return NextResponse.json(
      { error: "No se pudo guardar la imagen en la base de datos" },
      { status: 500 }
    );
  }

  // 2) Caché en disco para servir más rápido (prescindible: si falta, se sirve desde la BD)
  try {
    const dir = uploadDir();
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name), buf);
    if (thumb) await writeFile(join(dir, `${name}.thumb.webp`), thumb);
  } catch {
    /* el disco es temporal; la BD ya tiene la imagen */
  }

  // Se sirve por la ruta /api/media para que funcione en producción
  return NextResponse.json({
    url: `/api/media/${name}`,
    thumbUrl: `/api/media/${name}?t=1`,
  });
}
