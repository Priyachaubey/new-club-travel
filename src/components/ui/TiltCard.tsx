"use client";

import { useRef, useState, type ReactNode, type CSSProperties, type MouseEvent } from "react";

/**
 * Wraps any card content with a subtle real-time 3D tilt that follows the cursor,
 * plus a glare highlight — pure CSS 3D transforms driven by pointer position, no
 * WebGL needed, so it's cheap enough to use on grids of many cards at once.
 */
export default function TiltCard({
  children,
  className = "",
  maxTilt = 10,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const tiltX = (py - 0.5) * -maxTilt;
    const tiltY = (px - 0.5) * maxTilt;

    setStyle({
      transform: `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`,
      transition: "transform 0.1s ease-out",
    });
    setGlare({ x: px * 100, y: py * 100, opacity: 0.15 });
  };

  const handleLeave = () => {
    setStyle({ transform: "perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)", transition: "transform 0.4s ease-out" });
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ ...style, transformStyle: "preserve-3d" }}
      className={`relative ${className}`}
    >
      {children}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
        style={{
          background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.5), transparent 60%)`,
          opacity: glare.opacity,
        }}
      />
    </div>
  );
}
