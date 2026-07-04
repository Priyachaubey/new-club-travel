import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().optional(),
  message: z.string().min(2),
});

export async function POST(req: Request) {
  const { allowed } = rateLimit(`contact:${getClientIp(req)}`, { limit: 5, windowMs: 10 * 60_000 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many messages sent. Please try again later." }, { status: 429 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const contactMessage = await prisma.contactMessage.create({ data: parsed.data });

  sendEmail({
    to: process.env.SALES_EMAIL || "info@clubradiantinternational.com",
    subject: `New contact message: ${parsed.data.subject || "General Inquiry"}`,
    html: `<p><strong>${parsed.data.name}</strong> (${parsed.data.email})</p><p>${parsed.data.message}</p>`,
  }).catch(() => {});

  return NextResponse.json({ contactMessage }, { status: 201 });
}
