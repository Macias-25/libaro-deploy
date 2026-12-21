import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const rows = await prisma.category.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { name, modalities } = await req.json().catch(() => ({}));
  if (!name) return NextResponse.json({ error: "Falta el nombre" }, { status: 400 });
  const max = await prisma.category.aggregate({ _max: { order: true } });
  const c = await prisma.category.create({
    data: {
      name,
      order: (max._max.order ?? -1) + 1,
      modalities: modalities || "RENOVACION,FABRICADO",
    },
  });
  return NextResponse.json(c);
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id, name, order, active, modalities } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  const c = await prisma.category.update({
    where: { id: Number(id) },
    data: {
      name: name ?? undefined,
      order: order !== undefined ? Number(order) : undefined,
      active: active !== undefined ? Boolean(active) : undefined,
      modalities: modalities ?? undefined,
    },
  });
  return NextResponse.json(c);
}

export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  await prisma.category.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
