"use client";

import { useEffect } from "react";

/**
 * Catches errors in the root layout itself (rare — e.g. a font-loading failure), which
 * `error.tsx` cannot catch since it renders inside the layout. Must render its own
 * <html>/<body> since the root layout is what failed.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[global-error-boundary]", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ background: "#080c16", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" }}>
          <div style={{ textAlign: "center", maxWidth: 420 }}>
            <p style={{ color: "#c9a84c", textTransform: "uppercase", letterSpacing: "0.3em", fontSize: "0.75rem", marginBottom: "0.75rem" }}>
              Critical Error
            </p>
            <h1 style={{ fontSize: "1.75rem", fontWeight: 700, marginBottom: "1rem" }}>
              Club Radiant is temporarily unavailable
            </h1>
            <p style={{ color: "rgba(255,255,255,0.6)", marginBottom: "2rem" }}>
              Please try refreshing the page. Our team has been notified.
            </p>
            <button
              onClick={reset}
              style={{ background: "#c9a84c", color: "#0d1423", fontWeight: 600, padding: "0.75rem 1.5rem", borderRadius: "999px", border: "none", cursor: "pointer" }}
            >
              Try Again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
