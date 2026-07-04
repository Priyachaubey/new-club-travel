import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import MediaLibrary from "@/components/admin/MediaLibrary";

export default async function AdminGalleryPage() {
  const items = await prisma.galleryItem.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader
        title="Media Library"
        subtitle="Upload photos, travel reels, and destination films — real Cloudinary storage when configured"
      />
      <MediaLibrary
        initialItems={items.map((i) => ({
          id: i.id,
          type: i.type,
          url: i.url,
          thumbnailUrl: i.thumbnailUrl,
          caption: i.caption,
          category: i.category,
          featured: i.featured,
        }))}
      />
    </div>
  );
}
