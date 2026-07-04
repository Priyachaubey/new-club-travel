import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const schema = z.object({
  slug: z.string().min(2),
  name: z.string().min(2),
  tagline: z.string().min(2),
  description: z.string().min(2),
  country: z.string().min(2),
  heroImage: z.string().min(2),
  priceFrom: z.number().int().positive(),
  category: z.array(z.string()).default([]),
  featured: z.boolean().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "destinations")) return null;
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const destinations = await prisma.destination.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ destinations });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const destination = await prisma.destination.create({ data: parsed.data });
  return NextResponse.json({ destination }, { status: 201 });
}
