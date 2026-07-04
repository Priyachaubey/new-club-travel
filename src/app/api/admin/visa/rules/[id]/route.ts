import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { ruleSchema } from "../route";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "visa")) return null;
  return session;
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const parsed = ruleSchema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const rule = await prisma.visaCountryRule.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ rule });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  await prisma.visaCountryRule.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
