import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-400",
  SUCCESS: "bg-green-500/15 text-green-400",
  FAILED: "bg-red-500/15 text-red-400",
  REFUNDED: "bg-blue-500/15 text-blue-300",
};

export default async function PaymentsPage() {
  const session = await auth();
  const payments = await prisma.payment.findMany({
    where: { userId: session!.user.id },
    include: { booking: { include: { package: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Payments & Invoices" subtitle="All transactions for your bookings" />

      {payments.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-white/60">No payments yet.</p>
        </div>
      ) : (
        <div className="glass rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-white/40 text-xs uppercase tracking-wide border-b border-white/5">
                <th className="px-6 py-4 font-medium">Package</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Invoice</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-white/5 last:border-0">
                  <td className="px-6 py-4 text-white">{p.booking.package.title}</td>
                  <td className="px-6 py-4 text-white/50">{p.createdAt.toDateString()}</td>
                  <td className="px-6 py-4 text-white">₹{(p.amount / 100).toLocaleString("en-IN")}</td>
                  <td className="px-6 py-4">
                    <span className={cn("text-xs px-3 py-1 rounded-full capitalize", STATUS_STYLE[p.status])}>
                      {p.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <a
                      href={`/api/dashboard/payments/${p.id}/invoice`}
                      className="inline-flex items-center gap-1.5 text-gold-400 hover:text-gold-300 text-xs"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
