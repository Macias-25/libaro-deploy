import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const rows = await prisma.faq.findMany({ orderBy: { order: "asc" } });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const d = await req.json().catch(() => ({}));
  if (!d.question || !d.answer) return NextResponse.json({ error: "Pregunta y respuesta son obligatorias" }, { status: 400 });
  const max = await prisma.faq.aggregate({ _max: { order: true } });
  const f = await prisma.faq.create({
    data: { question: d.question, answer: d.answer, order: (max._max.order ?? -1) + 1, active: d.active !== false },
  });
  return NextResponse.json(f);
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id, question, answer, order, active } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  const f = await prisma.faq.update({
    where: { id: Number(id) },
    data: {
      question: question ?? undefined,
      answer: answer ?? undefined,
      order: order !== undefined ? Number(order) : undefined,
      active: active !== undefined ? Boolean(active) : undefined,
    },
  });
  return NextResponse.json(f);
}

export async function DELETE(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Falta el id" }, { status: 400 });
  await prisma.faq.delete({ where: { id: Number(id) } });
  return NextResponse.json({ ok: true });
}
