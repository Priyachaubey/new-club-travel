import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BookingWizard from "@/components/booking/BookingWizard";

export const metadata: Metadata = {
  title: "Book Your Journey | Club Radiant International",
  robots: { index: false, follow: false }, // transactional page — never index checkout flows
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ package?: string }>;
}) {
  const { package: packageSlug } = await searchParams;
  const session = await auth();

  if (!session?.user) {
    redirect(`/auth/login?callbackUrl=/booking${packageSlug ? `?package=${packageSlug}` : ""}`);
  }

  if (!packageSlug) {
    return (
      <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 text-center">
        <p className="text-white/60">
          Choose a package first —{" "}
          <a href="/packages" className="text-gold-400 hover:text-gold-300">
            browse packages
          </a>
          .
        </p>
      </main>
    );
  }

  const pkg = await prisma.package.findUnique({
    where: { slug: packageSlug },
    include: { destination: true },
  });

  if (!pkg) {
    return (
      <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 text-center">
        <p className="text-white/60">Package not found.</p>
      </main>
    );
  }

  const walletTx = await prisma.walletTransaction.findMany({ where: { userId: session.user.id } });
  const walletBalance = walletTx.reduce((s, t) => s + t.amount, 0);

  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <BookingWizard
          pkg={{
            slug: pkg.slug,
            title: pkg.title,
            destinationName: pkg.destination.name,
            heroImage: pkg.images[0] ?? pkg.destination.heroImage,
            priceFrom: pkg.priceFrom,
            discountPrice: pkg.discountPrice,
            durationDays: pkg.durationDays,
            maxTravelers: pkg.maxTravelers,
          }}
          walletBalance={walletBalance}
        />
      </div>
    </main>
  );
}
