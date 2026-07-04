import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const schema = z.object({
  code: z.string().min(3),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().positive(),
  maxUses: z.number().int().positive().optional(),
  expiresAt: z.string().optional(),
  active: z.boolean().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "coupons")) return null;
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const { expiresAt, ...rest } = parsed.data;
  const coupon = await prisma.coupon.create({
    data: { ...rest, code: rest.code.toUpperCase(), expiresAt: expiresAt ? new Date(expiresAt) : undefined },
  });
  return NextResponse.json({ coupon }, { status: 201 });
}
