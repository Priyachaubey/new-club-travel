"use client";

/**
 * A plane icon animates along a curved SVG flight path using native CSS motion-path
 * (`offset-path`/`offset-distance`) rather than a GSAP plugin — avoids depending on
 * MotionPathPlugin's exact bundled availability, and CSS handles the animation loop
 * on the compositor thread for free (cheaper than a JS-driven rAF loop).
 */
export default function AnimatedFlightPath({ className = "" }: { className?: string }) {
  const pathD = "M -50,180 C 150,20 350,320 550,140 S 850,20 1050,160";

  return (
    <svg
      viewBox="0 0 1000 300"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d={pathD}
        fill="none"
        stroke="url(#flightGradient)"
        strokeWidth="1.5"
        strokeDasharray="2 10"
        opacity={0.5}
      />
      <defs>
        <linearGradient id="flightGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c9a84c" stopOpacity="0" />
          <stop offset="50%" stopColor="#c9a84c" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#c9a84c" stopOpacity="0" />
        </linearGradient>
      </defs>
      <foreignObject x="0" y="0" width="1" height="1" overflow="visible">
        <div
          className="w-4 h-4"
          style={{
            offsetPath: `path('${pathD}')`,
            animation: "flyAlongPath 14s linear infinite",
          }}
        >
          <svg viewBox="0 0 24 24" fill="#e2c987" className="w-4 h-4 drop-shadow-[0_0_6px_rgba(226,201,135,0.8)]">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2.5 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
          </svg>
        </div>
      </foreignObject>
      <style>{`
        @keyframes flyAlongPath {
          0% { offset-distance: 0%; }
          100% { offset-distance: 100%; }
        }
      `}</style>
    </svg>
  );
}
