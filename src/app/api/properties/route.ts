import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const PAGE_SIZE = 24;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cursor = searchParams.get("cursor");
  const tier = searchParams.get("tier");
  const city = searchParams.get("city");
  const country = searchParams.get("country");
  const brand = searchParams.get("brand");
  const q = searchParams.get("q");

  const where: Prisma.HotelWhereInput = { deletedAt: null };
  if (tier) where.tier = tier as never;
  if (city) where.city = { equals: city, mode: "insensitive" };
  if (country) where.country = { equals: country, mode: "insensitive" };
  if (brand) where.brand = { equals: brand, mode: "insensitive" };
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { city: { contains: q, mode: "insensitive" } },
      { country: { contains: q, mode: "insensitive" } },
    ];
  }

  const hotels = await prisma.hotel.findMany({
    where,
    orderBy: [{ tier: "asc" }, { city: "asc" }, { name: "asc" }],
    take: PAGE_SIZE + 1, // fetch one extra to know if there's a next page
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true, slug: true, name: true, brand: true, city: true, country: true,
      tier: true, starRating: true, image: true,
    },
  });

  const hasMore = hotels.length > PAGE_SIZE;
  const page = hasMore ? hotels.slice(0, PAGE_SIZE) : hotels;
  const nextCursor = hasMore ? page[page.length - 1].id : null;

  return NextResponse.json({ properties: page, nextCursor, hasMore });
}
