"use client";

import { motion } from "framer-motion";
import { Star, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const DESTINATIONS = [
  { name: "Maldives", tag: "Paradise on Earth", price: "₹4,500", rating: 4.9, img: "photo-1512453979798-5ea266f8880c" },
  { name: "Dubai", tag: "City of Gold", price: "₹3,200", rating: 4.8, img: "photo-1512453979798-5ea266f8880c" },
  { name: "Switzerland", tag: "Alpine Luxury", price: "₹5,800", rating: 4.9, img: "photo-1499856871958-5b9627545d1a" },
  { name: "Japan", tag: "Ancient Meets Modern", price: "₹4,200", rating: 4.8, img: "photo-1506929562872-bb421503ef21" },
  { name: "Bali", tag: "Island of Gods", price: "₹2,800", rating: 4.7, img: "photo-1507525428034-b723cf961d3e" },
  { name: "Europe", tag: "Timeless Elegance", price: "₹6,500", rating: 4.9, img: "photo-1493976040374-85c8e12f0c0e" },
];

export default function Destinations() {
  return (
    <section className="relative py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Curated Destinations</span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-3 mb-4">
            Extraordinary Places Await
          </h2>
          <p className="text-white/60">
            Discover handpicked destinations where luxury meets authenticity. Every journey is
            crafted to create unforgettable memories.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {DESTINATIONS.map((d, i) => (
            <motion.div
              key={d.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.1 }}
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] border border-white/10"
            >
              <Image
                src={`https://images.unsplash.com/${d.img}?w=800&q=80`}
                alt={d.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent" />

              <div className="absolute top-4 left-4 flex items-center gap-1 glass rounded-full px-3 py-1 text-xs">
                <Star className="w-3 h-3 text-gold-400 fill-gold-400" /> {d.rating}
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{d.name}</h3>
                  <p className="text-white/60 text-sm">{d.tag}</p>
                </div>
                <Link
                  href={`/destinations/${d.name.toLowerCase()}`}
                  className="flex items-center gap-1 text-gold-400 text-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all"
                >
                  Explore <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            href="/destinations"
            className="inline-block px-8 py-3.5 rounded-full border border-white/20 text-white hover:border-gold-500 hover:text-gold-400 transition-all text-sm font-semibold"
          >
            View All Destinations
          </Link>
        </div>
      </div>
    </section>
  );
}
