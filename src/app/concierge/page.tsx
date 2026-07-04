import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ConciergeTools from "@/components/ai/ConciergeTools";

export const metadata: Metadata = { title: "AI Concierge | Club Radiant International" };

export default async function ConciergePage() {
  const destinations = await prisma.destination.findMany({ orderBy: { featured: "desc" } });

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">AI Concierge</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Plan With Intelligence
          </h1>
          <p className="text-white/60">
            Estimate your budget, find your ideal destination, and chat with our AI concierge
            — the floating chat button (bottom right) is available on every page once you sign in.
          </p>
        </div>

        <ConciergeTools
          destinations={destinations.map((d) => ({
            slug: d.slug,
            name: d.name,
            tagline: d.tagline,
            heroImage: d.heroImage,
            category: d.category,
            priceFrom: d.priceFrom,
          }))}
        />
      </div>
    </main>
  );
}
