import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";

const schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  }

  await prisma.newsletterSubscriber.upsert({
    where: { email: parsed.data.email },
    update: {},
    create: { email: parsed.data.email },
  });

  sendEmail({
    to: parsed.data.email,
    subject: "You're subscribed to Club Radiant",
    html: `<div style="font-family: sans-serif; background:#0d1423; color:#fff; padding:32px;"><h2 style="color:#c9a84c;">You're on the list</h2><p>Thanks for subscribing — expect exclusive offers, travel inspiration, and members-only experiences.</p></div>`,
  }).catch(() => {});

  return NextResponse.json({ success: true });
}
