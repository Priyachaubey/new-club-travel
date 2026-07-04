import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import PropertyNetworkExplorer from "@/components/properties/PropertyNetworkExplorer";

export const metadata: Metadata = { title: "Property Network | Club Radiant International" };
export const revalidate = 300;

const TIER_INFO = {
  PRIME: { label: "Prime", description: "Curated 4-star comfort across India's most-loved destinations." },
  REGALIA: { label: "Regalia", description: "Elevated 5-star stays with signature service and setting." },
  IMPERIAL: { label: "Imperial", description: "India's most extensive luxury and business hotel network." },
  INTERNATIONAL: { label: "International", description: "Our global partner network across 20+ countries." },
} as const;

export default async function PropertyNetworkPage() {
  // Only the aggregate counts + first page load server-side — the full 783-property
  // network is fetched incrementally client-side via /api/properties, never all at once.
  const tierCounts = await prisma.hotel.groupBy({
    by: ["tier"],
    where: { deletedAt: null },
    _count: true,
  });
  const total = tierCounts.reduce((sum, t) => sum + t._count, 0);
  const countsByTier = Object.fromEntries(tierCounts.map((t) => [t.tier, t._count]));

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Property Network</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            {total}+ Partner Properties
          </h1>
          <p className="text-white/60">
            From Prime comfort to our Imperial and International collections — every stay is
            matched to your membership tier and destination.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-14 max-w-3xl mx-auto">
          {(Object.keys(TIER_INFO) as (keyof typeof TIER_INFO)[]).map((tier) => (
            <div key={tier} className="glass rounded-2xl p-5 text-center">
              <p className="font-display text-2xl font-bold text-gold-400">{countsByTier[tier] ?? 0}</p>
              <p className="text-white/60 text-xs mt-1">{TIER_INFO[tier].label}</p>
            </div>
          ))}
        </div>

        <PropertyNetworkExplorer tierInfo={TIER_INFO} />

        <p className="text-center text-white/30 text-xs mt-14 max-w-2xl mx-auto">
          Property availability and eligibility vary by membership plan. Club Radiant
          International reserves the right to modify this list and offer alternate options
          of similar standard where a listed property is unavailable.
        </p>
      </div>
    </main>
  );
}
