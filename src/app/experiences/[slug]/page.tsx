import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { resolveImageUrl } from "@/lib/utils";
import { Clock, MapPin } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = await prisma.experience.findUnique({ where: { slug } });
  if (!exp) return { title: "Experience Not Found" };
  return { title: `${exp.title} | Club Radiant International`, description: exp.summary };
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const experience = await prisma.experience.findUnique({
    where: { slug, deletedAt: null },
    include: { category: true, destination: true },
  });

  if (!experience) notFound();

  return (
    <main className="min-h-screen bg-navy-950">
      <section className="relative h-[55vh] min-h-[400px] w-full overflow-hidden">
        <Image
          src={resolveImageUrl(experience.heroImage, "w=1920&q=80")}
          alt={experience.title}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/20" />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 max-w-3xl mx-auto">
          <span className="text-gold-400 text-xs uppercase tracking-widest">{experience.category.name}</span>
          <h1 className="font-display text-4xl sm:text-6xl font-bold text-white mt-2 mb-3">
            {experience.title}
          </h1>
          <div className="flex items-center gap-5 text-white/70 text-sm">
            {experience.destination && (
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> {experience.destination.name}
              </span>
            )}
            {experience.durationHours && (
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> {experience.durationHours} hours
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div
          className="prose-invert max-w-none text-white/70 leading-relaxed [&>p]:mb-4"
          dangerouslySetInnerHTML={{ __html: experience.description }}
        />

        <div className="glass rounded-2xl p-6 sm:p-8 mt-10 flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-white/50 text-xs mb-1">Starting from</p>
            <p className="font-display text-2xl font-bold text-white">
              ₹{(experience.priceFrom / 100).toLocaleString("en-IN")}
            </p>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
          >
            Enquire Now
          </Link>
        </div>
      </div>
    </main>
  );
}
