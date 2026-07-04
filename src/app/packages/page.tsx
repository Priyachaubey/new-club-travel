import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import PackagesGrid from "@/components/packages/PackagesGrid";

export const metadata: Metadata = { title: "Packages | Club Radiant International" };
export const revalidate = 60;

export default async function PackagesPage() {
  const packages = await prisma.package.findMany({
    include: { destination: true, reviews: true },
    orderBy: { featured: "desc" },
  });

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Packages</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Curated Luxury Packages
          </h1>
          <p className="text-white/60">
            From honeymoons to corporate retreats — every package is fully inclusive and
            crafted by our travel experts.
          </p>
        </div>

        <PackagesGrid
          packages={packages.map((p) => ({
            slug: p.slug,
            title: p.title,
            summary: p.summary,
            category: p.category,
            priceFrom: p.priceFrom,
            discountPrice: p.discountPrice,
            durationDays: p.durationDays,
            image: p.images[0] ?? p.destination.heroImage,
            destinationName: p.destination.name,
            avgRating:
              p.reviews.length > 0
                ? p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length
                : null,
            reviewCount: p.reviews.length,
          }))}
        />
      </div>
    </main>
  );
}
