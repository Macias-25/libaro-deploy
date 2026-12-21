import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const rows = await prisma.paintColor.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(rows);
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id, name, family, tone, hex, order, active } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  const c = await prisma.paintColor.update({
    where: { id: Number(id) },
    data: {
      name: name ?? undefined,
      family: family ?? undefined,
      tone: tone ?? undefined,
      hex: hex ?? undefined,
      order: order !== undefined ? Number(order) : undefined,
      active: active !== undefined ? Boolean(active) : undefined,
    },
  });
  return NextResponse.json(c);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { name, family, tone, hex } = await req.json().catch(() => ({}));
  if (!name || !hex) return NextResponse.json({ error: "Nombre y color son obligatorios" }, { status: 400 });
  const max = await prisma.paintColor.aggregate({ _max: { order: true } });
  const c = await prisma.paintColor.create({
    data: {
      name, family: family || "Metalizados y acabados especiales",
      tone: tone || "Neutros", hex, order: (max._max.order ?? -1) + 1,
    },
  });
  return NextResponse.json(c);
}

export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  await prisma.paintColor.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
