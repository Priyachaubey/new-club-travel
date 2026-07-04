import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import NewTicketForm from "@/components/dashboard/NewTicketForm";
import { cn } from "@/lib/utils";

const STATUS_STYLE: Record<string, string> = {
  OPEN: "bg-blue-500/15 text-blue-300",
  IN_PROGRESS: "bg-yellow-500/15 text-yellow-400",
  RESOLVED: "bg-green-500/15 text-green-400",
  CLOSED: "bg-white/10 text-white/50",
};

export default async function SupportPage() {
  const session = await auth();
  const tickets = await prisma.supportTicket.findMany({
    where: { userId: session!.user.id },
    include: { messages: { orderBy: { createdAt: "asc" }, take: 1 } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Support" subtitle="Our concierge team responds within 24 hours" />

      <NewTicketForm />

      <div className="glass rounded-2xl p-6 sm:p-8 mt-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5">Your Tickets</h2>
        {tickets.length === 0 ? (
          <p className="text-white/50 text-sm">No support tickets yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {tickets.map((t) => (
              <li key={t.id} className="py-4">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-white text-sm font-medium">{t.subject}</p>
                  <span className={cn("text-xs px-3 py-1 rounded-full capitalize", STATUS_STYLE[t.status])}>
                    {t.status.replace("_", " ").toLowerCase()}
                  </span>
                </div>
                <p className="text-white/50 text-sm">{t.messages[0]?.message}</p>
                <p className="text-white/30 text-xs mt-1">{t.createdAt.toDateString()}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
