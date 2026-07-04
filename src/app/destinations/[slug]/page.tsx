import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import WeatherWidget from "@/components/packages/WeatherWidget";
import { resolveImageUrl } from "@/lib/utils";
import { MapPin, Star, Utensils, Car, ShieldCheck, Sun, Clock } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dest = await prisma.destination.findUnique({ where: { slug } });
  if (!dest) return { title: "Destination Not Found" };
  return {
    title: dest.seoTitle || `${dest.name} | Club Radiant International`,
    description: dest.seoDescription || dest.tagline,
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const destination = await prisma.destination.findUnique({
    where: { slug, deletedAt: null },
    include: {
      countryRef: { include: { continent: true } },
      categories: { include: { category: true } },
      packages: { take: 3 },
    },
  });

  if (!destination) notFound();

  return (
    <main className="min-h-screen bg-navy-950">
      <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden">
        <Image
          src={resolveImageUrl(destination.heroImage, "w=1920&q=80")}
          alt={destination.name}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/20" />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 max-w-4xl mx-auto">
          <div className="flex items-center gap-2 text-gold-400 text-sm mb-3">
            <MapPin className="w-4 h-4" /> {destination.country}
            {destination.countryRef?.continent && ` · ${destination.countryRef.continent.name}`}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mb-3">
            {destination.name}
          </h1>
          <p className="text-white/70 text-lg">{destination.tagline}</p>
          <div className="flex flex-wrap gap-2 mt-4">
            {destination.categories.map((c) => (
              <span key={c.categoryId} className="text-xs px-3 py-1 rounded-full glass text-gold-300">
                {c.category.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-white mb-4">Overview</h2>
            <p className="text-white/60 leading-relaxed">{destination.description}</p>
          </div>

          {destination.highlights.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Highlights</h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {destination.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-white/70 text-sm">
                    <Star className="w-3.5 h-3.5 text-gold-400 shrink-0" /> {h}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {destination.travelTips.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Travel Tips</h2>
              <ul className="space-y-2">
                {destination.travelTips.map((t) => (
                  <li key={t} className="text-white/60 text-sm flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-gold-500 mt-1.5 shrink-0" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {destination.bestTime && (
              <div className="glass rounded-xl p-5 flex items-start gap-3">
                <Sun className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Best Time to Visit</p>
                  <p className="text-white/50 text-xs mt-0.5">{destination.bestTime}</p>
                </div>
              </div>
            )}
            {destination.climate && (
              <div className="glass rounded-xl p-5 flex items-start gap-3">
                <Clock className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Climate</p>
                  <p className="text-white/50 text-xs mt-0.5">{destination.climate}</p>
                </div>
              </div>
            )}
            {destination.foodGuide && (
              <div className="glass rounded-xl p-5 flex items-start gap-3">
                <Utensils className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Food Guide</p>
                  <p className="text-white/50 text-xs mt-0.5">{destination.foodGuide}</p>
                </div>
              </div>
            )}
            {destination.transportation && (
              <div className="glass rounded-xl p-5 flex items-start gap-3">
                <Car className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Getting Around</p>
                  <p className="text-white/50 text-xs mt-0.5">{destination.transportation}</p>
                </div>
              </div>
            )}
            {destination.safetyInfo && (
              <div className="glass rounded-xl p-5 flex items-start gap-3 sm:col-span-2">
                <ShieldCheck className="w-4 h-4 text-gold-400 mt-0.5 shrink-0" />
                <div>
                  <p className="text-white text-sm font-medium">Safety</p>
                  <p className="text-white/50 text-xs mt-0.5">{destination.safetyInfo}</p>
                </div>
              </div>
            )}
          </div>

          {destination.nearbyAttractions.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Nearby Attractions</h2>
              <div className="flex flex-wrap gap-2">
                {destination.nearbyAttractions.map((a) => (
                  <span key={a} className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-white/60">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          {destination.packages.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Packages Here</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {destination.packages.map((p) => (
                  <Link key={p.slug} href={`/packages/${p.slug}`} className="glass rounded-2xl p-4 hover:border-gold-500/40 transition-colors">
                    <p className="text-white text-sm font-medium mb-1">{p.title}</p>
                    <p className="text-gold-400 text-xs">
                      From ₹{((p.discountPrice ?? p.priceFrom) / 100).toLocaleString("en-IN")}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <WeatherWidget
            latitude={destination.latitude}
            longitude={destination.longitude}
            destinationName={destination.name}
          />
          <Link
            href={`/booking?package=${destination.packages[0]?.slug ?? ""}`}
            className="block text-center w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition-colors"
          >
            Plan a Trip Here
          </Link>
        </div>
      </div>
    </main>
  );
}
