import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const ruleSchema = z.object({
  country: z.string().min(2),
  visaType: z.string().min(2),
  processingDays: z.number().int().min(0),
  feeAmount: z.number().int().min(0),
  eligibilityNotes: z.string().min(2),
  requiredDocuments: z.array(z.string()).default([]),
  active: z.boolean().optional(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "visa")) return null;
  return session;
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rules = await prisma.visaCountryRule.findMany({ orderBy: { country: "asc" } });
  return NextResponse.json({ rules });
}

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = ruleSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const rule = await prisma.visaCountryRule.create({ data: parsed.data });
  return NextResponse.json({ rule }, { status: 201 });
}
