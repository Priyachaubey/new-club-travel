import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { Users, CalendarCheck, DollarSign, Package, FileText, Mail } from "lucide-react";
import Link from "next/link";

export default async function AdminDashboardPage() {
  const [userCount, bookingCount, revenue, packageCount, ticketCount, newsletterCount, recentBookings] =
    await Promise.all([
      prisma.user.count(),
      prisma.booking.count(),
      prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
      prisma.package.count(),
      prisma.supportTicket.count({ where: { status: { in: ["OPEN", "IN_PROGRESS"] } } }),
      prisma.newsletterSubscriber.count(),
      prisma.booking.findMany({
        include: { user: true, package: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const stats = [
    { label: "Total Users", value: userCount.toLocaleString(), icon: Users, href: "/admin/users" },
    { label: "Total Bookings", value: bookingCount.toLocaleString(), icon: CalendarCheck, href: "/admin/bookings" },
    { label: "Revenue", value: `₹${((revenue._sum.amount ?? 0) / 100).toLocaleString("en-IN")}`, icon: DollarSign, href: "/admin/bookings" },
    { label: "Packages", value: packageCount.toLocaleString(), icon: Package, href: "/admin/packages" },
    { label: "Open Tickets", value: ticketCount.toLocaleString(), icon: FileText, href: "/admin/support" },
    { label: "Newsletter Subs", value: newsletterCount.toLocaleString(), icon: Mail, href: "/admin/newsletter" },
  ];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Club Radiant International — operations overview" />

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-5 mb-10">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="glass rounded-2xl p-6 hover:border-gold-500/40 transition-colors">
            <s.icon className="w-5 h-5 text-gold-400 mb-4" />
            <p className="font-display text-2xl font-bold text-white">{s.value}</p>
            <p className="text-white/50 text-xs mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5">Recent Bookings</h2>
        {recentBookings.length === 0 ? (
          <p className="text-white/50 text-sm">No bookings yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {recentBookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="text-white">{b.package.title}</p>
                  <p className="text-white/40 text-xs">{b.user.name} &middot; {b.user.email}</p>
                </div>
                <div className="text-right">
                  <p className="text-white">₹{(b.totalAmount / 100).toLocaleString("en-IN")}</p>
                  <p className="text-white/40 text-xs">{b.status}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
