import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import { join, basename, extname } from "path";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

const IMAGE_MIME = new Set(Object.values(MIME));

const uploadDir = () =>
  process.env.UPLOAD_DIR || join(process.cwd(), "data", "uploads");

export async function GET(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  // Solo el nombre del archivo, sin rutas (evita path traversal)
  const safe = basename(name);
  const ext = extname(safe).toLowerCase();
  if (!MIME[ext]) {
    return NextResponse.json({ error: "Tipo no permitido" }, { status: 400 });
  }
  const wantThumb = Boolean(new URL(req.url).searchParams.get("t"));

  // 1) caché de disco (rápida): si está, se sirve por streaming
  let filePath = join(uploadDir(), safe);
  let type = MIME[ext];
  if (wantThumb) {
    const thumb = join(uploadDir(), `${safe}.thumb.webp`);
    try {
      const st = await stat(thumb);
      if (st.isFile()) { filePath = thumb; type = "image/webp"; }
    } catch { /* sin miniatura en disco: se intenta con la BD */ }
  }

  try {
    const st = await stat(filePath);
    if (st.isFile()) {
      // lectura por streaming: no bloquea el servidor aunque carguen varias imágenes a la vez
      const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
      return new NextResponse(stream, {
        status: 200,
        headers: {
          "Content-Type": type,
          "Cache-Control": "public, max-age=31536000, immutable",
          "Content-Length": String(st.size),
        },
      });
    }
  } catch { /* no está en disco: se sirve desde la BD */ }

  // 2) FUENTE DURABLE: la base de datos (las imágenes viven ahí y sobreviven
  //    a reinicios y publicaciones aunque el disco se recicle)
  try {
    const rows = await prisma.$queryRawUnsafe<{ bytes: Buffer; thumb: Buffer | null; mime: string }[]>(
      `SELECT bytes, thumb, mime FROM Media WHERE name = ?`, safe
    );
    const row = rows[0];
    if (!row) {
      return NextResponse.json({ error: "No encontrada" }, { status: 404 });
    }
    const mime = IMAGE_MIME.has(row.mime) ? row.mime : MIME[ext];
    const data: Buffer = wantThumb && row.thumb && row.thumb.length ? row.thumb : row.bytes;
    const outType = wantThumb && row.thumb && row.thumb.length ? "image/webp" : mime;
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": outType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(data.length),
      },
    });
  } catch {
    return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  }
}
