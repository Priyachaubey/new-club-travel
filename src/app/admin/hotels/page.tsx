import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import HotelManager from "@/components/admin/HotelManager";

export default async function AdminHotelsPage() {
  const hotels = await prisma.hotel.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <PageHeader title="Hotels" subtitle={`${hotels.length} total`} />
      <HotelManager
        initialHotels={hotels.map((h) => ({
          id: h.id,
          name: h.name,
          city: h.city,
          country: h.country,
          starRating: h.starRating,
          image: h.image,
        }))}
      />
    </div>
  );
}
