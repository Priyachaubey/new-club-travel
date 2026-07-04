import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import AdminTicketReply from "@/components/admin/AdminTicketReply";
import { cn } from "@/lib/utils";

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = await prisma.supportTicket.findUnique({
    where: { id },
    include: { user: true, messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!ticket) notFound();

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={ticket.subject}
        subtitle={`${ticket.user.name} · ${ticket.user.email}`}
      />

      <div className="glass rounded-2xl p-6 space-y-4 mb-6">
        {ticket.messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "max-w-[80%] rounded-xl px-4 py-3 text-sm",
              m.sender === "support" ? "ml-auto bg-gold-500/15 text-white" : "bg-white/5 text-white/80"
            )}
          >
            <p>{m.message}</p>
            <p className="text-white/30 text-xs mt-1">{m.createdAt.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <AdminTicketReply ticketId={ticket.id} currentStatus={ticket.status} />
    </div>
  );
}
