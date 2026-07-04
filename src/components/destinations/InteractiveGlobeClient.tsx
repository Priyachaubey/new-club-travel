"use client";

import dynamic from "next/dynamic";

const InteractiveGlobe = dynamic(
  () => import("./InteractiveGlobe"),
  {
    ssr: false,
  }
);

type GlobeDestination = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
};

export default function InteractiveGlobeClient({
  destinations,
}: {
  destinations: GlobeDestination[];
}) {
  return <InteractiveGlobe destinations={destinations} />;
}