import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import GalleryMasonry from "@/components/gallery/GalleryMasonry";

export const metadata: Metadata = { title: "Gallery | Club Radiant International" };
export const revalidate = 300;

export default async function GalleryPage() {
  const [items, categoryRows] = await Promise.all([
    prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" }, take: 13 }),
    prisma.galleryItem.findMany({ select: { category: true }, distinct: ["category"] }),
  ]);

  const initialItems = items.slice(0, 12);
  const nextCursor = items.length > 12 ? items[11].id : null;

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Gallery</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Moments of Radiance
          </h1>
          <p className="text-white/60">
            Photos, films, and reels from the destinations our travelers call unforgettable.
          </p>
        </div>

        <GalleryMasonry
          initialItems={initialItems.map((i) => ({
            id: i.id,
            type: i.type,
            url: i.url,
            thumbnailUrl: i.thumbnailUrl,
            caption: i.caption,
            category: i.category,
            width: i.width,
            height: i.height,
          }))}
          initialCursor={nextCursor}
          categories={categoryRows.map((c) => c.category)}
        />
      </div>
    </main>
  );
}
