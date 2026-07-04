import type { Metadata } from "next";
import GiftCardForm from "@/components/gift-cards/GiftCardForm";
import { Gift } from "lucide-react";

export const metadata: Metadata = { title: "Gift Cards | Club Radiant International" };

export default function GiftCardsPage() {
  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto text-center">
        <div className="w-14 h-14 rounded-2xl bg-gold-500/15 flex items-center justify-center mx-auto mb-6">
          <Gift className="w-7 h-7 text-gold-400" />
        </div>
        <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Gift Cards</span>
        <h1 className="font-display text-4xl sm:text-5xl font-bold mt-3 mb-4">
          Give the Gift of Travel
        </h1>
        <p className="text-white/60 mb-10">
          Club Radiant gift cards can be redeemed toward any package at checkout. Valid for
          one year from purchase.
        </p>

        <GiftCardForm />
      </div>
    </main>
  );
}
