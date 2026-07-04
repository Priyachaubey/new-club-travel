import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import DestinationsGrid from "@/components/destinations/DestinationsGrid";
import InteractiveGlobeClient from "@/components/destinations/InteractiveGlobeClient";

export const metadata: Metadata = { title: "Destinations | Club Radiant International" };
export const revalidate = 60;

export default async function DestinationsPage() {
  const destinations = await prisma.destination.findMany({
    orderBy: { featured: "desc" },
  });

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">
            All Destinations
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Extraordinary Places Await
          </h1>
          <p className="text-white/60">
            Every destination is handpicked and backed by our on-the-ground partner network.
          </p>
        </div>

        <div className="mb-16">
          <InteractiveGlobeClient
            destinations={destinations
              .filter((d) => d.latitude != null && d.longitude != null)
              .map((d) => ({ slug: d.slug, name: d.name, latitude: d.latitude!, longitude: d.longitude! }))}
          />
        </div>

        <DestinationsGrid
          destinations={destinations.map((d) => ({
            slug: d.slug,
            name: d.name,
            tagline: d.tagline,
            rating: d.rating,
            priceFrom: d.priceFrom,
            heroImage: d.heroImage,
            category: d.category,
          }))}
        />
      </div>
    </main>
  );
}