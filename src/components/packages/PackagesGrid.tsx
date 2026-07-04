"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Star, Clock, ArrowUpRight } from "lucide-react";
import { cn, resolveImageUrl } from "@/lib/utils";
import TiltCard from "@/components/ui/TiltCard";

type Pkg = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  priceFrom: number;
  discountPrice: number | null;
  durationDays: number;
  image: string;
  destinationName: string;
  avgRating: number | null;
  reviewCount: number;
};

const CATEGORY_LABEL: Record<string, string> = {
  LUXURY: "Luxury",
  CORPORATE: "Corporate",
  HONEYMOON: "Honeymoon",
  FAMILY: "Family",
  ADVENTURE: "Adventure",
  CRUISE: "Cruise",
  EDUCATIONAL: "Educational",
  WEEKEND: "Weekend",
  DESTINATION_WEDDING: "Destination Wedding",
  MEDICAL_TOURISM: "Medical Tourism",
  RELIGIOUS: "Religious",
};

export default function PackagesGrid({ packages }: { packages: Pkg[] }) {
  const [filter, setFilter] = useState("All");

  const categories = useMemo(() => {
    const set = new Set(packages.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [packages]);

  const filtered = filter === "All" ? packages : packages.filter((p) => p.category === filter);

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
            {c === "All" ? "All" : CATEGORY_LABEL[c] ?? c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: (i % 3) * 0.08 }}
          >
            <TiltCard>
            <Link
              href={`/packages/${p.slug}`}
              className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/10 glass"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src={resolveImageUrl(p.image, "w=800&q=80")}
                  alt={p.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent" />
                <span className="absolute top-4 left-4 glass rounded-full px-3 py-1 text-xs text-gold-300">
                  {CATEGORY_LABEL[p.category] ?? p.category}
                </span>
                {p.discountPrice && (
                  <span className="absolute top-4 right-4 rounded-full px-3 py-1 text-xs bg-red-500/80 text-white">
                    Sale
                  </span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <p className="text-white/40 text-xs mb-1">{p.destinationName}</p>
                <h3 className="font-display font-semibold text-white text-lg mb-1.5">
                  {p.title}
                </h3>
                <p className="text-white/50 text-sm mb-4 line-clamp-2">{p.summary}</p>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-white/50">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {p.durationDays}D
                    </span>
                    {p.avgRating && (
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-gold-400 fill-gold-400" />
                        {p.avgRating.toFixed(1)} ({p.reviewCount})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-gold-400 font-semibold text-sm">
                    {p.discountPrice ? (
                      <>
                        <span className="text-white/30 line-through text-xs mr-1">
                          ₹{(p.priceFrom / 100).toLocaleString("en-IN")}
                        </span>
                        ₹{(p.discountPrice / 100).toLocaleString("en-IN")}
                      </>
                    ) : (
                      <>₹{(p.priceFrom / 100).toLocaleString("en-IN")}</>
                    )}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            </Link>
            </TiltCard>
          </motion.div>
        ))}

        {filtered.length === 0 && (
          <p className="col-span-full text-center text-white/50 py-16">
            No packages in this category yet.
          </p>
        )}
      </div>
    </>
  );
}
