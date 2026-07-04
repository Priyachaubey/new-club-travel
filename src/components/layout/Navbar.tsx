"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { Menu, X, Phone, Mail, ShieldCheck, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/destinations" },
  { label: "Experiences", href: "/experiences" },
  { label: "Packages", href: "/packages" },
  { label: "Properties", href: "/properties" },
  { label: "AI Concierge", href: "/concierge" },
  { label: "Visa Services", href: "/visa" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 40);
    if (latest > previous && latest > 200) {
      setHidden(true);
    } else {
      setHidden(false);
    }
  });

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  return (
    <motion.header
      animate={{ y: hidden ? -140 : 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50"
    >
      {/* Top utility bar */}
      <div
        className={cn(
          "bg-navy-950/90 backdrop-blur-md border-b border-white/5 transition-all duration-500 overflow-hidden",
          scrolled ? "h-0 opacity-0" : "h-10 opacity-100"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-10 text-xs text-white/60">
          <div className="hidden sm:flex items-center gap-6">
            <a href={BRAND.phoneHref} className="flex items-center gap-1.5 hover:text-gold-400 transition-colors">
              <Phone className="w-3 h-3 text-gold-500" /> {BRAND.phone}
            </a>
            <a href={`mailto:${BRAND.email}`} className="flex items-center gap-1.5 hover:text-gold-400 transition-colors">
              <Mail className="w-3 h-3 text-gold-500" /> {BRAND.email}
            </a>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-gold-500" /> IATA Accredited
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-gold-500" /> 24/7 Global Support
            </span>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div
        className={cn(
          "transition-all duration-500",
          scrolled ? "bg-navy-950/90 backdrop-blur-md border-b border-white/5" : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
          <Link href="/" className="flex items-center group">
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ scale: 1.03 }}
              className="relative h-11 w-[150px] sm:h-12 sm:w-[170px]"
            >
              <Image
                src="/brand/logo-wordmark.png"
                alt={BRAND.fullName}
                fill
                priority
                className="object-contain object-left"
              />
            </motion.div>
          </Link>

          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="relative text-sm text-white/80 hover:text-white transition-colors group"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-gold-500 transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-sm text-white/80 hover:text-white transition-colors"
            >
              Member Login
            </Link>
            <Link
              href="/booking"
              className="relative overflow-hidden px-5 py-2.5 rounded-full bg-gold-500 text-navy-950 text-sm font-semibold hover:bg-gold-400 transition-colors"
            >
              Book Now
            </Link>
          </div>

          <button
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden text-white p-2"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden glass overflow-hidden"
          >
            <div className="flex flex-col px-6 py-6 gap-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-white/85 text-base py-1"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-4 pt-3 border-t border-white/10">
                <Link href="/auth/login" className="text-sm text-white/80">
                  Member Login
                </Link>
                <Link
                  href="/booking"
                  className="px-5 py-2.5 rounded-full bg-gold-500 text-navy-950 text-sm font-semibold"
                >
                  Book Now
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
