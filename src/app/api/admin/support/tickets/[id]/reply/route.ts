import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { sendWhatsAppMessage, sendWhatsAppTemplate, WHATSAPP_TEMPLATES } from "@/lib/whatsapp";
import { sendEmail } from "@/lib/email";
import { sendPushToUser } from "@/lib/push";

const schema = z.object({
  message: z.string().min(1),
  status: z.enum(["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"]).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "support")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { message, status } = parsed.data;

  const ticket = await prisma.supportTicket.findUnique({ where: { id }, include: { user: true } });
  if (!ticket) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Was this ticket already active in the last 24h? If so, WhatsApp allows free-form text.
  // Otherwise Meta requires a pre-approved template for the first outbound message.
  const recentActivity = new Date(ticket.updatedAt).getTime() > Date.now() - 24 * 60 * 60 * 1000;

  await prisma.$transaction([
    prisma.ticketMessage.create({ data: { ticketId: id, sender: "support", message } }),
    prisma.supportTicket.update({
      where: { id },
      data: { status: status ?? "IN_PROGRESS", updatedAt: new Date() },
    }),
    prisma.notification.create({
      data: {
        userId: ticket.userId,
        title: "Support replied to your ticket",
        message: message.slice(0, 140),
      },
    }),
  ]);

  sendEmail({
    to: ticket.user.email,
    subject: `Re: ${ticket.subject}`,
    html: `<div style="font-family: sans-serif; background:#0d1423; color:#fff; padding:32px;"><h2 style="color:#c9a84c;">Support Update</h2><p>₹{message}</p></div>`,
  }).catch(() => {});

  if (ticket.user.phone) {
    if (recentActivity) {
      sendWhatsAppMessage(ticket.user.phone, `Club Radiant Support: ${message}`).catch(() => {});
    } else {
      sendWhatsAppTemplate(ticket.user.phone, WHATSAPP_TEMPLATES.supportUpdate, [
        ticket.user.name ?? "Traveler",
        ticket.subject,
      ]).catch(() => {});
    }
  }

  sendPushToUser(ticket.userId, "Support Update", message.slice(0, 100), "/dashboard/support").catch(() => {});

  return NextResponse.json({ success: true });
}
