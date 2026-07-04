import Hero from "@/components/home/Hero";
import TripPlanner from "@/components/home/TripPlanner";
import Destinations from "@/components/home/Destinations";
import Experiences from "@/components/home/Experiences";
import WhyUsStats from "@/components/home/WhyUsStats";
import GalleryTestimonials from "@/components/home/GalleryTestimonials";
import { prisma } from "@/lib/prisma";

export const revalidate = 60;

export default async function Home() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "homepage" } });

  return (
    <main className="relative bg-navy-950 overflow-hidden">
      <Hero
        videoUrl={settings?.heroVideoUrl}
        posterImage={settings?.heroPosterImage}
        headline={settings?.heroHeadline}
        subheadline={settings?.heroSubheadline}
      />
      <TripPlanner />
      <Destinations />
      <Experiences />
      <WhyUsStats />
      <GalleryTestimonials />
    </main>
  );
}
