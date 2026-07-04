"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Calendar, User } from "lucide-react";
import { cn, resolveImageUrl } from "@/lib/utils";

type Post = {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  categoryName: string;
  categorySlug: string;
  tags: string[];
  authorName: string;
  publishedAt: string;
  featured: boolean;
};

export default function BlogGrid({
  posts,
  categories,
}: {
  posts: Post[];
  categories: { slug: string; name: string }[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const featured = posts.find((p) => p.featured);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      const matchesCategory = category === "All" || p.categorySlug === category;
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(query.toLowerCase()) ||
        p.tags.some((t) => t.toLowerCase().includes(query.toLowerCase()));
      return matchesCategory && matchesQuery;
    });
  }, [posts, query, category]);

  return (
    <>
      {featured && !query && category === "All" && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group relative block rounded-3xl overflow-hidden mb-14 aspect-[16/7]"
        >
          <Image
            src={resolveImageUrl(featured.coverImage, "w=1600&q=80")}
            alt={featured.title}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-8 sm:p-10 max-w-2xl">
            <span className="text-gold-400 text-xs uppercase tracking-widest">
              {featured.categoryName}
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mt-2 mb-3">
              {featured.title}
            </h2>
            <p className="text-white/60 text-sm hidden sm:block">{featured.excerpt}</p>
          </div>
        </Link>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-10">
        <label className="flex-1 flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
          <Search className="w-4 h-4 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {["All", ...categories.map((c) => c.slug)].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "px-4 py-2 rounded-full text-xs font-medium border transition-colors",
                category === c
                  ? "bg-gold-500 text-navy-950 border-gold-500"
                  : "text-white/60 border-white/15 hover:border-gold-500/50"
              )}
            >
              {c === "All" ? "All" : categories.find((cat) => cat.slug === c)?.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
          >
            <Link href={`/blog/${p.slug}`} className="group block">
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-4">
                <Image
                  src={resolveImageUrl(p.coverImage, "w=700&q=80")}
                  alt={p.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
              </div>
              <span className="text-gold-400 text-xs uppercase tracking-wide">{p.categoryName}</span>
              <h3 className="font-display font-semibold text-white text-lg mt-1.5 mb-2 group-hover:text-gold-300 transition-colors">
                {p.title}
              </h3>
              <p className="text-white/50 text-sm mb-3 line-clamp-2">{p.excerpt}</p>
              <div className="flex items-center gap-4 text-white/40 text-xs">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> {p.authorName}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {new Date(p.publishedAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <p className="col-span-full text-center text-white/50 py-16">No articles found.</p>
        )}
      </div>
    </>
  );
}
