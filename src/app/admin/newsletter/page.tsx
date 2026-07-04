import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminNewsletterPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader title="Newsletter Subscribers" subtitle={`${subscribers.length} total`} />

      <div className="glass rounded-2xl divide-y divide-white/5">
        {subscribers.map((s) => (
          <div key={s.id} className="flex items-center justify-between px-6 py-4">
            <p className="text-white text-sm">{s.email}</p>
            <p className="text-white/40 text-xs">{s.createdAt.toLocaleDateString()}</p>
          </div>
        ))}
        {subscribers.length === 0 && <p className="text-white/50 text-sm p-6">No subscribers yet.</p>}
      </div>
    </div>
  );
}
