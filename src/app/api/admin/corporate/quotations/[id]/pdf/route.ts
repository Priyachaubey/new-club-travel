import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import QuotationPdf from "@/lib/pdf/QuotationPdf";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "corporate")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const quotation = await prisma.quotation.findUnique({ where: { id }, include: { lead: true } });
  if (!quotation) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const buffer = await renderToBuffer(
    QuotationPdf({
      quotationId: quotation.id.slice(-8).toUpperCase(),
      title: quotation.title,
      companyName: quotation.lead.companyName,
      contactName: quotation.lead.contactName,
      date: quotation.createdAt.toDateString(),
      validUntil: quotation.validUntil.toDateString(),
      lineItems: quotation.lineItems as { description: string; quantity: number; unitPrice: number; total: number }[],
      subtotal: `₹${(quotation.subtotal / 100).toFixed(2)}`,
      taxAmount: `₹${(quotation.taxAmount / 100).toFixed(2)}`,
      total: `₹${(quotation.total / 100).toFixed(2)}`,
      notes: quotation.notes ?? undefined,
    })
  );

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="quotation-${quotation.id.slice(-8)}.pdf"`,
    },
  });
}
