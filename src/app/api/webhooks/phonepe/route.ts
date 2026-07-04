import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { confirmBookingPayment, markBookingPaymentFailed } from "@/lib/bookingConfirmation";

/**
 * PhonePe posts a base64-encoded JSON body with an X-VERIFY header:
 * SHA256(base64Response + saltKey) + "###" + saltIndex
 */
export async function POST(req: Request) {
  const saltKey = process.env.PHONEPE_SALT_KEY;
  const saltIndex = process.env.PHONEPE_SALT_INDEX || "1";

  if (!saltKey) {
    console.warn("[webhook:phonepe] PHONEPE_SALT_KEY not set — rejecting webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });
  }

  const body = await req.json();
  const base64Response = body.response as string;
  const receivedSignature = req.headers.get("x-verify");

  const expected =
    crypto.createHash("sha256").update(base64Response + saltKey).digest("hex") + "###" + saltIndex;

  if (!receivedSignature || receivedSignature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const decoded = JSON.parse(Buffer.from(base64Response, "base64").toString("utf-8"));
  const bookingId = await resolveBookingIdFromReference(decoded.data?.merchantTransactionId);
  if (!bookingId) return NextResponse.json({ received: true });

  if (decoded.code === "PAYMENT_SUCCESS") {
    await confirmBookingPayment(bookingId);
  } else if (decoded.code === "PAYMENT_ERROR" || decoded.code === "PAYMENT_DECLINED") {
    await markBookingPaymentFailed(bookingId);
  }

  return NextResponse.json({ received: true });
}

async function resolveBookingIdFromReference(reference: string | undefined) {
  if (!reference) return null;
  const payment = await prisma.payment.findFirst({ where: { reference } });
  return payment?.bookingId ?? null;
}
