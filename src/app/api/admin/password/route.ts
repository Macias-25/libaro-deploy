import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";
import bcrypt from "bcryptjs";

async function guard() {
  return Boolean(await getAdminEmail());
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const { current, next } = await req.json().catch(() => ({}));
  if (!current || !next || String(next).length < 6) {
    return NextResponse.json({ error: "La nueva clave debe tener al menos 6 caracteres" }, { status: 400 });
  }
  const email = await getAdminEmail();
  const admin = await prisma.admin.findUnique({ where: { email: email! } });
  if (!admin || !bcrypt.compareSync(current, admin.passwordHash)) {
    return NextResponse.json({ error: "La clave actual no es correcta" }, { status: 400 });
  }
  await prisma.admin.update({
    where: { email: admin.email },
    data: { passwordHash: bcrypt.hashSync(next, 10) },
  });
  return NextResponse.json({ ok: true });
}
