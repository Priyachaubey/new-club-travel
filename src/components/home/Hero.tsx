"use client";

import { useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ChevronDown } from "lucide-react";
import { resolveImageUrl } from "@/lib/utils";
import AnimatedFlightPath from "./AnimatedFlightPath";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

type HeroProps = {
  videoUrl?: string | null;
  posterImage?: string | null;
  headline?: string | null;
  subheadline?: string | null;
};

export default function Hero({ videoUrl, posterImage, headline, subheadline }: HeroProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  const finalVideoUrl = videoUrl || "https://videos.pexels.com/video-files/4010941/4010941-uhd_2560_1440_25fps.mp4";
  const finalPoster = resolveImageUrl(posterImage || "photo-1507525428034-b723cf961d3e", "w=1920&q=80");
  const [headlineLine1, headlineLine2] = (headline || "Explore Beyond|Boundaries.").split("|");
  const finalSubheadline = subheadline || "Luxury Travel Crafted Beyond Expectations";

  useEffect(() => {
    if (!headingRef.current) return;
    const chars = headingRef.current.querySelectorAll(".char");
    gsap.fromTo(
      chars,
      { yPercent: 120, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.02,
        ease: "power4.out",
        delay: 0.3,
      }
    );
  }, []);

  const renderSplit = (text: string) =>
    text.split("").map((c, i) => (
      <span key={i} className="inline-block overflow-hidden">
        <span className="char inline-block">{c === " " ? "\u00A0" : c}</span>
      </span>
    ));

  return (
    <section className="relative h-screen min-h-[720px] w-full overflow-hidden flex items-center justify-center">
      {/* Video background — swap via the admin Homepage/Hero settings, falls back to default */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        poster={finalPoster}
      >
        <source src={finalVideoUrl} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-950/60 to-navy-950" />
      <div className="absolute inset-0 bg-navy-950/30" />

      <HeroScene />
      <AnimatedFlightPath className="opacity-60 mix-blend-screen" />

      <div className="relative z-20 max-w-5xl mx-auto px-6 text-center flex flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7 }}
          className="uppercase tracking-[0.35em] text-xs sm:text-sm text-gold-400 mb-6"
        >
          Luxury Travel Redefined
        </motion.span>

        <h1
          ref={headingRef}
          className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold leading-[0.95] mb-6"
        >
          <span className="block">{renderSplit(headlineLine1)}</span>
          <span className="block text-gradient-gold">{renderSplit(headlineLine2 ?? "")}</span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.7 }}
          className="text-white/70 text-base sm:text-lg max-w-xl mb-10"
        >
          {finalSubheadline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.7 }}
          className="flex flex-col sm:flex-row items-center gap-4"
        >
          <a
            href="/booking"
            className="px-8 py-4 rounded-full bg-gold-500 text-navy-950 font-semibold text-sm tracking-wide hover:bg-gold-400 hover:-translate-y-0.5 transition-all shadow-[0_0_30px_rgba(201,168,76,0.3)]"
          >
            Plan My Journey
          </a>
          <a
            href="/destinations"
            className="px-8 py-4 rounded-full glass text-white font-semibold text-sm tracking-wide hover:bg-white/10 hover:-translate-y-0.5 transition-all"
          >
            Explore Destinations
          </a>
          <a
            href="/contact"
            className="px-8 py-4 rounded-full border border-white/20 text-white/90 font-semibold text-sm tracking-wide hover:border-gold-500 hover:text-gold-400 transition-all"
          >
            Book Consultation
          </a>
        </motion.div>
      </div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-white/50 text-xs tracking-widest uppercase"
      >
        Scroll
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </section>
  );
}
