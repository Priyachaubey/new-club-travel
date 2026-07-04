import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Testimonials | Club Radiant International",
};

export default function TestimonialsPage() {
  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto text-center">
        <span className="text-gold-500 uppercase tracking-[0.3em] text-xs">Club Radiant</span>
        <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 mb-6">Testimonials</h1>
        <p className="text-white/60 max-w-xl mx-auto">
          This section is part of the recovery in progress — content and full section design for
          "Testimonials" will be rebuilt next, matching the original page structure and layered with the
          same cinematic treatment as the homepage.
        </p>
      </div>
    </main>
  );
}
