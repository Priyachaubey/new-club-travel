import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Explicit allow-list — an admin may change these fields on a user and nothing else.
// Never accept the raw request body directly into a Prisma update: without this
// whitelist, a client could attempt to set fields like `passwordHash` or `id` directly.
const updateSchema = z.object({
  role: z.enum(["MEMBER", "ADMIN", "MANAGER", "AGENT", "SALES", "SUPPORT"]).optional(),
  membershipTier: z.enum(["SILVER", "GOLD", "PLATINUM"]).optional(),
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const data = parsed.data;

  // Prevent an admin from locking themselves out by demoting the last remaining admin.
  if (id === session.user.id && data.role && data.role !== "ADMIN") {
    const adminCount = await prisma.user.count({ where: { role: "ADMIN" } });
    if (adminCount <= 1) {
      return NextResponse.json({ error: "Cannot demote the last remaining admin" }, { status: 400 });
    }
  }

  const user = await prisma.user.update({ where: { id }, data });
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
