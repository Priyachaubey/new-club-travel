"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Star, ArrowUpRight } from "lucide-react";
import { cn, resolveImageUrl } from "@/lib/utils";
import TiltCard from "@/components/ui/TiltCard";

type Destination = {
  slug: string;
  name: string;
  tagline: string;
  rating: number;
  priceFrom: number;
  heroImage: string;
  category: string[];
};

export default function DestinationsGrid({ destinations }: { destinations: Destination[] }) {
  const [filter, setFilter] = useState("All");

  const categories = useMemo(() => {
    const set = new Set<string>();
    destinations.forEach((d) => d.category.forEach((c) => set.add(c)));
    return ["All", ...Array.from(set)];
  }, [destinations]);

  const filtered =
    filter === "All" ? destinations : destinations.filter((d) => d.category.includes(filter));

  return (
    <>
      <div className="flex flex-wrap justify-center gap-3 mb-12">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium transition-colors border",
              filter === c
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((d, i) => (
          <TiltCard key={d.slug} className="rounded-2xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
            className="group relative rounded-2xl overflow-hidden aspect-[4/5] border border-white/10"
          >
            <Image
              src={resolveImageUrl(d.heroImage, "w=800&q=80")}
              alt={d.name}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent" />

            <div className="absolute top-4 left-4 flex items-center gap-1 glass rounded-full px-3 py-1 text-xs">
              <Star className="w-3 h-3 text-gold-400 fill-gold-400" /> {d.rating}
            </div>
            <div className="absolute top-4 right-4 glass rounded-full px-3 py-1 text-xs text-gold-300">
              From ₹{(d.priceFrom / 100).toLocaleString("en-IN")}
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-white">{d.name}</h3>
                <p className="text-white/60 text-sm">{d.tagline}</p>
              </div>
              <Link
                href={`/destinations/${d.slug}`}
                className="flex items-center gap-1 text-gold-400 text-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all"
              >
                Explore <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
          </TiltCard>
        ))}

        {filtered.length === 0 && (
          <p className="col-span-full text-center text-white/50 py-16">
            No destinations in this category yet.
          </p>
        )}
      </div>
    </>
  );
}
