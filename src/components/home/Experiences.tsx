"use client";

import { motion } from "framer-motion";
import {
  Heart,
  Ship,
  Users,
  Mountain,
  Briefcase,
  Home,
  Compass,
  TrainFront,
} from "lucide-react";

const EXPERIENCES = [
  { name: "Luxury Honeymoon", desc: "Romantic escapes to paradise", icon: Heart },
  { name: "Luxury Cruises", desc: "Sail the world in style", icon: Ship },
  { name: "Family Holidays", desc: "Memories for all ages", icon: Users },
  { name: "Adventure Tours", desc: "Thrills in exotic lands", icon: Mountain },
  { name: "Corporate Travel", desc: "Business meets luxury", icon: Briefcase },
  { name: "Luxury Villas", desc: "Private paradise retreats", icon: Home },
  { name: "Private Tours", desc: "Bespoke guided journeys", icon: Compass },
  { name: "Luxury Trains", desc: "Golden age of rail travel", icon: TrainFront },
];

export default function Experiences() {
  return (
    <section className="relative py-28 bg-navy-900/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Curated Experiences</span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-3 mb-4">
            Journeys Beyond Ordinary
          </h2>
          <p className="text-white/60">
            From romantic honeymoons to adrenaline-fueled adventures, every experience is
            tailored to perfection.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {EXPERIENCES.map((exp, i) => (
            <motion.div
              key={exp.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 4) * 0.08 }}
              whileHover={{ y: -6 }}
              className="glass rounded-2xl p-6 flex flex-col gap-4 hover:border-gold-500/40 transition-colors"
            >
              <div className="w-11 h-11 rounded-xl bg-gold-500/15 flex items-center justify-center">
                <exp.icon className="w-5 h-5 text-gold-400" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-white text-sm sm:text-base">
                  {exp.name}
                </h3>
                <p className="text-white/50 text-xs sm:text-sm mt-1">{exp.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
