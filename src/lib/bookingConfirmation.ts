import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { sendEmail, bookingConfirmationEmail } from "@/lib/email";
import { sendWhatsAppTemplate, WHATSAPP_TEMPLATES } from "@/lib/whatsapp";
import { sendPushToUser } from "@/lib/push";
import InvoicePdf from "@/lib/pdf/InvoicePdf";

/**
 * Marks a booking's payment as successful, confirms the booking, awards reward points,
 * consumes any coupon/gift-card usage already recorded on the booking, and fires
 * best-effort confirmation email + WhatsApp. Called both synchronously (wallet payments,
 * mock gateway) and asynchronously (Stripe/Razorpay/PhonePe/Paytm webhook callbacks) so
 * confirmation logic lives in exactly one place.
 */
export async function confirmBookingPayment(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { package: true, payment: true, user: true },
  });
  if (!booking) return;
  if (booking.status === "CONFIRMED") return; // idempotent — already confirmed

  await prisma.$transaction([
    prisma.booking.update({ where: { id: bookingId }, data: { status: "CONFIRMED" } }),
    ...(booking.payment
      ? [prisma.payment.update({ where: { id: booking.payment.id }, data: { status: "SUCCESS" } })]
      : []),
    ...(booking.couponCode
      ? [prisma.coupon.updateMany({ where: { code: booking.couponCode }, data: { usedCount: { increment: 1 } } })]
      : []),
    ...(booking.giftCardCode && booking.giftCardAmount > 0
      ? [prisma.giftCard.updateMany({ where: { code: booking.giftCardCode }, data: { balance: { decrement: booking.giftCardAmount } } })]
      : []),
    prisma.rewardPoint.create({
      data: {
        userId: booking.userId,
        points: Math.round(booking.totalAmount / 10000),
        reason: "Booking reward",
      },
    }),
    prisma.notification.create({
      data: {
        userId: booking.userId,
        title: "Booking Confirmed",
        message: `Your booking for "${booking.package.title}" is confirmed. Reference #${bookingId.slice(-8).toUpperCase()}.`,
      },
    }),
  ]);

  let attachments: { filename: string; content: string }[] | undefined;
  if (booking.payment) {
    try {
      const gstRate = 0.05;
      const taxable = Math.round(booking.payment.amount / (1 + gstRate));
      const gst = booking.payment.amount - taxable;
      const qrDataUrl = await QRCode.toDataURL(`CR-INVOICE:${booking.payment.id}`, {
        margin: 1,
        color: { dark: "#0d1423", light: "#ffffff" },
      });
      const buffer = await renderToBuffer(
        InvoicePdf({
          invoiceId: `INV-${booking.payment.id.slice(-8).toUpperCase()}`,
          date: booking.payment.createdAt.toDateString(),
          billedTo: { name: booking.user.name ?? "Traveler", email: booking.user.email },
          bookingRef: `#${bookingId.slice(-8).toUpperCase()}`,
          packageTitle: booking.package.title,
          taxable: `₹${(taxable / 100).toFixed(2)}`,
          gst: `₹${(gst / 100).toFixed(2)}`,
          total: `₹${(booking.payment.amount / 100).toFixed(2)}`,
          paymentStatus: "SUCCESS",
          paymentMethod: booking.payment.method ?? "N/A",
          qrDataUrl,
        })
      );
      attachments = [{ filename: `invoice-${booking.payment.id.slice(-8)}.pdf`, content: buffer.toString("base64") }];

      if (booking.user.phone) {
        sendWhatsAppTemplate(booking.user.phone, WHATSAPP_TEMPLATES.invoiceReady, [
          booking.user.name ?? "Traveler",
          `INV-${booking.payment.id.slice(-8).toUpperCase()}`,
          `₹${(booking.payment.amount / 100).toFixed(2)}`,
        ]).catch(() => {});
      }
    } catch (err) {
      console.error("[booking] Failed to generate invoice attachment:", err);
    }
  }

  sendEmail({
    to: booking.user.email,
    subject: "Your Club Radiant booking is confirmed",
    html: bookingConfirmationEmail({
      name: booking.user.name ?? "Traveler",
      packageTitle: booking.package.title,
      bookingRef: `#${bookingId.slice(-8).toUpperCase()}`,
      total: `₹${(booking.totalAmount / 100).toLocaleString("en-IN")}`,
    }),
    attachments,
  }).catch(() => {});

  if (booking.user.phone) {
    sendWhatsAppTemplate(booking.user.phone, WHATSAPP_TEMPLATES.bookingConfirmation, [
      booking.user.name ?? "Traveler",
      booking.package.title,
      `#${bookingId.slice(-8).toUpperCase()}`,
      booking.startDate.toDateString(),
    ]).catch(() => {});
  }

  sendPushToUser(
    booking.userId,
    "Booking Confirmed",
    `Your booking for ${booking.package.title} is confirmed.`,
    `/dashboard/bookings/${bookingId}`
  ).catch(() => {});
}

export async function markBookingPaymentFailed(bookingId: string) {
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { payment: true } });
  if (!booking) return;

  await prisma.$transaction([
    ...(booking.payment
      ? [prisma.payment.update({ where: { id: booking.payment.id }, data: { status: "FAILED" } })]
      : []),
    prisma.notification.create({
      data: {
        userId: booking.userId,
        title: "Payment Failed",
        message: `We couldn't process payment for your booking. Please try again from your dashboard.`,
      },
    }),
  ]);
}
