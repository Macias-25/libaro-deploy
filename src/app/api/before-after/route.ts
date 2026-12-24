import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await prisma.beforeAfter.findMany({ where: { active: true }, orderBy: [{ order: "asc" }, { id: "asc" }] });
  return NextResponse.json(rows);
}
