import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { sendWhatsAppTemplate, WHATSAPP_TEMPLATES } from "@/lib/whatsapp";

/**
 * Sends a reminder to travelers whose confirmed trip starts in exactly 3 days.
 * Not triggered automatically by this app — wire it to an external scheduler:
 *   - Vercel Cron: add to vercel.json: { "crons": [{ "path": "/api/cron/travel-reminders", "schedule": "0 9 * * *" }] }
 *   - Or any external cron hitting this URL daily with the CRON_SECRET below.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const provided = req.headers.get("authorization")?.replace("Bearer ", "");
  if (secret && provided !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const in3Days = new Date();
  in3Days.setDate(in3Days.getDate() + 3);
  const rangeStart = new Date(in3Days.setHours(0, 0, 0, 0));
  const rangeEnd = new Date(in3Days.setHours(23, 59, 59, 999));

  const bookings = await prisma.booking.findMany({
    where: { status: "CONFIRMED", startDate: { gte: rangeStart, lte: rangeEnd } },
    include: { user: true, package: { include: { destination: true } } },
  });

  for (const b of bookings) {
    await prisma.notification.create({
      data: {
        userId: b.userId,
        title: "Your trip is coming up",
        message: `${b.package.title} in ${b.package.destination.name} begins in 3 days. Make sure your documents are ready.`,
      },
    });

    sendEmail({
      to: b.user.email,
      subject: `Your Club Radiant trip departs in 3 days`,
      html: `<div style="font-family: sans-serif; background:#0d1423; color:#fff; padding:32px;"><h2 style="color:#c9a84c;">Almost time to travel</h2><p>Your booking for <strong>${b.package.title}</strong> in ${b.package.destination.name} begins on ${b.startDate.toDateString()}.</p><p>Double-check your visa documents and download your itinerary from your dashboard.</p></div>`,
    }).catch(() => {});

    if (b.user.phone) {
      sendWhatsAppTemplate(b.user.phone, WHATSAPP_TEMPLATES.travelReminder, [
        b.user.name ?? "Traveler",
        b.package.destination.name,
        b.startDate.toDateString(),
      ]).catch(() => {});
    }
  }

  return NextResponse.json({ remindersSent: bookings.length });
}
