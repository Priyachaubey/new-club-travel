import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminFormsPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });

  return (
    <div>
      <PageHeader title="Contact Messages" subtitle={`${messages.length} received`} />

      <div className="glass rounded-2xl divide-y divide-white/5">
        {messages.map((m) => (
          <div key={m.id} className="px-6 py-5">
            <div className="flex items-center justify-between mb-1">
              <p className="text-white text-sm font-medium">{m.name} &middot; {m.email}</p>
              <p className="text-white/30 text-xs">{m.createdAt.toLocaleString()}</p>
            </div>
            {m.subject && <p className="text-gold-400 text-xs mb-1">{m.subject}</p>}
            <p className="text-white/60 text-sm">{m.message}</p>
          </div>
        ))}
        {messages.length === 0 && <p className="text-white/50 text-sm p-6">No messages yet.</p>}
      </div>
    </div>
  );
}
