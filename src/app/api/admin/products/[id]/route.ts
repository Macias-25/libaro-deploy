import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  const d = await req.json().catch(() => ({}));
  const p = await prisma.product.update({
    where: { id: Number(id) },
    data: {
      name: d.name,
      description: d.description || "",
      modality: d.modality,
      services: Array.isArray(d.services) ? d.services.join(",") : d.services || "",
      category: d.category,
      imageUrl: d.imageUrl || null,
      order: Number(d.order) || 99,
      active: d.active !== false,
    },
  });
  return NextResponse.json(p);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await params;
  await prisma.product.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
