"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { cn, resolveImageUrl } from "@/lib/utils";

type Item = {
  id: string;
  type: "PHOTO" | "VIDEO" | "REEL";
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  category: string;
  width: number;
  height: number;
};

export default function GalleryMasonry({
  initialItems,
  initialCursor,
  categories,
}: {
  initialItems: Item[];
  initialCursor: string | null;
  categories: string[];
}) {
  const [items, setItems] = useState(initialItems);
  const [cursor, setCursor] = useState(initialCursor);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !cursor) return;
    setLoading(true);
    const params = new URLSearchParams({ cursor });
    if (category !== "All") params.set("category", category);
    const res = await fetch(`/api/gallery?${params}`);
    const json = await res.json();
    setItems((prev) => [...prev, ...json.items]);
    setCursor(json.nextCursor);
    setLoading(false);
  }, [cursor, loading, category]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const handleFilter = async (c: string) => {
    setCategory(c);
    setLoading(true);
    const params = new URLSearchParams();
    if (c !== "All") params.set("category", c);
    const res = await fetch(`/api/gallery?${params}`);
    const json = await res.json();
    setItems(json.items);
    setCursor(json.nextCursor);
    setLoading(false);
  };

  return (
    <>
      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {["All", ...categories].map((c) => (
          <button
            key={c}
            onClick={() => handleFilter(c)}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium border transition-colors",
              category === c
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 space-y-4">
        {items.map((item, i) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            onClick={() => setLightboxIndex(i)}
            className="relative w-full rounded-xl overflow-hidden break-inside-avoid block mb-4 group"
            style={{ aspectRatio: `${item.width} / ${item.height}` }}
          >
            <Image
              src={resolveImageUrl(item.thumbnailUrl ?? item.url, "w=600&q=80")}
              alt={item.caption ?? "Gallery image"}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            {item.type !== "PHOTO" && (
              <div className="absolute inset-0 flex items-center justify-center bg-navy-950/30">
                <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                  <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                </div>
              </div>
            )}
            {item.caption && (
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-navy-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-white text-xs">{item.caption}</p>
              </div>
            )}
          </motion.button>
        ))}
      </div>

      <div ref={sentinelRef} className="h-10 flex items-center justify-center mt-6">
        {loading && <Loader2 className="w-5 h-5 text-gold-400 animate-spin" />}
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-navy-950/95 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <button
              onClick={() => setLightboxIndex(null)}
              className="absolute top-6 right-6 text-white/60 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <button
              onClick={() => setLightboxIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
              className="absolute left-4 sm:left-8 text-white/60 hover:text-white"
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
            <button
              onClick={() =>
                setLightboxIndex((i) => (i !== null && i < items.length - 1 ? i + 1 : i))
              }
              className="absolute right-4 sm:right-8 text-white/60 hover:text-white"
            >
              <ChevronRight className="w-8 h-8" />
            </button>

            <div className="max-w-4xl max-h-[85vh] w-full">
              {items[lightboxIndex].type === "PHOTO" ? (
                <div className="relative w-full aspect-[4/3]">
                  <Image
                    src={resolveImageUrl(items[lightboxIndex].url, "w=1600&q=90")}
                    alt={items[lightboxIndex].caption ?? "Gallery image"}
                    fill
                    className="object-contain"
                  />
                </div>
              ) : (
                <video
                  src={items[lightboxIndex].url}
                  controls
                  autoPlay
                  className="w-full max-h-[80vh] mx-auto rounded-xl"
                />
              )}
              {items[lightboxIndex].caption && (
                <p className="text-white/70 text-sm text-center mt-4">
                  {items[lightboxIndex].caption}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
