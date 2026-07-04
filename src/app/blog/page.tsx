import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import BlogGrid from "@/components/blog/BlogGrid";

export const metadata: Metadata = { title: "Journal | Club Radiant International" };
export const revalidate = 120;

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true, tags: { include: { tag: true } }, author: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Journal</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Stories &amp; Travel Wisdom
          </h1>
          <p className="text-white/60">
            Destination guides, insider tips, and everything our concierge team has learned
            along the way.
          </p>
        </div>

        <BlogGrid
          categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
          posts={posts.map((p) => ({
            slug: p.slug,
            title: p.title,
            excerpt: p.excerpt,
            coverImage: p.coverImage,
            categoryName: p.category.name,
            categorySlug: p.category.slug,
            tags: p.tags.map((t) => t.tag.name),
            authorName: p.author.name ?? "Club Radiant",
            publishedAt: p.publishedAt?.toISOString() ?? p.createdAt.toISOString(),
            featured: p.featured,
          }))}
        />
      </div>
    </main>
  );
}
