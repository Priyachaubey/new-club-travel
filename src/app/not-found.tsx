import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-navy-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-gold-500/15 flex items-center justify-center mx-auto mb-6">
          <Compass className="w-8 h-8 text-gold-400" />
        </div>
        <p className="text-gold-500 uppercase tracking-[0.3em] text-xs mb-3">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
          This Destination Doesn&apos;t Exist Yet
        </h1>
        <p className="text-white/60 mb-8">
          The page you&apos;re looking for may have moved, or the journey hasn&apos;t been
          mapped yet. Let&apos;s get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
          >
            Return Home
          </Link>
          <Link
            href="/packages"
            className="px-6 py-3 rounded-full border border-white/15 text-white hover:border-gold-500/50 text-sm transition-colors"
          >
            Browse Packages
          </Link>
        </div>
      </div>
    </main>
  );
}
