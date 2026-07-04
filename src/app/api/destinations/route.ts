import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");

  const destinations = await prisma.destination.findMany({
    where: category && category !== "All" ? { category: { has: category } } : undefined,
    orderBy: { featured: "desc" },
  });

  return NextResponse.json({ destinations });
}
