import Image from "next/image";
import Link from "next/link";
import { ReactNode } from "react";

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="min-h-screen flex bg-navy-950">
      <div className="hidden lg:block relative w-1/2">
        <Image
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80"
          alt="Club Radiant"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/10" />
        <div className="absolute bottom-12 left-12 right-12">
          <span className="text-[10px] tracking-[0.3em] text-gold-400 uppercase">
            Club Radiant International
          </span>
          <h2 className="font-display text-3xl font-bold text-white mt-2">
            Luxury Travel Beyond Expectations
          </h2>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-24">
        <div className="w-full max-w-md">
          <Link href="/" className="flex flex-col mb-10">
            <span className="font-display font-bold text-lg text-white">Club Radiant</span>
            <span className="text-[10px] tracking-[0.3em] text-gold-500 uppercase">
              International
            </span>
          </Link>

          <h1 className="font-display text-3xl font-bold text-white mb-2">{title}</h1>
          <p className="text-white/50 text-sm mb-8">{subtitle}</p>

          {children}

          {footer && <div className="mt-8 text-center text-sm text-white/50">{footer}</div>}
        </div>
      </div>
    </main>
  );
}
