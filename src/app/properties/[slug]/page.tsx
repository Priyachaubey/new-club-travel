import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { resolveImageUrl } from "@/lib/utils";
import { MapPin, Star, ShieldCheck } from "lucide-react";
import WeatherWidget from "@/components/packages/WeatherWidget";
import PropertyActions from "@/components/properties/PropertyActions";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hotel = await prisma.hotel.findUnique({ where: { slug } });
  if (!hotel) return { title: "Property Not Found" };
  return { title: `${hotel.name} | Club Radiant International`, description: `${hotel.name} in ${hotel.city}, ${hotel.country}.` };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const hotel = await prisma.hotel.findUnique({
    where: { slug, deletedAt: null },
    include: { destination: { include: { packages: { take: 3 } } } },
  });

  if (!hotel) notFound();

  // Related destinations: same country, excluding the matched one if any — gracefully
  // returns an empty list for the ~90% of properties whose city isn't a seeded Destination.
  const relatedDestinations = await prisma.destination.findMany({
    where: { deletedAt: null, country: hotel.country, id: { not: hotel.destination?.id } },
    take: 3,
  });

  const travelReels = await prisma.galleryItem.findMany({
    where: { type: "VIDEO", caption: { contains: hotel.city, mode: "insensitive" } },
    take: 4,
  });

  const gallery = hotel.gallery.length > 0 ? hotel.gallery : [hotel.image];

  return (
    <main className="min-h-screen bg-navy-950">
      <section className="relative h-[55vh] min-h-[400px] w-full overflow-hidden">
        <Image src={resolveImageUrl(hotel.image, "w=1920&q=80")} alt={hotel.name} fill priority className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/20" />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 max-w-4xl mx-auto">
          <div className="flex items-center gap-3 text-gold-400 text-sm mb-3">
            <span className="glass rounded-full px-3 py-1 text-xs uppercase tracking-wide">{hotel.tier}</span>
            {hotel.brand && <span className="text-white/50">{hotel.brand}</span>}
          </div>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mb-3">{hotel.name}</h1>
          <div className="flex items-center gap-4 text-white/70 text-sm">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4" /> {hotel.city}, {hotel.country}
            </span>
            <span className="flex items-center gap-0.5 text-gold-400">
              {Array.from({ length: hotel.starRating }).map((_, i) => <Star key={i} className="w-4 h-4 fill-gold-400" />)}
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-12">
          <PropertyActions hotelId={hotel.id} hotelName={hotel.name} />

          {gallery.length > 1 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Gallery</h2>
              <div className="grid grid-cols-3 gap-3">
                {gallery.map((img, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                    <Image src={resolveImageUrl(img, "w=400&q=75")} alt={`${hotel.name} ${i + 1}`} fill className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {hotel.amenities.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {hotel.amenities.map((a) => (
                  <span key={a} className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-white/60">{a}</span>
                ))}
              </div>
            </div>
          )}

          {hotel.destination ? (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold text-white mb-4">About {hotel.city}</h2>
                <p className="text-white/60 leading-relaxed">{hotel.destination.description}</p>
              </div>
              {hotel.destination.nearbyAttractions.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-4">Nearby Attractions</h2>
                  <div className="flex flex-wrap gap-2">
                    {hotel.destination.nearbyAttractions.map((a) => (
                      <span key={a} className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-white/60">{a}</span>
                    ))}
                  </div>
                </div>
              )}
              {hotel.destination.packages.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl font-bold text-white mb-4">Available Travel Packages</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {hotel.destination.packages.map((p) => (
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
            </>
          ) : (
            <div className="glass rounded-2xl p-6 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
              <p className="text-white/50 text-sm leading-relaxed">
                Detailed destination information for {hotel.city} — weather, visa requirements,
                and curated attractions — is being progressively added. Contact our concierge
                team for full details on this property today.
              </p>
            </div>
          )}

          {travelReels.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Travel Reels</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {travelReels.map((reel) => (
                  <div key={reel.id} className="relative aspect-[9/16] rounded-xl overflow-hidden bg-black">
                    <video
                      src={reel.url}
                      poster={reel.thumbnailUrl ? resolveImageUrl(reel.thumbnailUrl, "w=300&q=70") : undefined}
                      controls
                      muted
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {relatedDestinations.length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold text-white mb-4">Related Destinations</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedDestinations.map((d) => (
                  <Link key={d.slug} href={`/destinations/${d.slug}`} className="glass rounded-2xl p-4 hover:border-gold-500/40 transition-colors">
                    <p className="text-white text-sm font-medium">{d.name}</p>
                    <p className="text-white/40 text-xs mt-1">{d.tagline}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl overflow-hidden border border-white/10 aspect-video">
            <iframe
              title={`Map showing ${hotel.city}, ${hotel.country}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(`${hotel.name}, ${hotel.city}, ${hotel.country}`)}&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          {hotel.destination && (
            <WeatherWidget
              latitude={hotel.destination.latitude}
              longitude={hotel.destination.longitude}
              destinationName={hotel.city}
            />
          )}
          <Link
            href={`/contact?property=${encodeURIComponent(hotel.name)}`}
            className="block text-center w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition-colors"
          >
            Book This Property
          </Link>
          <p className="text-center text-white/30 text-xs">
            Have questions? Ask our AI Concierge in the chat widget for tailored advice on
            this property.
          </p>
        </div>
      </div>
    </main>
  );
}
