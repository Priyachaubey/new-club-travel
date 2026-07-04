"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";
import { Gem, ShieldCheck, Globe2, Headset, Tag, UserCheck } from "lucide-react";

const FEATURES = [
  { title: "Bespoke Luxury", desc: "Every journey is uniquely crafted to your preferences, ensuring an experience that exceeds expectations.", icon: Gem },
  { title: "Trusted & Secure", desc: "IATA accredited with 15+ years of excellence. Your investment and safety are our highest priority.", icon: ShieldCheck },
  { title: "Global Network", desc: "Partnerships with 500+ luxury hotels, private jet companies, and exclusive venues worldwide.", icon: Globe2 },
  { title: "24/7 Concierge", desc: "Round-the-clock dedicated concierge service. From booking to boarding, we handle every detail.", icon: Headset },
  { title: "Best Price Promise", desc: "Exclusive negotiated rates with luxury partners. Guaranteed best value for premium experiences.", icon: Tag },
  { title: "Personal Touch", desc: "A dedicated travel advisor for every client. We know your preferences before you do.", icon: UserCheck },
];

const STATS = [
  { label: "Happy Travelers", value: 24000, suffix: "+" },
  { label: "Destinations", value: 120, suffix: "+" },
  { label: "Years of Excellence", value: 15, suffix: "+" },
  { label: "Client Satisfaction", value: 98, suffix: "%" },
];

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, value, {
      duration: 2,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.floor(v)),
    });
    return () => controls.stop();
  }, [inView, value]);

  return (
    <span ref={ref} className="font-display text-4xl sm:text-5xl font-bold text-gradient-gold">
      {display.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function WhyUsStats() {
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
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Why Club Radiant</span>
          <h2 className="font-display text-3xl sm:text-5xl font-bold mt-3 mb-4">
            The Radiant Difference
          </h2>
          <p className="text-white/60">
            We don&apos;t just plan trips. We craft transformative experiences that become the
            stories you tell for a lifetime.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-24">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: (i % 3) * 0.1 }}
              className="glass rounded-2xl p-7 hover:border-gold-500/40 transition-colors"
            >
              <div className="w-12 h-12 rounded-xl bg-gold-500/15 flex items-center justify-center mb-5">
                <f.icon className="w-6 h-6 text-gold-400" />
              </div>
              <h3 className="font-display font-semibold text-white text-lg mb-2">{f.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/10 pt-16">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <Counter value={s.value} suffix={s.suffix} />
              <p className="text-white/50 text-sm mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
