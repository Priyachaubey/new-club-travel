import type { Metadata } from "next";
import { Phone, Mail, MapPin } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact | Club Radiant International" };

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Contact</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            We&apos;d Love to Hear From You
          </h1>
          <p className="text-white/60">
            Our concierge team responds within 24 hours — usually much sooner.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-5">
            <a href={BRAND.phoneHref} className="glass rounded-2xl p-6 flex items-center gap-4 hover:border-gold-500/40 transition-colors">
              <Phone className="w-5 h-5 text-gold-400 shrink-0" />
              <div>
                <p className="text-white text-sm font-medium">{BRAND.phone}</p>
                <p className="text-white/40 text-xs">24/7 Concierge Line</p>
              </div>
            </a>
            <a href={`mailto:${BRAND.email}`} className="glass rounded-2xl p-6 flex items-center gap-4 hover:border-gold-500/40 transition-colors">
              <Mail className="w-5 h-5 text-gold-400 shrink-0" />
              <div>
                <p className="text-white text-sm font-medium">{BRAND.email}</p>
                <p className="text-white/40 text-xs">General Inquiries</p>
              </div>
            </a>
            <div className="glass rounded-2xl p-6 flex items-start gap-4">
              <MapPin className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-white text-sm font-medium leading-relaxed">{BRAND.address.line1}</p>
                <p className="text-white text-sm font-medium leading-relaxed">{BRAND.address.line2}</p>
                <p className="text-white text-sm font-medium leading-relaxed mb-1">{BRAND.address.line3}</p>
                <p className="text-white/40 text-xs">By appointment</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <ContactForm />
          </div>
        </div>
      </div>
    </main>
  );
}
