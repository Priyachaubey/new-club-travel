import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import InvoicePdf from "@/lib/pdf/InvoicePdf";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const payment = await prisma.payment.findFirst({
    where: { id, userId: session.user.id },
    include: { booking: { include: { package: true } }, user: true },
  });
  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const gstRate = 0.05;
  const taxable = Math.round(payment.amount / (1 + gstRate));
  const gst = payment.amount - taxable;

  const qrDataUrl = await QRCode.toDataURL(`CR-INVOICE:${payment.id}`, {
    margin: 1,
    color: { dark: "#0d1423", light: "#ffffff" },
  });

  const buffer = await renderToBuffer(
    InvoicePdf({
      invoiceId: `INV-${payment.id.slice(-8).toUpperCase()}`,
      date: payment.createdAt.toDateString(),
      billedTo: { name: payment.user.name ?? "Traveler", email: payment.user.email },
      bookingRef: `#${payment.booking.id.slice(-8).toUpperCase()}`,
      packageTitle: payment.booking.package.title,
      taxable: `₹${(taxable / 100).toFixed(2)}`,
      gst: `₹${(gst / 100).toFixed(2)}`,
      total: `₹${(payment.amount / 100).toFixed(2)}`,
      paymentStatus: payment.status,
      paymentMethod: payment.method ?? "N/A",
      qrDataUrl,
    })
  );

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${payment.id.slice(-8)}.pdf"`,
    },
  });
}
