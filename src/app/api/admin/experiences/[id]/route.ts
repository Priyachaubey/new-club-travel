import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { schema } from "../route";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "experiences")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const parsed = schema.partial().safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  const experience = await prisma.experience.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ experience });
}

// Soft delete — matches the "Soft Delete" requirement rather than a hard destroy.
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "experiences")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  await prisma.experience.update({ where: { id }, data: { deletedAt: new Date() } });
  return NextResponse.json({ success: true });
}
