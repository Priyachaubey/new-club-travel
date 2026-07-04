import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ItineraryPdf from "@/lib/pdf/ItineraryPdf";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const booking = await prisma.booking.findFirst({
    where: { id, userId: session.user.id },
    include: {
      package: { include: { destination: true, itinerary: { orderBy: { day: "asc" } } } },
      user: true,
    },
  });
  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const qrDataUrl = await QRCode.toDataURL(`CR-BOOKING:${booking.id}`, {
    margin: 1,
    color: { dark: "#0d1423", light: "#ffffff" },
  });

  const buffer = await renderToBuffer(
    ItineraryPdf({
      bookingRef: `#${booking.id.slice(-8).toUpperCase()}`,
      travelerName: booking.user.name ?? "Traveler",
      packageTitle: booking.package.title,
      destination: `${booking.package.destination.name}, ${booking.package.destination.country}`,
      startDate: booking.startDate.toDateString(),
      endDate: booking.endDate.toDateString(),
      travelers: booking.travelers,
      inclusions: booking.package.inclusions,
      itinerary: booking.package.itinerary.map((d) => ({
        day: d.day,
        title: d.title,
        detail: d.detail,
      })),
      qrDataUrl,
    })
  );

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="itinerary-${booking.id.slice(-8)}.pdf"`,
    },
  });
}
