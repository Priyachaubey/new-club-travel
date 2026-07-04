"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

type Faq = { category: string; question: string; answer: string };

export default function FaqAccordion({ categories, faqs }: { categories: string[]; faqs: Faq[] }) {
  const [activeCategory, setActiveCategory] = useState(categories[0] ?? "");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const filtered = faqs.filter((f) => f.category === activeCategory);

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => {
              setActiveCategory(c);
              setOpenQuestion(null);
            }}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-medium border transition-colors",
              activeCategory === c
                ? "bg-gold-500 text-navy-950 border-gold-500"
                : "text-white/60 border-white/15 hover:border-gold-500/50"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((f) => (
          <div key={f.question} className="glass rounded-xl overflow-hidden">
            <button
              onClick={() => setOpenQuestion(openQuestion === f.question ? null : f.question)}
              className="w-full flex items-center justify-between px-5 py-4 text-left"
            >
              <span className="text-white text-sm font-medium pr-4">{f.question}</span>
              <ChevronDown
                className={cn(
                  "w-4 h-4 text-gold-400 transition-transform shrink-0",
                  openQuestion === f.question && "rotate-180"
                )}
              />
            </button>
            <AnimatePresence>
              {openQuestion === f.question && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-4 text-white/50 text-sm leading-relaxed">{f.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
}
