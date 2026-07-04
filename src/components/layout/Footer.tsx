import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, ShieldCheck, BadgeCheck } from "lucide-react";
import NewsletterForm from "./NewsletterForm";
import { BRAND } from "@/lib/brand";

const COLUMNS = [
  {
    title: "Destinations",
    links: ["Bali", "Dubai", "Japan", "Maldives", "Switzerland", "Europe", "Singapore", "Thailand"],
    base: "/destinations",
  },
  {
    title: "Experiences",
    links: [
      "Luxury Honeymoon",
      "Luxury Cruises",
      "Family Holidays",
      "Adventure Tours",
      "Corporate Travel",
      "Destination Weddings",
    ],
    base: "/experiences",
  },
  {
    title: "Services",
    links: [
      "Visa Assistance",
      "Flight Booking",
      "Hotel Reservations",
      "Travel Insurance",
      "Forex Services",
      "Airport Transfers",
    ],
    base: "/services",
  },
  {
    title: "Company",
    links: ["About Us", "Blog", "Gallery", "Testimonials", "FAQs", "Contact"],
    base: "/",
  },
];

export default function Footer() {
  return (
    <footer className="relative bg-navy-950 border-t border-white/5 pt-20 pb-8 overflow-hidden">
      {/* CTA */}
      <div className="max-w-5xl mx-auto px-6 text-center mb-20">
        <h3 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
          Begin Your <span className="text-gradient-gold">Luxury Journey</span>
        </h3>
        <p className="text-white/60 mb-8 max-w-xl mx-auto">
          Subscribe to receive exclusive offers, travel inspiration, and members-only experiences.
        </p>
        <NewsletterForm />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-6 gap-10">
        <div className="col-span-2">
          <div className="relative h-11 w-[160px] mb-4">
            <Image src="/brand/logo-wordmark.png" alt={BRAND.fullName} fill className="object-contain object-left" />
          </div>
          <p className="text-white/50 text-sm mb-4 max-w-xs">
            Luxury travel experiences crafted beyond expectations. Your journey to the world&apos;s
            most extraordinary destinations begins here.
          </p>
          <div className="space-y-2 text-sm text-white/60">
            <a href={BRAND.phoneHref} className="flex items-center gap-2 hover:text-gold-400 transition-colors">
              <Phone className="w-4 h-4 text-gold-500 shrink-0" /> {BRAND.phone}
            </a>
            <a href={`mailto:${BRAND.email}`} className="flex items-center gap-2 hover:text-gold-400 transition-colors">
              <Mail className="w-4 h-4 text-gold-500 shrink-0" /> {BRAND.email}
            </a>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" /> {BRAND.address.full}
            </p>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="font-display font-semibold text-white mb-4 text-sm tracking-wide">
              {col.title}
            </h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <Link
                    href={col.base}
                    className="text-white/50 hover:text-gold-400 text-sm transition-colors"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
        <p>&copy; 2026 Club Radiant International. All rights reserved.</p>
        <div className="flex items-center gap-3">
          <Link href="/privacy" className="hover:text-white/70">Privacy Policy</Link>
          <span>/</span>
          <Link href="/terms" className="hover:text-white/70">Terms of Service</Link>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-gold-500" /> SSL Secured
          </span>
          <span className="flex items-center gap-1.5">
            <BadgeCheck className="w-4 h-4 text-gold-500" /> IATA Member
          </span>
        </div>
      </div>
    </footer>
  );
}
