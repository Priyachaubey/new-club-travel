import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const schema = z.object({
  name: z.string().min(2),
  city: z.string().min(2),
  country: z.string().min(2),
  starRating: z.number().int().min(1).max(5).default(5),
  image: z.string().min(2),
  amenities: z.array(z.string()).default([]),
  tier: z.enum(["PRIME", "REGALIA", "IMPERIAL", "INTERNATIONAL"]).default("PRIME"),
  brand: z.string().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "hotels")) return null;
  return session;
}

export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = 50;

  const where = q
    ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { city: { contains: q, mode: "insensitive" as const } }] }
    : {};

  const [hotels, total] = await Promise.all([
    prisma.hotel.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
    }),
    prisma.hotel.count({ where }),
  ]);

  return NextResponse.json({ hotels, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const baseSlug = `${parsed.data.name}-${parsed.data.city}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.hotel.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix++}`;
  }
  const hotel = await prisma.hotel.create({ data: { ...parsed.data, slug } });
  return NextResponse.json({ hotel }, { status: 201 });
}
