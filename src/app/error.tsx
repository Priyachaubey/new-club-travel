"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Logged client-side so a real error tracker (Sentry, etc.) can be wired in later
    // without touching this component again.
    console.error("[error-boundary]", error);
  }, [error]);

  return (
    <main className="min-h-screen bg-navy-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-red-500/15 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-8 h-8 text-red-400" />
        </div>
        <p className="text-gold-500 uppercase tracking-[0.3em] text-xs mb-3">Something Went Wrong</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-4">
          We Hit a Bump in the Road
        </h1>
        <p className="text-white/60 mb-8">
          Our concierge team has been notified. Please try again, or head back home.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={reset}
            className="px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full border border-white/15 text-white hover:border-gold-500/50 text-sm transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </main>
  );
}
