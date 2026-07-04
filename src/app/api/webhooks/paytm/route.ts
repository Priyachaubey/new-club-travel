import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { confirmBookingPayment, markBookingPaymentFailed } from "@/lib/bookingConfirmation";

/** Paytm posts form-encoded params + CHECKSUMHASH, verified via the paytmchecksum package. */
export async function POST(req: Request) {
  const merchantKey = process.env.PAYTM_MERCHANT_KEY;
  if (!merchantKey) {
    console.warn("[webhook:paytm] PAYTM_MERCHANT_KEY not set — rejecting webhook.");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 501 });
  }

  const form = await req.formData();
  const params: Record<string, string> = {};
  form.forEach((value, key) => {
    if (key !== "CHECKSUMHASH") params[key] = String(value);
  });
  const checksum = form.get("CHECKSUMHASH") as string | null;

  const PaytmChecksum = (await import("paytmchecksum")).default;
  const isValid = checksum ? await PaytmChecksum.verifySignature(params, merchantKey, checksum) : false;

  if (!isValid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const payment = await prisma.payment.findFirst({ where: { reference: params.ORDERID } });
  if (!payment) return NextResponse.json({ received: true });

  if (params.STATUS === "TXN_SUCCESS") {
    await confirmBookingPayment(payment.bookingId);
  } else {
    await markBookingPaymentFailed(payment.bookingId);
  }

  return NextResponse.json({ received: true });
}
