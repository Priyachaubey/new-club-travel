"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { cn } from "@/lib/utils";

type Option = { id: string; name: string };

export default function PostComposer({
  categories,
  tags,
}: {
  categories: Option[];
  tags: Option[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTag = (id: string) =>
    setSelectedTags((prev) => (prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]));

  const submit = async (status: "DRAFT" | "PUBLISHED") => {
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/blog/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
        excerpt,
        content,
        coverImage: coverImage || "photo-1507525428034-b723cf961d3e",
        categoryId,
        tagIds: selectedTags,
        status,
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || "Something went wrong");
      return;
    }
    router.push("/admin/blog");
  };

  return (
    <div className="space-y-5">
      {error && <p className="text-sm text-red-400">{error}</p>}

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Post title"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-display font-semibold text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="url-slug (auto-generated if empty)"
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id} className="bg-navy-900">
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <input
        value={coverImage}
        onChange={(e) => setCoverImage(e.target.value)}
        placeholder="Unsplash photo ID (e.g. photo-1507525428034-b723cf961d3e)"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
      />

      <textarea
        value={excerpt}
        onChange={(e) => setExcerpt(e.target.value)}
        placeholder="Short excerpt for previews and SEO"
        rows={2}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500 resize-none"
      />

      <div className="flex flex-wrap gap-2">
        {tags.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => toggleTag(t.id)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs border transition-colors",
              selectedTags.includes(t.id)
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/50 border-white/15 hover:border-gold-500/50"
            )}
          >
            {t.name}
          </button>
        ))}
      </div>

      <RichTextEditor content={content} onChange={setContent} />

      <div className="flex gap-3">
        <button
          onClick={() => submit("DRAFT")}
          disabled={loading || !title}
          className="flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 text-white text-sm disabled:opacity-40 hover:border-white/30 transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Save Draft
        </button>
        <button
          onClick={() => submit("PUBLISHED")}
          disabled={loading || !title || !categoryId}
          className="flex items-center gap-2 px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-navy-950 font-semibold text-sm transition-colors"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Publish
        </button>
      </div>
    </div>
  );
}
