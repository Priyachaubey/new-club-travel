import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const original = await prisma.visaDocument.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!original) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (original.status !== "Rejected") {
    return NextResponse.json({ error: "Only rejected applications can be re-applied" }, { status: 400 });
  }

  const reapplied = await prisma.visaDocument.create({
    data: {
      userId: session.user.id,
      country: original.country,
      ruleId: original.ruleId,
      passportNumber: original.passportNumber,
      passportExpiry: original.passportExpiry,
      status: "Submitted",
      logs: {
        create: {
          status: "Submitted",
          actor: "user",
          note: `Re-applied after previous rejection (ref ${original.id.slice(-8).toUpperCase()}).`,
        },
      },
    },
  });

  return NextResponse.json({ document: reapplied }, { status: 201 });
}
