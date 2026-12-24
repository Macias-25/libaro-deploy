import { prisma } from "@/lib/db";

export type SiteSettings = Record<string, string>;

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await prisma.siteSetting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function getSiteData() {
  const [settings, products, categories, colors, faq, pages, beforeAfters] = await Promise.all([
    getSiteSettings(),
    prisma.product.findMany({ where: { active: true }, orderBy: [{ order: "asc" }, { id: "asc" }] }),
    prisma.category.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    prisma.paintColor.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    prisma.faq.findMany({ where: { active: true }, orderBy: { order: "asc" } }),
    prisma.page.findMany({ orderBy: { slug: "asc" } }),
    prisma.beforeAfter.findMany({ where: { active: true }, orderBy: [{ order: "asc" }, { id: "asc" }] }),
  ]);
  return { settings, products, categories, colors, faq, pages, beforeAfters };
}
