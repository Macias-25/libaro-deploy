import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const rows = await prisma.siteSetting.findMany();
  return NextResponse.json(Object.fromEntries(rows.map((r) => [r.key, r.value])));
}

export async function PUT(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const data = (await req.json().catch(() => ({}))) as Record<string, string>;
  // una sola transacción: todas las claves se guardan de una vez (más rápido y atómico)
  await prisma.$transaction(
    Object.entries(data).map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        update: { value: String(value ?? "") },
        create: { key, value: String(value ?? "") },
      })
    )
  );
  return NextResponse.json({ ok: true });
}
