import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  status: z.enum(["In Review", "Additional Documents Required", "Approved", "Rejected"]),
  note: z.string().optional(),
  rejectionReason: z.string().optional(),
  adminNotes: z.string().optional(),
});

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
  const parsed = reviewSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { status, note, rejectionReason, adminNotes } = parsed.data;

  const document = await prisma.visaDocument.update({
    where: { id },
    data: {
      status,
      rejectionReason: status === "Rejected" ? rejectionReason : null,
      adminNotes,
      logs: { create: { status, actor: "admin", note } },
    },
  });

  await prisma.notification.create({
    data: {
      userId: document.userId,
      title: `Visa Application ${status}`,
      message:
        status === "Rejected"
          ? `Your ${document.country} visa application was rejected. ${rejectionReason ?? ""}`.trim()
          : `Your ${document.country} visa application status is now: ${status}.`,
    },
  });

  return NextResponse.json({ document });
}
