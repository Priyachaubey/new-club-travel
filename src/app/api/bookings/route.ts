import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateBookingTotal, applyCoupon, type AddOns } from "@/lib/pricing";
import { createCharge, type PaymentProvider } from "@/lib/payments";
import { confirmBookingPayment } from "@/lib/bookingConfirmation";

const bookingSchema = z.object({
  packageSlug: z.string(),
  travelers: z.number().int().min(1).max(20),
  startDate: z.string(),
  addOns: z
    .object({
      insurance: z.boolean().optional(),
      visa: z.boolean().optional(),
      flight: z.boolean().optional(),
      transfer: z.boolean().optional(),
    })
    .optional(),
  couponCode: z.string().optional(),
  giftCardCode: z.string().optional(),
  paymentMethod: z.enum(["wallet", "stripe", "razorpay", "phonepe", "paytm", "upi"]),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bookingSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const data = parsed.data;

  const pkg = await prisma.package.findUnique({ where: { slug: data.packageSlug } });
  if (!pkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

  if (data.travelers > pkg.maxTravelers) {
    return NextResponse.json(
      { error: `This package allows a maximum of ${pkg.maxTravelers} travelers` },
      { status: 400 }
    );
  }

  const basePrice = pkg.discountPrice ?? pkg.priceFrom;
  const addOns: Partial<AddOns> = data.addOns ?? {};

  let discountAmount = 0;
  let coupon = null;
  if (data.couponCode) {
    coupon = await prisma.coupon.findUnique({ where: { code: data.couponCode.toUpperCase() } });
    const valid =
      coupon?.active &&
      (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
      (!coupon.maxUses || coupon.usedCount < coupon.maxUses);
    if (!valid) {
      return NextResponse.json({ error: "Coupon is invalid or expired" }, { status: 400 });
    }
  }

  const { packageSubtotal, addOnSubtotal, subtotal, total: preDiscountTotal } =
    calculateBookingTotal({ basePrice, travelers: data.travelers, addOns });

  if (coupon) discountAmount = applyCoupon(subtotal, coupon);
  const afterCoupon = Math.max(0, preDiscountTotal - discountAmount);

  let giftCard = null;
  let giftCardAmount = 0;
  if (data.giftCardCode) {
    giftCard = await prisma.giftCard.findUnique({ where: { code: data.giftCardCode.toUpperCase() } });
    const valid = giftCard?.active && giftCard.balance > 0 && (!giftCard.expiresAt || giftCard.expiresAt > new Date());
    if (!valid) {
      return NextResponse.json({ error: "Gift card is invalid, expired, or empty" }, { status: 400 });
    }
    giftCardAmount = Math.min(giftCard!.balance, afterCoupon);
  }

  const total = Math.max(0, afterCoupon - giftCardAmount);

  const startDate = new Date(data.startDate);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + pkg.durationDays);

  if (data.paymentMethod === "wallet") {
    const walletTx = await prisma.walletTransaction.findMany({ where: { userId: session.user.id } });
    const balance = walletTx.reduce((s, t) => s + t.amount, 0);
    if (balance < total) {
      return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 400 });
    }
  }

  const booking = await prisma.booking.create({
    data: {
      userId: session.user.id,
      packageId: pkg.id,
      travelers: data.travelers,
      startDate,
      endDate,
      totalAmount: total,
      couponCode: coupon?.code,
      discountAmount,
      giftCardCode: giftCard?.code,
      giftCardAmount,
      addOns,
      notes: data.notes,
      status: "PENDING",
    },
  });

  // Zero-total bookings (fully covered by gift card) need no payment step at all.
  if (total === 0) {
    await prisma.payment.create({
      data: { userId: session.user.id, bookingId: booking.id, amount: 0, status: "SUCCESS", method: "gift_card", reference: giftCard?.code ?? "" },
    });
    await confirmBookingPayment(booking.id);
    return NextResponse.json(
      { booking: { id: booking.id, status: "CONFIRMED" }, payment: { status: "SUCCESS", provider: "gift_card" }, pricing: { packageSubtotal, addOnSubtotal, discountAmount, total } },
      { status: 201 }
    );
  }

  if (data.paymentMethod === "wallet") {
    await prisma.walletTransaction.create({
      data: { userId: session.user.id, amount: -total, description: `Payment for booking #${booking.id.slice(-8).toUpperCase()}` },
    });
    await prisma.payment.create({
      data: { userId: session.user.id, bookingId: booking.id, amount: total, status: "SUCCESS", method: "wallet", reference: `WALLET-${booking.id.slice(-8).toUpperCase()}` },
    });
    await confirmBookingPayment(booking.id);
    return NextResponse.json(
      { booking: { id: booking.id, status: "CONFIRMED" }, payment: { status: "SUCCESS", provider: "wallet" }, pricing: { packageSubtotal, addOnSubtotal, discountAmount, total } },
      { status: 201 }
    );
  }

  // Gateway payment — stripe/razorpay confirm synchronously (webhook double-confirms);
  // phonepe/paytm/upi are redirect/pending flows confirmed later via webhook or admin.
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  const charge = await createCharge({
    amount: total,
    provider: data.paymentMethod as PaymentProvider,
    metadata: { bookingId: booking.id, userId: session.user.id, phone: user?.phone ?? "" },
  });

  const status = charge.success ? (charge.pending ? "PENDING" : "SUCCESS") : "FAILED";

  await prisma.payment.create({
    data: {
      userId: session.user.id,
      bookingId: booking.id,
      amount: total,
      status,
      method: charge.provider,
      reference: charge.reference,
    },
  });

  if (status === "SUCCESS") {
    await confirmBookingPayment(booking.id);
  } else if (status === "FAILED") {
    await prisma.notification.create({
      data: { userId: session.user.id, title: "Payment Failed", message: `We couldn't process payment for "${pkg.title}". Please try again.` },
    });
  }
  // status === "PENDING" (redirect gateways): confirmBookingPayment (which also consumes
  // the coupon/gift card) runs later from the webhook handler once payment actually
  // confirms — this avoids consuming them on abandoned checkouts.

  return NextResponse.json(
    {
      booking: { id: booking.id, status: status === "SUCCESS" ? "CONFIRMED" : "PENDING" },
      payment: { status, provider: charge.provider },
      pricing: { packageSubtotal, addOnSubtotal, discountAmount, total },
      redirectUrl: charge.redirectUrl,
      qrDataUrl: charge.qrDataUrl,
      formParams: charge.clientSecret && charge.provider === "paytm" ? JSON.parse(charge.clientSecret) : undefined,
    },
    { status: 201 }
  );
}
