import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  OPEN: "bg-blue-500/15 text-blue-300",
  IN_PROGRESS: "bg-yellow-500/15 text-yellow-400",
  RESOLVED: "bg-green-500/15 text-green-400",
  CLOSED: "bg-white/10 text-white/50",
};

export default async function AdminSupportPage() {
  const tickets = await prisma.supportTicket.findMany({
    include: { user: true, messages: true },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Support Tickets" subtitle={`${tickets.length} total`} />

      <div className="glass rounded-2xl divide-y divide-white/5">
        {tickets.map((t) => (
          <Link
            key={t.id}
            href={`/admin/support/${t.id}`}
            className="flex items-center justify-between px-6 py-5 hover:bg-white/5 transition-colors"
          >
            <div>
              <p className="text-white text-sm font-medium">{t.subject}</p>
              <p className="text-white/40 text-xs">
                {t.user.name} &middot; {t.messages.length} message{t.messages.length !== 1 ? "s" : ""}
              </p>
            </div>
            <span className={cn("text-xs px-3 py-1 rounded-full", STATUS_STYLE[t.status])}>
              {t.status.replace("_", " ")}
            </span>
          </Link>
        ))}
        {tickets.length === 0 && <p className="text-white/50 text-sm p-6">No tickets yet.</p>}
      </div>
    </div>
  );
}
