import Link from "next/link";
import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-400",
  CONFIRMED: "bg-gold-500/15 text-gold-400",
  COMPLETED: "bg-green-500/15 text-green-400",
  CANCELLED: "bg-red-500/15 text-red-400",
};

export default async function BookingsPage() {
  const session = await auth();
  const bookings = await prisma.booking.findMany({
    where: { userId: session!.user.id },
    include: { package: { include: { destination: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="My Bookings"
        subtitle={`${bookings.length} booking${bookings.length === 1 ? "" : "s"} total`}
        action={
          <Link
            href="/packages"
            className="px-5 py-2.5 rounded-full bg-gold-500 text-navy-950 text-sm font-semibold hover:bg-gold-400 transition-colors"
          >
            Book a New Trip
          </Link>
        }
      />

      {bookings.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-white/60">You haven&apos;t booked a trip yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Link
              key={b.id}
              href={`/dashboard/bookings/${b.id}`}
              className="glass rounded-2xl p-5 flex items-center gap-5 hover:border-gold-500/40 transition-colors group"
            >
              <div className="relative w-24 h-20 rounded-xl overflow-hidden shrink-0">
                <Image
                  src={`https://images.unsplash.com/${b.package.destination.heroImage}?w=400&q=80`}
                  alt={b.package.destination.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{b.package.title}</p>
                <p className="text-white/50 text-sm">
                  {b.package.destination.name} &middot; {b.travelers} traveler
                  {b.travelers > 1 ? "s" : ""} &middot;{" "}
                  {new Date(b.startDate).toLocaleDateString()}
                </p>
              </div>
              <span
                className={cn(
                  "text-xs px-3 py-1 rounded-full capitalize shrink-0",
                  STATUS_STYLE[b.status]
                )}
              >
                {b.status.toLowerCase()}
              </span>
              <p className="text-white font-semibold shrink-0 w-24 text-right">
                ₹{(b.totalAmount / 100).toLocaleString("en-IN")}
              </p>
              <ArrowUpRight className="w-4 h-4 text-white/30 group-hover:text-gold-400 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
