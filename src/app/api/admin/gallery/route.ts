import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const itemSchema = z.object({
  type: z.enum(["PHOTO", "VIDEO", "REEL"]),
  url: z.string().min(2),
  thumbnailUrl: z.string().optional(),
  caption: z.string().optional(),
  category: z.string().min(2),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "gallery")) return null;
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const items = await prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = itemSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const item = await prisma.galleryItem.create({ data: parsed.data });
  return NextResponse.json({ item }, { status: 201 });
}
