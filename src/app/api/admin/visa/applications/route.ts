import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "visa")) return null;
  return session;
}

export async function GET(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const country = searchParams.get("country");

  const applications = await prisma.visaDocument.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(country ? { country } : {}),
    },
    include: { user: { select: { name: true, email: true } }, files: true, logs: true },
    orderBy: { submittedAt: "desc" },
  });

  return NextResponse.json({ applications });
}
