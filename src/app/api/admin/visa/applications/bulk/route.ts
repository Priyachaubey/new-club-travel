import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const bulkSchema = z.object({
  ids: z.array(z.string()).min(1),
  status: z.enum(["In Review", "Additional Documents Required", "Approved", "Rejected"]),
  note: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "visa")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = bulkSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { ids, status, note } = parsed.data;

  const documents = await prisma.visaDocument.findMany({ where: { id: { in: ids } } });

  await prisma.$transaction([
    prisma.visaDocument.updateMany({ where: { id: { in: ids } }, data: { status } }),
    prisma.visaStatusLog.createMany({
      data: ids.map((documentId) => ({ documentId, status, actor: "admin", note })),
    }),
    prisma.notification.createMany({
      data: documents.map((d) => ({
        userId: d.userId,
        title: `Visa Application ${status}`,
        message: `Your ${d.country} visa application status is now: ${status}.`,
      })),
    }),
  ]);

  return NextResponse.json({ updated: ids.length });
}
