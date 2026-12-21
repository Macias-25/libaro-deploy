import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { createToken, COOKIE_NAME, getAdminEmail } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json({ error: "Faltan credenciales" }, { status: 400 });
  }
  const admin = await prisma.admin.findUnique({ where: { email: String(email).toLowerCase().trim() } });

  // La contraseña puede venir de la variable de entorno ADMIN_PASSWORD
  // (alojamiento propio). Si está definida, es la ÚNICA contraseña válida;
  // si no, se usa el hash guardado en la base de datos.
  const envPassword = (process.env.ADMIN_PASSWORD || "").trim();
  const okEnv = Boolean(envPassword) && password === envPassword;
  const okDb = !envPassword && Boolean(admin) && bcrypt.compareSync(password, admin!.passwordHash);
  if (!admin || (!okEnv && !okDb)) {
    return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true, email: admin.email });
  res.cookies.set(COOKIE_NAME, createToken(admin.email), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 3600,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}

export async function GET() {
  const email = await getAdminEmail();
  if (!email) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  return NextResponse.json({ email });
}
