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
  const booking = await prisma.booking.findFirst({
    where: { id, userId: session.user.id },
    include: { payment: true, package: { select: { title: true } } },
  });
  if (!booking) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  if (booking.status === "CANCELLED" || booking.status === "COMPLETED") {
    return NextResponse.json({ error: "Booking cannot be cancelled" }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({ where: { id }, data: { status: "CANCELLED" } });

    if (booking.payment?.status === "SUCCESS") {
      await tx.payment.update({ where: { id: booking.payment.id }, data: { status: "REFUNDED" } });
      await tx.walletTransaction.create({
        data: {
          userId: session.user.id,
          amount: booking.totalAmount,
          description: `Refund for cancelled booking #${booking.id.slice(-8).toUpperCase()}`,
        },
      });
    }

    await tx.notification.create({
      data: {
        userId: session.user.id,
        title: "Booking Cancelled",
        message: `Your booking for "${booking.package.title}" has been cancelled.`,
      },
    });
  });

  return NextResponse.json({ success: true });
}
