import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const pages = await prisma.page.findMany({ orderBy: { slug: "asc" } });
  return NextResponse.json(pages);
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { slug, title, body } = await req.json().catch(() => ({}));
  if (!slug) return NextResponse.json({ error: "Falta el slug" }, { status: 400 });
  const page = await prisma.page.update({
    where: { slug },
    data: { title: title ?? undefined, body: body ?? undefined },
  });
  return NextResponse.json(page);
}
