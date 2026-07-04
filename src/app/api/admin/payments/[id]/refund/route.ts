import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { refundCharge } from "@/lib/payments";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const payment = await prisma.payment.findUnique({
    where: { id },
    include: { booking: { include: { package: true } } },
  });
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (payment.status !== "SUCCESS") {
    return NextResponse.json({ error: "Only successful payments can be refunded" }, { status: 400 });
  }

  const result = await refundCharge({
    provider: payment.method ?? "mock",
    reference: payment.reference ?? "",
    amount: payment.amount,
  });

  if (!result.success) {
    return NextResponse.json({ error: "Refund failed at the payment gateway" }, { status: 502 });
  }

  await prisma.$transaction([
    prisma.payment.update({ where: { id }, data: { status: "REFUNDED" } }),
    prisma.booking.update({ where: { id: payment.bookingId }, data: { status: "CANCELLED" } }),
    // Wallet/mock payments have no gateway refund — credit the wallet directly so the
    // traveler still gets their money back.
    ...(["wallet", "mock", "upi", "gift_card", "paytm"].includes(payment.method ?? "")
      ? [
          prisma.walletTransaction.create({
            data: {
              userId: payment.userId,
              amount: payment.amount,
              description: `Refund for booking #${payment.bookingId.slice(-8).toUpperCase()} (admin-issued)`,
            },
          }),
        ]
      : []),
    prisma.notification.create({
      data: {
        userId: payment.userId,
        title: "Refund Processed",
        message: `Your refund of ₹${(payment.amount / 100).toFixed(2)} for "${payment.booking.package.title}" has been processed.`,
      },
    }),
  ]);

  return NextResponse.json({ success: true });
}
