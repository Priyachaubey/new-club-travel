"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, MapPin } from "lucide-react";
import { resolveImageUrl, cn } from "@/lib/utils";

type Experience = {
  slug: string;
  title: string;
  summary: string;
  heroImage: string;
  priceFrom: number;
  durationHours: number | null;
  categoryName: string;
  categorySlug: string;
  destinationName: string | null;
  featured: boolean;
};

export default function ExperiencesGrid({
  experiences,
  categories,
}: {
  experiences: Experience[];
  categories: { slug: string; name: string }[];
}) {
  const [filter, setFilter] = useState("All");

  const filtered = filter === "All" ? experiences : experiences.filter((e) => e.categorySlug === filter);

  return (
    <>
      <div className="flex flex-wrap justify-center gap-2 mb-12">
        {["All", ...categories.map((c) => c.slug)].map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium border transition-colors",
              filter === c
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            {c === "All" ? "All" : categories.find((cat) => cat.slug === c)?.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-white/50 py-16">No experiences in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((e, i) => (
            <motion.div
              key={e.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
              className="group rounded-2xl overflow-hidden border border-white/10 glass"
            >
              <Link href={`/experiences/${e.slug}`} className="block">
              <div className="relative aspect-[4/3]">
                <Image
                  src={resolveImageUrl(e.heroImage, "w=700&q=80")}
                  alt={e.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent" />
                <span className="absolute top-4 left-4 glass rounded-full px-3 py-1 text-xs text-gold-300">
                  {e.categoryName}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-display font-semibold text-white text-lg mb-1.5">{e.title}</h3>
                <p className="text-white/50 text-sm mb-4 line-clamp-2">{e.summary}</p>
                <div className="flex items-center justify-between text-xs text-white/50">
                  <div className="flex items-center gap-3">
                    {e.destinationName && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {e.destinationName}
                      </span>
                    )}
                    {e.durationHours && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {e.durationHours}h
                      </span>
                    )}
                  </div>
                  <span className="text-gold-400 font-semibold">
                    ₹{(e.priceFrom / 100).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </>
  );
}
