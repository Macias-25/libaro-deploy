import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const rows = await prisma.beforeAfter.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const d = await req.json().catch(() => ({}));
  const name = String(d.name || "").trim();
  const beforeImageUrl = String(d.beforeImageUrl || "").trim();
  const afterImageUrl = String(d.afterImageUrl || "").trim();
  if (!name || !beforeImageUrl || !afterImageUrl) {
    return NextResponse.json({ error: "Nombre, foto 'antes' y foto 'después' son obligatorios" }, { status: 400 });
  }
  const row = await prisma.beforeAfter.create({
    data: {
      name,
      beforeImageUrl,
      afterImageUrl,
      order: Number(d.order) || 99,
      active: d.active !== false,
    },
  });
  return NextResponse.json(row);
}
