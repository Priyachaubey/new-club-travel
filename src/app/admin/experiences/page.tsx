import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import ExperienceManager from "@/components/admin/ExperienceManager";

export default async function AdminExperiencesPage() {
  const [experiences, categories, destinations] = await Promise.all([
    prisma.experience.findMany({
      where: { deletedAt: null },
      include: { category: true, destination: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.experienceCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.destination.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Experiences" subtitle={`${experiences.length} total`} />
      <ExperienceManager
        initialExperiences={experiences.map((e) => ({
          id: e.id,
          title: e.title,
          categoryName: e.category.name,
          destinationName: e.destination?.name ?? null,
          priceFrom: e.priceFrom,
        }))}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        destinations={destinations.map((d) => ({ id: d.id, name: d.name }))}
      />
    </div>
  );
}
