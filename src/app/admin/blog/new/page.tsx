import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import PostComposer from "@/components/admin/PostComposer";

export default async function NewBlogPostPage() {
  const [categories, tags] = await Promise.all([
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.blogTag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="max-w-3xl">
      <PageHeader title="New Blog Post" subtitle="Write and publish a new article" />
      <PostComposer
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        tags={tags.map((t) => ({ id: t.id, name: t.name }))}
      />
    </div>
  );
}
