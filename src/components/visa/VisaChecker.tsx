"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Clock, DollarSign, FileText, ChevronDown } from "lucide-react";

type Rule = {
  country: string;
  visaType: string;
  processingDays: number;
  feeAmount: number;
  eligibilityNotes: string;
  requiredDocuments: string[];
};

export default function VisaChecker({ rules }: { rules: Rule[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const filtered = rules.filter((r) =>
    r.country.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <div className="glass rounded-2xl p-6 mb-10">
        <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
          <Search className="w-4 h-4 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a destination country..."
            className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
        </label>
      </div>

      <div className="space-y-4">
        {filtered.map((r) => (
          <div key={r.country} className="glass rounded-2xl overflow-hidden">
            <button
              onClick={() => setOpen(open === r.country ? null : r.country)}
              className="w-full flex items-center justify-between px-6 py-5 text-left"
            >
              <div>
                <p className="text-white font-display font-semibold">{r.country}</p>
                <p className="text-white/50 text-sm">{r.visaType}</p>
              </div>
              <div className="flex items-center gap-6">
                <span className="hidden sm:flex items-center gap-1.5 text-white/50 text-xs">
                  <Clock className="w-3.5 h-3.5" /> {r.processingDays === 0 ? "On arrival" : `${r.processingDays} days`}
                </span>
                <span className="hidden sm:flex items-center gap-1.5 text-gold-400 text-xs">
                  <DollarSign className="w-3.5 h-3.5" />
                  {r.feeAmount === 0 ? "Free" : `₹${(r.feeAmount / 100).toFixed(0)}`}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-white/40 transition-transform ${open === r.country ? "rotate-180" : ""}`}
                />
              </div>
            </button>

            <AnimatePresence>
              {open === r.country && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 border-t border-white/5 pt-5">
                    <p className="text-white/60 text-sm mb-4">{r.eligibilityNotes}</p>
                    <p className="text-white text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-gold-400" /> Required Documents
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-5">
                      {r.requiredDocuments.map((d) => (
                        <li key={d} className="text-white/50 text-sm flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-gold-500" /> {d}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href="/dashboard/visa-documents"
                      className="inline-block px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
                    >
                      Start Application
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}

        {filtered.length === 0 && (
          <p className="text-center text-white/50 py-12">No matching destination found.</p>
        )}
      </div>
    </div>
  );
}
