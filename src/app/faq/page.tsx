import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import FaqAccordion from "@/components/faq/FaqAccordion";

export const metadata: Metadata = { title: "FAQ | Club Radiant International" };
export const revalidate = 300;

export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({ orderBy: [{ category: "asc" }, { sortOrder: "asc" }] });

  const categories = Array.from(new Set(faqs.map((f) => f.category)));

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">FAQ</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-4">
            Frequently Asked Questions
          </h1>
          <p className="text-white/60">
            Can&apos;t find what you&apos;re looking for?{" "}
            <a href="/contact" className="text-gold-400 hover:text-gold-300">
              Contact our concierge team
            </a>
            .
          </p>
        </div>

        <FaqAccordion
          categories={categories}
          faqs={faqs.map((f) => ({ category: f.category, question: f.question, answer: f.answer }))}
        />
      </div>
    </main>
  );
}
