import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

const leadSchema = z.object({
  companyName: z.string().min(2),
  contactName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  travelType: z.string(),
  travelers: z.number().int().positive(),
  destination: z.string().optional(),
  message: z.string().optional(),
});

export async function POST(req: Request) {
  const { allowed } = rateLimit(`corporate-lead:${getClientIp(req)}`, { limit: 5, windowMs: 15 * 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
  }

  const parsed = leadSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const lead = await prisma.corporateLead.create({ data: parsed.data });

  // Best-effort internal notification — no-ops gracefully if RESEND_API_KEY is unset.
  sendEmail({
    to: process.env.SALES_EMAIL || "info@clubradiantinternational.com",
    subject: `New corporate lead: ${lead.companyName}`,
    html: `<p>${lead.contactName} from ${lead.companyName} requested a quote for ${lead.travelType} (${lead.travelers} travelers).</p><p>Email: ${lead.email}</p><p>${lead.message ?? ""}</p>`,
  }).catch(() => {});

  return NextResponse.json({ lead }, { status: 201 });
}
