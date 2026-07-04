import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { FileText, Download } from "lucide-react";

export default async function DocumentsPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [bookings, payments, visaDocs] = await Promise.all([
    prisma.booking.findMany({ where: { userId }, include: { package: true } }),
    prisma.payment.findMany({ where: { userId }, include: { booking: { include: { package: true } } } }),
    prisma.visaDocument.findMany({ where: { userId } }),
  ]);

  return (
    <div>
      <PageHeader title="Documents" subtitle="All your itineraries, invoices, and visa files in one place" />

      <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
        <h2 className="font-display text-base font-semibold text-white mb-4">Itineraries</h2>
        {bookings.length === 0 ? (
          <p className="text-white/50 text-sm">No itineraries yet.</p>
        ) : (
          <ul className="space-y-2">
            {bookings.map((b) => (
              <li key={b.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-white/70">
                  <FileText className="w-4 h-4 text-gold-400" /> {b.package.title}
                </span>
                <a href={`/api/dashboard/bookings/${b.id}/itinerary`} className="text-gold-400 hover:text-gold-300 flex items-center gap-1 text-xs">
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8 mb-6">
        <h2 className="font-display text-base font-semibold text-white mb-4">Invoices</h2>
        {payments.length === 0 ? (
          <p className="text-white/50 text-sm">No invoices yet.</p>
        ) : (
          <ul className="space-y-2">
            {payments.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-white/70">
                  <FileText className="w-4 h-4 text-gold-400" /> {p.booking.package.title} &mdash; ₹
                  {(p.amount / 100).toLocaleString("en-IN")}
                </span>
                <a href={`/api/dashboard/payments/${p.id}/invoice`} className="text-gold-400 hover:text-gold-300 flex items-center gap-1 text-xs">
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-base font-semibold text-white mb-4">Visa Files</h2>
        {visaDocs.length === 0 ? (
          <p className="text-white/50 text-sm">No visa documents yet.</p>
        ) : (
          <ul className="space-y-2">
            {visaDocs.map((v) => (
              <li key={v.id} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-white/70">
                  <FileText className="w-4 h-4 text-gold-400" /> {v.country} Visa
                </span>
                <span className="text-white/40 text-xs">{v.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
