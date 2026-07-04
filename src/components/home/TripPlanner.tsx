"use client";

import { motion } from "framer-motion";
import { SlidersHorizontal, Search } from "lucide-react";

const DESTINATIONS = ["Bali", "Dubai", "Japan", "Maldives", "Switzerland", "Europe", "Singapore", "Thailand"];
const TRAVEL_TYPES = [
  "Luxury Honeymoon",
  "Family Holiday",
  "Adventure",
  "Corporate",
  "Cruise",
  "Private Tour",
];

export default function TripPlanner() {
  return (
    <section className="relative z-30 -mt-20 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-6xl mx-auto glass rounded-3xl p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">Plan Your Journey</h2>
            <p className="text-white/50 text-sm">Find your perfect luxury escape</p>
          </div>
          <button className="hidden sm:flex items-center gap-2 text-xs text-gold-400 hover:text-gold-300">
            <SlidersHorizontal className="w-4 h-4" /> Advanced Filters
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/50 uppercase tracking-wider">Select Destination</span>
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500">
              {DESTINATIONS.map((d) => (
                <option key={d} value={d} className="bg-navy-900">
                  {d}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/50 uppercase tracking-wider">Travel Type</span>
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500">
              {TRAVEL_TYPES.map((t) => (
                <option key={t} value={t} className="bg-navy-900">
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs text-white/50 uppercase tracking-wider">Travelers</span>
            <select className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500">
              {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n} className="bg-navy-900">
                  {n} {n === 1 ? "Traveler" : "Travelers"}
                </option>
              ))}
            </select>
          </label>

          <button className="flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl px-4 py-3 text-sm transition-colors self-end">
            <Search className="w-4 h-4" /> Search Packages
          </button>
        </div>
      </motion.div>
    </section>
  );
}
