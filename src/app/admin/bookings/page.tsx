import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-400",
  CONFIRMED: "bg-gold-500/15 text-gold-400",
  COMPLETED: "bg-green-500/15 text-green-400",
  CANCELLED: "bg-red-500/15 text-red-400",
};

export default async function AdminBookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: status ? { status: status as never } : undefined,
    include: { user: true, package: { include: { destination: true } }, payment: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

  return (
    <div>
      <PageHeader title="Bookings" subtitle={`${bookings.length} shown (latest 100)`} />

      <div className="flex flex-wrap gap-2 mb-6">
        <a
          href="/admin/bookings"
          className={cn("px-4 py-2 rounded-full text-xs border transition-colors", !status ? "bg-gold-500 text-navy-950 border-gold-500" : "text-white/60 border-white/15")}
        >
          All
        </a>
        {statuses.map((s) => (
          <a
            key={s}
            href={`/admin/bookings?status=${s}`}
            className={cn("px-4 py-2 rounded-full text-xs border transition-colors", status === s ? "bg-gold-500 text-navy-950 border-gold-500" : "text-white/60 border-white/15")}
          >
            {s}
          </a>
        ))}
      </div>

      <div className="glass rounded-2xl overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-white/40 text-xs uppercase tracking-wide border-b border-white/5">
              <th className="px-6 py-4 font-medium">Traveler</th>
              <th className="px-6 py-4 font-medium">Package</th>
              <th className="px-6 py-4 font-medium">Amount</th>
              <th className="px-6 py-4 font-medium">Payment</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-b border-white/5 last:border-0">
                <td className="px-6 py-4 text-white whitespace-nowrap">{b.user.name}</td>
                <td className="px-6 py-4 text-white/60 whitespace-nowrap">{b.package.title}</td>
                <td className="px-6 py-4 text-white whitespace-nowrap">₹{(b.totalAmount / 100).toLocaleString("en-IN")}</td>
                <td className="px-6 py-4 text-white/50 whitespace-nowrap capitalize">{b.payment?.method ?? "—"}</td>
                <td className="px-6 py-4">
                  <span className={cn("text-xs px-3 py-1 rounded-full capitalize", STATUS_STYLE[b.status])}>
                    {b.status.toLowerCase()}
                  </span>
                </td>
                <td className="px-6 py-4 text-white/40 whitespace-nowrap">{b.createdAt.toLocaleDateString()}</td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-white/50">
                  No bookings match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
