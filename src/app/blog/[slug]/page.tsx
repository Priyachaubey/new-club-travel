import { notFound } from "next/navigation";
import { resolveImageUrl } from "@/lib/utils";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CommentSection from "@/components/blog/CommentSection";
import ShareButtons from "@/components/blog/ShareButtons";
import { Calendar, User } from "lucide-react";

export const revalidate = 120;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle ?? `${post.title} | Club Radiant Journal`,
    description: post.seoDescription ?? post.excerpt,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const post = await prisma.blogPost.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: true,
      category: true,
      tags: { include: { tag: true } },
      comments: { include: { user: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { categoryId: post.categoryId, id: { not: post.id }, status: "PUBLISHED" },
    take: 3,
  });

  return (
    <main className="min-h-screen bg-navy-950">
      <section className="relative h-[50vh] min-h-[380px] w-full overflow-hidden">
        <Image
          src={resolveImageUrl(post.coverImage, "w=1600&q=80")}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/20" />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 max-w-3xl mx-auto">
          <span className="text-gold-400 text-xs uppercase tracking-widest">
            {post.category.name}
          </span>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white mt-2 mb-4">
            {post.title}
          </h1>
          <div className="flex items-center gap-5 text-white/60 text-sm">
            <span className="flex items-center gap-1.5">
              <User className="w-4 h-4" /> {post.author.name}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />{" "}
              {(post.publishedAt ?? post.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Admin-authored content only (role-gated at write time) — safe to render as HTML. */}
        <div
          className="prose-invert max-w-none text-white/70 leading-relaxed [&>h2]:font-display [&>h2]:text-white [&>h2]:text-2xl [&>h2]:font-bold [&>h2]:mt-8 [&>h2]:mb-3 [&>p]:mb-4"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <div className="flex flex-wrap gap-2 mt-8">
          {post.tags.map((t) => (
            <span key={t.tag.slug} className="text-xs px-3 py-1 rounded-full bg-white/5 text-white/50">
              #{t.tag.name}
            </span>
          ))}
        </div>

        <ShareButtons title={post.title} />

        <CommentSection
          postId={post.id}
          isLoggedIn={!!session?.user}
          comments={post.comments.map((c) => ({
            id: c.id,
            content: c.content,
            authorName: c.user.name ?? "Traveler",
            createdAt: c.createdAt.toISOString(),
          }))}
        />

        {related.length > 0 && (
          <div className="mt-16 pt-10 border-t border-white/10">
            <h2 className="font-display text-2xl font-bold text-white mb-6">Related Articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <Link key={r.slug} href={`/blog/${r.slug}`} className="glass rounded-2xl overflow-hidden group">
                  <div className="relative h-28">
                    <Image
                      src={resolveImageUrl(r.coverImage, "w=500&q=80")}
                      alt={r.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-white text-sm font-medium">{r.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
