import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const schema = z.object({
  title: z.string().min(2),
  slug: z.string().min(2),
  summary: z.string().min(2),
  description: z.string().min(2),
  categoryId: z.string(),
  destinationId: z.string().optional(),
  heroImage: z.string().min(2),
  priceFrom: z.number().int().positive(),
  durationHours: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "experiences")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const experiences = await prisma.experience.findMany({
    where: { deletedAt: null },
    include: { category: true, destination: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ experiences });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "experiences")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const experience = await prisma.experience.create({ data: { ...parsed.data, images: [] } });
  return NextResponse.json({ experience }, { status: 201 });
}
