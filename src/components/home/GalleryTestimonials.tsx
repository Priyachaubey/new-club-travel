"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Quote } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Beaches", "Cities", "Culture", "Mountains", "Resorts"];

const GALLERY = [
  { name: "Tropical Beach", cat: "Beaches", img: "photo-1507525428034-b723cf961d3e" },
  { name: "Maldives Drone", cat: "Beaches", img: "photo-1512453979798-5ea266f8880c" },
  { name: "Dubai Skyline", cat: "Cities", img: "photo-1493976040374-85c8e12f0c0e" },
  { name: "Japan Temple", cat: "Culture", img: "photo-1506929562872-bb421503ef21" },
  { name: "Swiss Alps", cat: "Mountains", img: "photo-1499856871958-5b9627545d1a" },
  { name: "Luxury Villa", cat: "Resorts", img: "photo-1476514525535-07fb3b4ae5f1" },
  { name: "Bali Temple", cat: "Culture", img: "photo-1469521669194-babb45599def" },
  { name: "Golden Sunset", cat: "Beaches", img: "photo-1464822759023-fed622ff2c3b" },
];

export default function GalleryTestimonials() {
  const [filter, setFilter] = useState("All");
  const filtered = filter === "All" ? GALLERY : GALLERY.filter((g) => g.cat === filter);

  return (
    <>
      <section className="relative py-28 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center max-w-2xl mx-auto mb-10"
          >
            <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Gallery</span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold mt-3 mb-4">
              Moments of Radiance
            </h2>
            <p className="text-white/60">
              Explore our collection of stunning images and cinematic videos from around the world.
            </p>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-full text-xs font-medium transition-colors border",
                  filter === f
                    ? "bg-gold-500 text-navy-950 border-gold-500"
                    : "text-white/60 border-white/15 hover:border-gold-500/50"
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {filtered.map((g) => (
                <motion.div
                  key={g.name}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.4 }}
                  className="relative rounded-xl overflow-hidden aspect-square group"
                >
                  <Image
                    src={`https://images.unsplash.com/${g.img}?w=600&q=80`}
                    alt={g.name}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/40 transition-colors flex items-end p-3">
                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                      {g.name}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        </div>
      </section>

      <section className="relative py-28 px-4 sm:px-6 lg:px-8 bg-navy-900/40">
        <div className="max-w-4xl mx-auto text-center">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Testimonials</span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-3 mb-12">
            Stories From Our Travelers
          </h2>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="glass rounded-3xl p-10 sm:p-14 relative"
          >
            <Quote className="w-10 h-10 text-gold-500/40 mx-auto mb-6" />
            <p className="text-lg sm:text-xl text-white/85 leading-relaxed mb-8">
              Club Radiant transformed our anniversary trip into something truly magical. The
              attention to detail at every step was extraordinary &mdash; from the private villa in
              Santorini to the helicopter tour, everything was flawless.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Image
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80"
                alt="Victoria Ashford"
                width={48}
                height={48}
                className="rounded-full object-cover"
              />
              <div className="text-left">
                <p className="text-white font-semibold text-sm">Victoria Ashford</p>
                <p className="text-white/50 text-xs">CEO, Ashford Capital &middot; Santorini, Greece</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
