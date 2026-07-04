import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [tierCounts, countryGroups, cities, brands, total] = await Promise.all([
    prisma.hotel.groupBy({ by: ["tier"], where: { deletedAt: null }, _count: true }),
    prisma.hotel.groupBy({ by: ["country"], where: { deletedAt: null }, _count: true, orderBy: { country: "asc" } }),
    prisma.hotel.findMany({ where: { deletedAt: null }, distinct: ["city"], select: { city: true }, orderBy: { city: "asc" } }),
    prisma.hotel.findMany({ where: { deletedAt: null, brand: { not: null } }, distinct: ["brand"], select: { brand: true }, orderBy: { brand: "asc" } }),
    prisma.hotel.count({ where: { deletedAt: null } }),
  ]);

  return NextResponse.json({
    total,
    tiers: tierCounts.map((t) => ({ tier: t.tier, count: t._count })),
    countries: countryGroups.map((c) => ({ country: c.country, count: c._count })),
    cities: cities.map((c) => c.city),
    brands: brands.map((b) => b.brand).filter(Boolean),
  });
}
