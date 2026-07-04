import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import DestinationManager from "@/components/admin/DestinationManager";

export default async function AdminDestinationsPage() {
  const destinations = await prisma.destination.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader title="Destinations" subtitle={`${destinations.length} total`} />
      <DestinationManager
        initialDestinations={destinations.map((d) => ({
          id: d.id,
          slug: d.slug,
          name: d.name,
          tagline: d.tagline,
          country: d.country,
          heroImage: d.heroImage,
          priceFrom: d.priceFrom,
          featured: d.featured,
        }))}
      />
    </div>
  );
}
