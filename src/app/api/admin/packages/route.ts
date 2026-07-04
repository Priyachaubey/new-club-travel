import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const packageSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  summary: z.string().min(2),
  description: z.string().min(2),
  destinationId: z.string(),
  priceFrom: z.number().int().positive(),
  discountPrice: z.number().int().positive().optional().nullable(),
  durationDays: z.number().int().positive(),
  category: z.enum([
    "LUXURY", "CORPORATE", "HONEYMOON", "FAMILY", "ADVENTURE",
    "CRUISE", "EDUCATIONAL", "WEEKEND", "DESTINATION_WEDDING",
    "MEDICAL_TOURISM", "RELIGIOUS",
  ]),
  heroVideo: z.string().url().optional().nullable(),
  images: z.array(z.string()).default([]),
  inclusions: z.array(z.string()).default([]),
  exclusions: z.array(z.string()).default([]),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).optional(),
  featured: z.boolean().optional(),
  maxTravelers: z.number().int().positive().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "packages")) {
    return null;
  }
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const packages = await prisma.package.findMany({
    include: { destination: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ packages });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = packageSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const pkg = await prisma.package.create({ data: parsed.data });
  return NextResponse.json({ package: pkg }, { status: 201 });
}
