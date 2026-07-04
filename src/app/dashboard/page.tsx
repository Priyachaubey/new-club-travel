import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Wallet, Gift, CalendarCheck, Bell } from "lucide-react";
import Link from "next/link";

export default async function DashboardOverview() {
  const session = await auth();
  const userId = session!.user.id;

  const [walletTx, rewardTx, upcomingBookings, unreadNotifications] = await Promise.all([
    prisma.walletTransaction.findMany({ where: { userId } }),
    prisma.rewardPoint.aggregate({ where: { userId }, _sum: { points: true } }),
    prisma.booking.findMany({
      where: { userId, status: { in: ["PENDING", "CONFIRMED"] } },
      include: { package: { include: { destination: true } } },
      orderBy: { startDate: "asc" },
      take: 3,
    }),
    prisma.notification.count({ where: { userId, read: false } }),
  ]);

  const walletBalance = walletTx.reduce((sum, t) => sum + t.amount, 0);
  const rewardPoints = rewardTx._sum.points ?? 0;

  const stats = [
    { label: "Wallet Balance", value: `₹${(walletBalance / 100).toLocaleString("en-IN")}`, icon: Wallet, href: "/dashboard/wallet" },
    { label: "Reward Points", value: rewardPoints.toLocaleString(), icon: Gift, href: "/dashboard/rewards" },
    { label: "Upcoming Trips", value: upcomingBookings.length, icon: CalendarCheck, href: "/dashboard/bookings" },
    { label: "Unread Alerts", value: unreadNotifications, icon: Bell, href: "/dashboard/notifications" },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-white mb-1">
        Welcome back, {session!.user.name?.split(" ")[0] || "Traveler"}
      </h1>
      <p className="text-white/50 text-sm mb-10">Here&apos;s what&apos;s happening with your account.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="glass rounded-2xl p-6 hover:border-gold-500/40 transition-colors"
          >
            <s.icon className="w-5 h-5 text-gold-400 mb-4" />
            <p className="font-display text-2xl font-bold text-white">{s.value}</p>
            <p className="text-white/50 text-xs mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5">Upcoming Journeys</h2>
        {upcomingBookings.length === 0 ? (
          <p className="text-white/50 text-sm">
            No upcoming trips yet.{" "}
            <Link href="/packages" className="text-gold-400 hover:text-gold-300">
              Browse packages
            </Link>
            .
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {upcomingBookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="text-white font-medium text-sm">{b.package.title}</p>
                  <p className="text-white/50 text-xs">
                    {b.package.destination.name} &middot;{" "}
                    {new Date(b.startDate).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-gold-500/15 text-gold-400 capitalize">
                  {b.status.toLowerCase()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
