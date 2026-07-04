import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { requireStaffAccess } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const lineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().int().positive(), // paise
});

const quotationSchema = z.object({
  leadId: z.string(),
  title: z.string().min(2),
  lineItems: z.array(lineItemSchema).min(1),
  taxRate: z.number().min(0).max(100).default(5),
  validDays: z.number().int().positive().default(14),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user || !requireStaffAccess(session.user.role, "corporate")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = quotationSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { leadId, title, lineItems, taxRate, validDays, notes } = parsed.data;

  const items = lineItems.map((li) => ({ ...li, total: Math.round(li.quantity * li.unitPrice) }));
  const subtotal = items.reduce((s, li) => s + li.total, 0);
  const taxAmount = Math.round((subtotal * taxRate) / 100);
  const total = subtotal + taxAmount;

  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + validDays);

  const quotation = await prisma.quotation.create({
    data: {
      leadId,
      title,
      lineItems: items,
      subtotal,
      taxAmount,
      total,
      validUntil,
      notes,
      status: "SENT",
    },
  });

  await prisma.corporateLead.update({ where: { id: leadId }, data: { status: "QUOTED" } });

  return NextResponse.json({ quotation }, { status: 201 });
}
