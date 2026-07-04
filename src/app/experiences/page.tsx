import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import ExperiencesGrid from "@/components/experiences/ExperiencesGrid";

export const metadata: Metadata = { title: "Experiences | Club Radiant International" };
export const revalidate = 60;

export default async function ExperiencesPage() {
  const experiences = await prisma.experience.findMany({
    where: { deletedAt: null },
    include: { category: true, destination: true },
    orderBy: { featured: "desc" },
  });

  const categories = await prisma.experienceCategory.findMany({ orderBy: { name: "asc" } });

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Experiences</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Curated Moments, Not Just Trips
          </h1>
          <p className="text-white/60">
            From private yacht charters to helicopter tours — book standalone experiences or
            add them to any package.
          </p>
        </div>

        <ExperiencesGrid
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          experiences={experiences.map((e) => ({
            slug: e.slug,
            title: e.title,
            summary: e.summary,
            heroImage: e.heroImage,
            priceFrom: e.priceFrom,
            durationHours: e.durationHours,
            categoryName: e.category.name,
            categorySlug: e.category.slug,
            destinationName: e.destination?.name ?? null,
            featured: e.featured,
          }))}
        />
      </div>
    </main>
  );
}
