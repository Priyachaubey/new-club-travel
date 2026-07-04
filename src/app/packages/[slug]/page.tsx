import { notFound } from "next/navigation";
import { resolveImageUrl } from "@/lib/utils";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import WeatherWidget from "@/components/packages/WeatherWidget";
import PackageFaqs from "@/components/packages/PackageFaqs";
import { Star, Clock, Users, Check, X, MapPin } from "lucide-react";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg) return { title: "Package Not Found" };
  return {
    title: pkg.seoTitle || `${pkg.title} | Club Radiant International`,
    description: pkg.seoDescription || pkg.summary,
  };
}

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const pkg = await prisma.package.findUnique({
    where: { slug },
    include: {
      destination: true,
      itinerary: { orderBy: { day: "asc" } },
      hotels: { include: { hotel: true } },
      reviews: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!pkg) notFound();

  const related = await prisma.package.findMany({
    where: { destinationId: pkg.destinationId, id: { not: pkg.id } },
    take: 3,
  });

  const avgRating =
    pkg.reviews.length > 0
      ? pkg.reviews.reduce((s, r) => s + r.rating, 0) / pkg.reviews.length
      : null;

  const faqs = (pkg.faqs as { question: string; answer: string }[] | null) ?? [];

  return (
    <main className="min-h-screen bg-navy-950">
      {/* Hero */}
      <section className="relative h-[70vh] min-h-[480px] w-full overflow-hidden">
        {pkg.heroVideo ? (
          <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
            <source src={pkg.heroVideo} type="video/mp4" />
          </video>
        ) : (
          <Image
            src={resolveImageUrl(pkg.images[0] ?? pkg.destination.heroImage, "w=1920&q=80")}
            alt={pkg.title}
            fill
            className="object-cover"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/20" />

        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-12 max-w-5xl mx-auto">
          <div className="flex items-center gap-2 text-gold-400 text-sm mb-3">
            <MapPin className="w-4 h-4" /> {pkg.destination.name}, {pkg.destination.country}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mb-4">
            {pkg.title}
          </h1>
          <div className="flex flex-wrap items-center gap-5 text-white/70 text-sm">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" /> {pkg.durationDays} days
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4" /> Up to {pkg.maxTravelers} travelers
            </span>
            {avgRating && (
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-gold-400 fill-gold-400" />
                {avgRating.toFixed(1)} ({pkg.reviews.length} reviews)
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-white mb-4">Overview</h2>
            <p className="text-white/60 leading-relaxed">{pkg.description}</p>
          </div>

          {pkg.images.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Gallery</h2>
              <div className="grid grid-cols-2 gap-3">
                {pkg.images.map((img) => (
                  <div key={img} className="relative aspect-[4/3] rounded-xl overflow-hidden">
                    <Image
                      src={resolveImageUrl(img, "w=600&q=80")}
                      alt={pkg.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {pkg.itinerary.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">Itinerary</h2>
              <div className="space-y-5">
                {pkg.itinerary.map((day) => (
                  <div key={day.id} className="glass rounded-2xl p-5 flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-gold-500/15 text-gold-400 flex items-center justify-center font-display font-bold shrink-0">
                      {day.day}
                    </div>
                    <div>
                      <p className="text-white font-medium mb-1">{day.title}</p>
                      <p className="text-white/50 text-sm">{day.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pkg.hotels.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">Hotels & Resorts</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {pkg.hotels.map((ph) => (
                  <div key={ph.id} className="glass rounded-2xl overflow-hidden">
                    <div className="relative h-32">
                      <Image
                        src={resolveImageUrl(ph.hotel.image, "w=600&q=80")}
                        alt={ph.hotel.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-white font-medium text-sm">{ph.hotel.name}</p>
                      <p className="text-white/40 text-xs mb-1">
                        {ph.hotel.city} &middot; {ph.nights} nights &middot;{" "}
                        {"★".repeat(ph.hotel.starRating)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display text-lg font-semibold text-white mb-3">Inclusions</h3>
              <ul className="space-y-2">
                {pkg.inclusions.map((i) => (
                  <li key={i} className="flex items-start gap-2 text-white/70 text-sm">
                    <Check className="w-4 h-4 text-green-400 mt-0.5 shrink-0" /> {i}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-white mb-3">Exclusions</h3>
              <ul className="space-y-2">
                {pkg.exclusions.map((e) => (
                  <li key={e} className="flex items-start gap-2 text-white/50 text-sm">
                    <X className="w-4 h-4 text-red-400/70 mt-0.5 shrink-0" /> {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {faqs.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">
                Frequently Asked Questions
              </h2>
              <PackageFaqs faqs={faqs} />
            </div>
          )}

          {pkg.reviews.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-6">Reviews</h2>
              <div className="space-y-4">
                {pkg.reviews.map((r) => (
                  <div key={r.id} className="glass rounded-2xl p-5">
                    <div className="flex items-center gap-2 mb-2">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                      ))}
                    </div>
                    <p className="text-white/70 text-sm mb-2">{r.comment}</p>
                    <p className="text-white/40 text-xs">{r.authorName}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="glass rounded-2xl p-6 sticky top-28">
            <p className="text-white/50 text-xs mb-1">Starting from</p>
            <div className="flex items-baseline gap-2 mb-6">
              {pkg.discountPrice && (
                <span className="text-white/30 line-through text-sm">
                  ₹{(pkg.priceFrom / 100).toLocaleString("en-IN")}
                </span>
              )}
              <span className="font-display text-3xl font-bold text-white">
                ₹{((pkg.discountPrice ?? pkg.priceFrom) / 100).toLocaleString("en-IN")}
              </span>
              <span className="text-white/40 text-xs">/ person</span>
            </div>
            <Link
              href={`/booking?package=${pkg.slug}`}
              className="block text-center w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition-colors"
            >
              Book Now
            </Link>
          </div>

          <WeatherWidget
            latitude={pkg.destination.latitude}
            longitude={pkg.destination.longitude}
            destinationName={pkg.destination.name}
          />

          {pkg.destination.latitude && pkg.destination.longitude && (
            <div className="glass rounded-2xl overflow-hidden h-48">
              <iframe
                title="Destination map"
                className="w-full h-full grayscale contrast-125 opacity-80"
                src={`https://www.google.com/maps?q=${pkg.destination.latitude},${pkg.destination.longitude}&z=6&output=embed`}
                loading="lazy"
              />
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          <h2 className="font-display text-2xl font-bold text-white mb-6">
            More in {pkg.destination.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/packages/${r.slug}`}
                className="glass rounded-2xl overflow-hidden group"
              >
                <div className="relative h-32">
                  <Image
                    src={resolveImageUrl(r.images[0] ?? pkg.destination.heroImage, "w=600&q=80")}
                    alt={r.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <p className="text-white text-sm font-medium">{r.title}</p>
                  <p className="text-gold-400 text-xs mt-1">
                    From ₹{(r.priceFrom / 100).toLocaleString("en-IN")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
