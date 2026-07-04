import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "corporate")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const leads = await prisma.corporateLead.findMany({
    where: status ? { status: status as never } : undefined,
    include: { quotations: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ leads });
}
