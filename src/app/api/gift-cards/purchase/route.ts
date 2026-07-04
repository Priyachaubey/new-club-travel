import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCharge } from "@/lib/payments";
import { sendEmail } from "@/lib/email";

const purchaseSchema = z.object({
  amount: z.number().int().min(500000), // min ₹5,000
  recipientEmail: z.string().email().optional(),
  message: z.string().optional(),
});

function generateCode() {
  return `CR-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = purchaseSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }
  const { amount, recipientEmail, message } = parsed.data;

  const charge = await createCharge({
    amount,
    provider: "stripe",
    metadata: { userId: session.user.id, type: "gift_card" },
  });

  if (!charge.success) {
    return NextResponse.json({ error: "Payment failed" }, { status: 402 });
  }

  const expiresAt = new Date();
  expiresAt.setFullYear(expiresAt.getFullYear() + 1);

  const giftCard = await prisma.giftCard.create({
    data: {
      code: generateCode(),
      initialValue: amount,
      balance: amount,
      purchasedById: session.user.id,
      recipientEmail,
      message,
      expiresAt,
    },
  });

  if (recipientEmail) {
    sendEmail({
      to: recipientEmail,
      subject: "You've received a Club Radiant Gift Card",
      html: `<p>You've received a Club Radiant International gift card worth ₹${(amount / 100).toFixed(2)}.</p><p>Code: <strong>${giftCard.code}</strong></p>${message ? `<p>"${message}"</p>` : ""}<p>Redeem it at checkout on any package.</p>`,
    }).catch(() => {});
  }

  return NextResponse.json({ giftCard }, { status: 201 });
}
