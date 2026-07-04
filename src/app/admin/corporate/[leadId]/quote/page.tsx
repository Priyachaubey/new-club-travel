import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import QuotationBuilder from "@/components/admin/QuotationBuilder";
import Link from "next/link";
import { Download } from "lucide-react";

export default async function QuoteBuilderPage({
  params,
}: {
  params: Promise<{ leadId: string }>;
}) {
  const { leadId } = await params;
  const lead = await prisma.corporateLead.findUnique({
    where: { id: leadId },
    include: { quotations: { orderBy: { createdAt: "desc" } } },
  });
  if (!lead) notFound();

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={`Quotation Builder — ${lead.companyName}`}
        subtitle={`${lead.contactName} · ${lead.travelType} · ${lead.travelers} travelers`}
      />

      <QuotationBuilder leadId={lead.id} defaultTitle={`${lead.travelType} Proposal — ${lead.companyName}`} />

      {lead.quotations.length > 0 && (
        <div className="glass rounded-2xl p-6 mt-8">
          <h2 className="font-display text-lg font-semibold text-white mb-4">Past Quotations</h2>
          <ul className="divide-y divide-white/5">
            {lead.quotations.map((q) => (
              <li key={q.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-white text-sm">{q.title}</p>
                  <p className="text-white/40 text-xs">
                    ₹{(q.total / 100).toLocaleString("en-IN")} &middot; {q.status}
                  </p>
                </div>
                <a
                  href={`/api/admin/corporate/quotations/${q.id}/pdf`}
                  className="flex items-center gap-1.5 text-gold-400 hover:text-gold-300 text-xs"
                >
                  <Download className="w-3.5 h-3.5" /> PDF
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Link href="/admin/corporate" className="inline-block mt-6 text-white/50 text-sm hover:text-white">
        &larr; Back to leads
      </Link>
    </div>
  );
}
