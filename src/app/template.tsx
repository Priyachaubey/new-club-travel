"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Next.js re-mounts `template.tsx` on every navigation (unlike layout.tsx, which persists),
 * so wrapping children here gives every route a consistent animated entrance without
 * touching each individual page.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
