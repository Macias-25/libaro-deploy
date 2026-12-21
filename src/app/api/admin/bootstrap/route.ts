import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminEmail } from "@/lib/auth";

// Carga todo lo que necesita el panel en una sola petición (antes eran 6)
export async function GET() {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const [products, categories, colors, faqs, pages, settingsRows] = await Promise.all([
    prisma.product.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }] }),
    prisma.category.findMany({ orderBy: { order: "asc" } }),
    prisma.paintColor.findMany({ orderBy: { order: "asc" } }),
    prisma.faq.findMany({ orderBy: { order: "asc" } }),
    prisma.page.findMany({ orderBy: { slug: "asc" } }),
    prisma.siteSetting.findMany(),
  ]);
  return NextResponse.json({
    products,
    categories,
    colors,
    faqs,
    pages,
    settings: Object.fromEntries(settingsRows.map((r) => [r.key, r.value])),
  });
}
