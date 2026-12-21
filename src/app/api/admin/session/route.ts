import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/auth";

export async function GET() {
  const email = await getAdminEmail();
  if (!email) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  return NextResponse.json({ email });
}
