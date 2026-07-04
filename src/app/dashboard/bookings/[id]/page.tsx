import { notFound } from "next/navigation";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import CancelBookingButton from "@/components/dashboard/CancelBookingButton";
import { MapPin, Calendar, Users, Download } from "lucide-react";

export default async function BookingDetailsPage({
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

  return (
    <div className="max-w-4xl">
      <PageHeader
        title={booking.package.title}
        subtitle={`Booking reference #${booking.id.slice(-8).toUpperCase()}`}
        action={
          <div className="flex gap-3">
            <a
              href={`/api/dashboard/bookings/${booking.id}/itinerary`}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/15 text-white text-sm hover:border-gold-500/50 transition-colors"
            >
              <Download className="w-4 h-4" /> Itinerary
            </a>
            {booking.status !== "CANCELLED" && booking.status !== "COMPLETED" && (
              <CancelBookingButton bookingId={booking.id} />
            )}
          </div>
        }
      />

      <div className="relative rounded-2xl overflow-hidden h-64 mb-8">
        <Image
          src={`https://images.unsplash.com/${booking.package.destination.heroImage}?w=1200&q=80`}
          alt={booking.package.destination.name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 to-transparent" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="glass rounded-xl p-5">
          <MapPin className="w-4 h-4 text-gold-400 mb-2" />
          <p className="text-white text-sm font-medium">{booking.package.destination.name}</p>
          <p className="text-white/50 text-xs">Destination</p>
        </div>
        <div className="glass rounded-xl p-5">
          <Calendar className="w-4 h-4 text-gold-400 mb-2" />
          <p className="text-white text-sm font-medium">
            {new Date(booking.startDate).toLocaleDateString()} &ndash;{" "}
            {new Date(booking.endDate).toLocaleDateString()}
          </p>
          <p className="text-white/50 text-xs">Travel Dates</p>
        </div>
        <div className="glass rounded-xl p-5">
          <Users className="w-4 h-4 text-gold-400 mb-2" />
          <p className="text-white text-sm font-medium">{booking.travelers}</p>
          <p className="text-white/50 text-xs">Travelers</p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8 mb-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Inclusions</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {booking.package.inclusions.map((inc) => (
            <li key={inc} className="text-white/70 text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500" /> {inc}
            </li>
          ))}
        </ul>
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-4">Payment Summary</h2>
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-white/60">Package total</span>
          <span className="text-white">₹{(booking.totalAmount / 100).toLocaleString("en-IN")}</span>
        </div>
        <div className="flex items-center justify-between text-sm mb-4">
          <span className="text-white/60">Payment status</span>
          <span className="text-gold-400 capitalize">
            {booking.payment?.status.toLowerCase() ?? "pending"}
          </span>
        </div>
        {booking.payment && (
          <a
            href={`/api/dashboard/payments/${booking.payment.id}/invoice`}
            className="text-xs text-gold-400 hover:text-gold-300"
          >
            Download GST Invoice
          </a>
        )}
      </div>
    </div>
  );
}
