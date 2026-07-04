"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Calculator,
  Compass,
  Milestone,
  Search,
  MapPin,
  FileCheck,
  PlaneTakeoff,
  Luggage,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Destination = {
  slug: string;
  name: string;
  tagline: string;
  heroImage: string;
  category: string[];
  priceFrom: number;
};

const TABS = [
  { key: "budget", label: "Budget Calculator", icon: Calculator },
  { key: "quiz", label: "Destination Quiz", icon: Compass },
  { key: "timeline", label: "Travel Timeline", icon: Milestone },
] as const;

const TRAVEL_STYLES = ["Relaxation", "Adventure", "Culture", "Romance"];
const PACE_OPTIONS = ["Slow & Restful", "Balanced", "Packed & Active"];

const STYLE_CATEGORY_MAP: Record<string, string[]> = {
  Relaxation: ["Beaches", "Resorts"],
  Adventure: ["Mountains", "Culture"],
  Culture: ["Culture", "Cities"],
  Romance: ["Beaches", "Resorts"],
};

const TIMELINE_STEPS = [
  { icon: Search, title: "Inspiration", detail: "Browse destinations and packages, or ask the AI concierge for ideas." },
  { icon: MapPin, title: "Book Your Package", detail: "Choose travelers, dates, and add-ons in the booking wizard." },
  { icon: FileCheck, title: "Visa & Documents", detail: "Check requirements on /visa and submit your application early." },
  { icon: Luggage, title: "Prepare", detail: "Download your itinerary, pack, and review your confirmation details." },
  { icon: PlaneTakeoff, title: "Depart", detail: "Our 24/7 concierge is available throughout your journey." },
];

export default function ConciergeTools({ destinations }: { destinations: Destination[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("budget");

  // Budget calculator state
  const [travelers, setTravelers] = useState(2);
  const [nights, setNights] = useState(7);
  const [tier, setTier] = useState<"Comfort" | "Luxury" | "Ultra-Luxury">("Luxury");

  const tierMultiplier = { Comfort: 0.7, Luxury: 1, "Ultra-Luxury": 1.6 }[tier];
  const perNightPerPerson = 2000000 * tierMultiplier; // baseline ₹20,000/night at Luxury tier
  const flightsEstimate = 5400000 * travelers; // ₹54,000/traveler baseline
  const stayEstimate = perNightPerPerson * nights * travelers;
  const extrasEstimate = (stayEstimate + flightsEstimate) * 0.12;
  const totalEstimate = flightsEstimate + stayEstimate + extrasEstimate;

  // Destination quiz state
  const [style, setStyle] = useState(TRAVEL_STYLES[0]);
  const [pace, setPace] = useState(PACE_OPTIONS[1]);
  const [showResults, setShowResults] = useState(false);

  const matches = destinations
    .map((d) => {
      const targetCategories = STYLE_CATEGORY_MAP[style] ?? [];
      const score = d.category.filter((c) => targetCategories.includes(c)).length;
      return { ...d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div>
      <div className="flex justify-center gap-2 mb-10">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-colors",
              tab === t.key
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "budget" && (
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white mb-6">Trip Budget Estimator</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                Travelers
              </label>
              <input
                type="number"
                min={1}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                Nights
              </label>
              <input
                type="number"
                min={1}
                value={nights}
                onChange={(e) => setNights(Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
              />
            </div>
            <div>
              <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
                Comfort Level
              </label>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as typeof tier)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
              >
                <option value="Comfort" className="bg-navy-900">Comfort</option>
                <option value="Luxury" className="bg-navy-900">Luxury</option>
                <option value="Ultra-Luxury" className="bg-navy-900">Ultra-Luxury</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 text-sm border-t border-white/10 pt-5">
            <div className="flex justify-between text-white/60">
              <span>Estimated flights</span>
              <span>₹{(flightsEstimate / 100).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Estimated accommodation</span>
              <span>₹{(stayEstimate / 100).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-white/60">
              <span>Dining, transfers & extras</span>
              <span>₹{(extrasEstimate / 100).toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-white font-semibold text-base pt-2 border-t border-white/10">
              <span>Estimated Total</span>
              <span className="text-gold-400">₹{(totalEstimate / 100).toLocaleString("en-IN")}</span>
            </div>
          </div>
          <p className="text-white/30 text-xs mt-4">
            This is a rough planning estimate, not a live quote — see /packages for exact pricing.
          </p>
        </div>
      )}

      {tab === "quiz" && (
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white mb-6">Find Your Destination</h2>
          {!showResults ? (
            <div className="space-y-6">
              <div>
                <p className="text-white text-sm font-medium mb-3">What kind of trip are you after?</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {TRAVEL_STYLES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setStyle(s)}
                      className={cn(
                        "px-4 py-3 rounded-xl text-sm border transition-colors",
                        style === s
                          ? "bg-gold-500 text-navy-950 border-gold-500"
                          : "text-white/60 border-white/15 hover:border-gold-500/50"
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white text-sm font-medium mb-3">Preferred pace?</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PACE_OPTIONS.map((p) => (
                    <button
                      key={p}
                      onClick={() => setPace(p)}
                      className={cn(
                        "px-4 py-3 rounded-xl text-sm border transition-colors",
                        pace === p
                          ? "bg-gold-500 text-navy-950 border-gold-500"
                          : "text-white/60 border-white/15 hover:border-gold-500/50"
                      )}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={() => setShowResults(true)}
                className="w-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition-colors"
              >
                Show My Matches
              </button>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {matches.map((m, i) => (
                  <motion.div
                    key={m.slug}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <Link href={`/destinations`} className="block glass rounded-2xl overflow-hidden group">
                      <div className="relative h-32">
                        <Image
                          src={`https://images.unsplash.com/${m.heroImage}?w=500&q=80`}
                          alt={m.name}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {i === 0 && (
                          <span className="absolute top-2 left-2 text-xs px-2 py-1 rounded-full bg-gold-500 text-navy-950 font-semibold">
                            Best Match
                          </span>
                        )}
                      </div>
                      <div className="p-4">
                        <p className="text-white text-sm font-medium">{m.name}</p>
                        <p className="text-white/40 text-xs">{m.tagline}</p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
              <button
                onClick={() => setShowResults(false)}
                className="text-white/50 text-sm hover:text-white"
              >
                &larr; Retake quiz
              </button>
            </div>
          )}
        </div>
      )}

      {tab === "timeline" && (
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-white mb-8">Your Journey, Step by Step</h2>
          <div className="space-y-6">
            {TIMELINE_STEPS.map((step, i) => (
              <div key={step.title} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-gold-500/15 flex items-center justify-center shrink-0">
                    <step.icon className="w-5 h-5 text-gold-400" />
                  </div>
                  {i < TIMELINE_STEPS.length - 1 && <div className="w-px flex-1 bg-white/10 my-2" />}
                </div>
                <div className="pb-6">
                  <p className="text-white font-medium">{step.title}</p>
                  <p className="text-white/50 text-sm">{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
