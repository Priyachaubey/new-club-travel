import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import PackageManager from "@/components/admin/PackageManager";

export default async function AdminPackagesPage() {
  const [packages, destinations] = await Promise.all([
    prisma.package.findMany({ include: { destination: true }, orderBy: { createdAt: "desc" } }),
    prisma.destination.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Packages" subtitle={`${packages.length} total`} />
      <PackageManager
        initialPackages={packages.map((p) => ({
          id: p.id,
          title: p.title,
          destinationName: p.destination.name,
          category: p.category,
          priceFrom: p.priceFrom,
          featured: p.featured,
        }))}
        destinations={destinations.map((d) => ({ id: d.id, name: d.name }))}
      />
    </div>
  );
}
