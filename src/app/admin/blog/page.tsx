import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { cn } from "@/lib/utils";

export default async function AdminBlogListPage() {
  const posts = await prisma.blogPost.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader
        title="Blog Posts"
        subtitle={`${posts.length} articles`}
        action={
          <Link
            href="/admin/blog/new"
            className="px-5 py-2.5 rounded-full bg-gold-500 text-navy-950 text-sm font-semibold hover:bg-gold-400 transition-colors"
          >
            New Post
          </Link>
        }
      />

      <div className="glass rounded-2xl divide-y divide-white/5">
        {posts.map((p) => (
          <Link
            key={p.id}
            href={`/admin/blog/${p.id}`}
            className="flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors"
          >
            <div>
              <p className="text-white text-sm font-medium">{p.title}</p>
              <p className="text-white/40 text-xs">{p.category.name}</p>
            </div>
            <span
              className={cn(
                "text-xs px-3 py-1 rounded-full",
                p.status === "PUBLISHED" ? "bg-green-500/15 text-green-400" : "bg-white/10 text-white/50"
              )}
            >
              {p.status}
            </span>
          </Link>
        ))}
        {posts.length === 0 && <p className="text-white/50 text-sm p-6">No posts yet.</p>}
      </div>
    </div>
  );
}
