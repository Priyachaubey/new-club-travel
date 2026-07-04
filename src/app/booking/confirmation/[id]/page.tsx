import { notFound } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckCircle2, Download, FileText } from "lucide-react";

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const booking = await prisma.booking.findFirst({
    where: { id, userId: session!.user.id },
    include: { package: { include: { destination: true } }, payment: true },
  });

  if (!booking) notFound();

  const qr = await QRCode.toDataURL(`CR-BOOKING:${booking.id}`, {
    margin: 1,
    color: { dark: "#0d1423", light: "#00000000" },
  });

  const isConfirmed = booking.status === "CONFIRMED";

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto text-center">
        <div
          className={`w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center ${
            isConfirmed ? "bg-green-500/15" : "bg-yellow-500/15"
          }`}
        >
          <CheckCircle2 className={`w-8 h-8 ${isConfirmed ? "text-green-400" : "text-yellow-400"}`} />
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-2">
          {isConfirmed ? "Booking Confirmed" : "Payment Pending"}
        </h1>
        <p className="text-white/50 mb-8">
          {isConfirmed
            ? "A confirmation email is on its way. Your journey awaits."
            : "We couldn't complete payment for this booking — please try again from your dashboard."}
        </p>

        <div className="glass rounded-2xl p-8 mb-8">
          <p className="text-white font-display text-lg font-bold mb-1">{booking.package.title}</p>
          <p className="text-white/50 text-sm mb-6">
            {booking.package.destination.name} &middot; {new Date(booking.startDate).toLocaleDateString()}
          </p>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Booking QR code" className="w-32 h-32 bg-white rounded-xl p-2 mx-auto mb-4" />

          <p className="text-white/40 text-xs">
            Reference #{booking.id.slice(-8).toUpperCase()}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={`/api/dashboard/bookings/${booking.id}/itinerary`}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/15 text-white text-sm hover:border-gold-500/50 transition-colors"
          >
            <FileText className="w-4 h-4" /> Itinerary
          </a>
          {booking.payment && (
            <a
              href={`/api/dashboard/payments/${booking.payment.id}/invoice`}
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-white/15 text-white text-sm hover:border-gold-500/50 transition-colors"
            >
              <Download className="w-4 h-4" /> Invoice
            </a>
          )}
          <Link
            href="/dashboard/bookings"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
          >
            View My Bookings
          </Link>
        </div>
      </div>
    </main>
  );
}
