import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import LeadStatusSelect from "@/components/admin/LeadStatusSelect";
import Link from "next/link";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  NEW: "bg-blue-500/15 text-blue-300",
  CONTACTED: "bg-yellow-500/15 text-yellow-400",
  QUALIFIED: "bg-purple-500/15 text-purple-300",
  QUOTED: "bg-gold-500/15 text-gold-400",
  WON: "bg-green-500/15 text-green-400",
  LOST: "bg-red-500/15 text-red-400",
};

export default async function AdminCorporateLeadsPage() {
  const leads = await prisma.corporateLead.findMany({
    include: { quotations: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Corporate Leads" subtitle={`${leads.length} inquiries`} />

      <div className="glass rounded-2xl divide-y divide-white/5">
        {leads.map((lead) => (
          <div key={lead.id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
            <div>
              <p className="text-white text-sm font-medium">{lead.companyName}</p>
              <p className="text-white/40 text-xs">
                {lead.contactName} &middot; {lead.travelType} &middot; {lead.travelers} travelers
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className={cn("text-xs px-3 py-1 rounded-full", STATUS_STYLE[lead.status])}>
                {lead.status}
              </span>
              <LeadStatusSelect leadId={lead.id} currentStatus={lead.status} />
              <Link
                href={`/admin/corporate/${lead.id}/quote`}
                className="text-xs px-4 py-2 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold transition-colors"
              >
                {lead.quotations.length > 0 ? "New Quote" : "Build Quote"}
              </Link>
            </div>
          </div>
        ))}
        {leads.length === 0 && <p className="text-white/50 text-sm p-6">No leads yet.</p>}
      </div>
    </div>
  );
}
