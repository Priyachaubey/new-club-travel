import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import VisaChecker from "@/components/visa/VisaChecker";

export const metadata: Metadata = { title: "Visa Services | Club Radiant International" };
export const revalidate = 300;

export default async function VisaPage() {
  const rules = await prisma.visaCountryRule.findMany({
    where: { active: true },
    orderBy: { country: "asc" },
  });

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Visa Services</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Visa Requirements &amp; Assistance
          </h1>
          <p className="text-white/60">
            Check requirements for your destination and let our concierge handle the paperwork.
          </p>
        </div>

        <VisaChecker
          rules={rules.map((r) => ({
            country: r.country,
            visaType: r.visaType,
            processingDays: r.processingDays,
            feeAmount: r.feeAmount,
            eligibilityNotes: r.eligibilityNotes,
            requiredDocuments: r.requiredDocuments,
          }))}
        />
      </div>
    </main>
  );
}
