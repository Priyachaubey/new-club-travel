import Image from "next/image";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { Star } from "lucide-react";

export default async function TravelHistoryPage() {
  const session = await auth();
  const trips = await prisma.booking.findMany({
    where: { userId: session!.user.id, status: "COMPLETED" },
    include: { package: { include: { destination: true } } },
    orderBy: { startDate: "desc" },
  });

  return (
    <div>
      <PageHeader title="Travel History" subtitle={`${trips.length} completed journeys with Club Radiant`} />

      {trips.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <p className="text-white/60">Your completed trips will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {trips.map((t) => (
            <div key={t.id} className="glass rounded-2xl overflow-hidden">
              <div className="relative h-36">
                <Image
                  src={`https://images.unsplash.com/${t.package.destination.heroImage}?w=600&q=80`}
                  alt={t.package.destination.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <p className="text-white font-medium">{t.package.title}</p>
                <p className="text-white/50 text-sm mb-2">
                  {t.package.destination.name} &middot; {new Date(t.startDate).getFullYear()}
                </p>
                <div className="flex items-center gap-1 text-xs text-gold-400">
                  <Star className="w-3 h-3 fill-gold-400" /> Completed
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
