import { NextResponse } from "next/server";
import crypto from "crypto";
import { confirmBookingPayment, markBookingPaymentFailed } from "@/lib/bookingConfirmation";

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const payload = await req.text();

  if (!secret) {
    console.warn("[webhook:razorpay] RAZORPAY_WEBHOOK_SECRET not set — rejecting webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });
  }

  const signature = req.headers.get("x-razorpay-signature");
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");

  if (!signature || signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(payload);
  const bookingId = event.payload?.payment?.entity?.notes?.bookingId;

  switch (event.event) {
    case "payment.captured": {
      if (bookingId) await confirmBookingPayment(bookingId);
      break;
    }
    case "payment.failed": {
      if (bookingId) await markBookingPaymentFailed(bookingId);
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}
