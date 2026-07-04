import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { Heart } from "lucide-react";

export default async function SavedPackagesPage() {
  const session = await auth();
  const saved = await prisma.savedPackage.findMany({
    where: { userId: session!.user.id },
    include: { package: { include: { destination: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Saved Packages" subtitle="Your wishlist for future journeys" />

      {saved.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <Heart className="w-8 h-8 text-white/20 mx-auto mb-3" />
          <p className="text-white/60 mb-4">Nothing saved yet.</p>
          <Link href="/packages" className="text-gold-400 hover:text-gold-300 text-sm">
            Browse packages
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {saved.map((s) => (
            <Link
              key={s.id}
              href={`/packages/${s.package.slug}`}
              className="glass rounded-2xl overflow-hidden group"
            >
              <div className="relative h-36">
                <Image
                  src={`https://images.unsplash.com/${s.package.destination.heroImage}?w=600&q=80`}
                  alt={s.package.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <p className="text-white font-medium">{s.package.title}</p>
                <p className="text-white/50 text-sm">{s.package.destination.name}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
