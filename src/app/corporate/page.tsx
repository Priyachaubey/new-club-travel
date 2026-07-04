import type { Metadata } from "next";
import { Briefcase, Users, Calendar, Building2 } from "lucide-react";
import CorporateLeadForm from "@/components/corporate/CorporateLeadForm";

export const metadata: Metadata = { title: "Corporate Travel | Club Radiant International" };

const SERVICES = [
  { icon: Briefcase, title: "Business Travel", desc: "Streamlined booking and 24/7 support for executive and team travel." },
  { icon: Users, title: "MICE", desc: "Meetings, incentives, conferences, and exhibitions — fully managed end to end." },
  { icon: Calendar, title: "Conferences & Events", desc: "Venue sourcing, delegate logistics, and on-site coordination." },
  { icon: Building2, title: "Corporate Retreats", desc: "Team offsites and incentive trips designed around your culture and goals." },
];

export default function CorporatePage() {
  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">
            Corporate Travel
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Business Travel, Elevated
          </h1>
          <p className="text-white/60">
            From single business trips to full-scale conferences, our corporate desk handles
            every detail so your team doesn&apos;t have to.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {SERVICES.map((s) => (
            <div key={s.title} className="glass rounded-2xl p-6">
              <div className="w-11 h-11 rounded-xl bg-gold-500/15 flex items-center justify-center mb-4">
                <s.icon className="w-5 h-5 text-gold-400" />
              </div>
              <h3 className="font-display font-semibold text-white mb-1.5">{s.title}</h3>
              <p className="text-white/50 text-sm">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-white mb-2 text-center">
            Request a Quote
          </h2>
          <p className="text-white/50 text-sm text-center mb-8">
            Tell us about your trip and our corporate desk will respond within one business day.
          </p>
          <CorporateLeadForm />
        </div>
      </div>
    </main>
  );
}
