import { NextResponse } from "next/server";
import crypto from "crypto";
import { confirmBookingPayment, markBookingPaymentFailed } from "@/lib/bookingConfirmation";

/**
 * Verifies a Stripe webhook signature per Stripe's documented scheme (v1 HMAC-SHA256 over
 * "{timestamp}.{payload}"), without depending on the Stripe SDK. Rejects requests with no
 * STRIPE_WEBHOOK_SECRET configured or a bad/expired signature.
 */
function verifyStripeSignature(payload: string, header: string | null, secret: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");

  // Reject signatures older than 5 minutes to mitigate replay attacks.
  const age = Date.now() / 1000 - Number(timestamp);
  if (age > 300) return false;

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const payload = await req.text();

  if (!secret) {
    console.warn("[webhook:stripe] STRIPE_WEBHOOK_SECRET not set — rejecting webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });
  }

  const signature = req.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(payload);

  switch (event.type) {
    case "payment_intent.succeeded": {
      const bookingId = event.data.object.metadata?.bookingId;
      if (bookingId) await confirmBookingPayment(bookingId);
      break;
    }
    case "payment_intent.payment_failed": {
      const bookingId = event.data.object.metadata?.bookingId;
      if (bookingId) await markBookingPaymentFailed(bookingId);
      break;
    }
    default:
      break; // ignore other event types
  }

  return NextResponse.json({ received: true });
}
