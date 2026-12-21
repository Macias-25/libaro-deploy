import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

async function guard() {
  const email = await getAdminEmail();
  if (!email) return false;
  return true;
}

export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const products = await prisma.product.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] });
  return NextResponse.json(products);
}

export async function POST(req: Request) {
  if (!(await guard())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const d = await req.json().catch(() => ({}));
  if (!d.name || !d.modality || !d.category) {
    return NextResponse.json({ error: "Nombre, modalidad y categoría son obligatorios" }, { status: 400 });
  }
  const p = await prisma.product.create({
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
