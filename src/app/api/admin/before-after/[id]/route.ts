import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  if (!Number.isInteger(Number(id))) {
    return NextResponse.json({ error: "ID no válido" }, { status: 400 });
  }
  const d = await req.json().catch(() => ({}));
  const row = await prisma.beforeAfter.update({
    where: { id: Number(id) },
    data: {
      name: d.name !== undefined ? String(d.name).trim() : undefined,
      beforeImageUrl: d.beforeImageUrl !== undefined ? String(d.beforeImageUrl).trim() : undefined,
      afterImageUrl: d.afterImageUrl !== undefined ? String(d.afterImageUrl).trim() : undefined,
      order: d.order !== undefined ? Number(d.order) : undefined,
      active: d.active !== undefined ? Boolean(d.active) : undefined,
    },
  });
  return NextResponse.json(row);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  if (!Number.isInteger(Number(id))) {
    return NextResponse.json({ error: "ID no válido" }, { status: 400 });
  }
  await prisma.beforeAfter.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
