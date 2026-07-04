/**
 * Payment gateway abstraction.
 *
 * - "wallet": always real — debits the user's Club Radiant wallet balance directly.
 * - "stripe" / "razorpay": immediate-confirmation gateways — create a charge/order and
 *   report success synchronously, confirmed for real via webhook (see /api/webhooks/*).
 * - "phonepe" / "paytm": redirect-based Indian gateways — create a transaction and return
 *   a `redirectUrl` the client must navigate to; the booking stays PENDING until their
 *   webhook callback confirms it (see /api/webhooks/phonepe, /api/webhooks/paytm).
 * - "upi": generates a UPI deep link + QR (works with Google Pay, PhonePe, Paytm, or any
 *   UPI app) using the merchant's UPI_VPA. This is peer-to-peer UPI with no PSP behind it,
 *   so there's no automatic webhook — the booking stays PENDING until an admin manually
 *   confirms receipt. Only offered when UPI_VPA is configured.
 *
 * Any gateway that isn't configured falls back to a clearly-logged mock success so the
 * booking flow is fully testable with zero keys.
 */

export type PaymentProvider = "stripe" | "razorpay" | "phonepe" | "paytm" | "upi" | "mock";

type ChargeResult = {
  success: boolean;
  reference: string;
  provider: PaymentProvider;
  clientSecret?: string; // Stripe Elements / Razorpay checkout / Paytm signed form params
  redirectUrl?: string; // PhonePe / Paytm / UPI — client must navigate here
  qrDataUrl?: string; // UPI intent QR
  pending?: boolean; // true when confirmation happens later via webhook/admin, not now
};

export async function createCharge({
  amount, // paise
  currency = "inr",
  provider,
  metadata,
}: {
  amount: number;
  currency?: string;
  provider: PaymentProvider;
  metadata: Record<string, string>;
}): Promise<ChargeResult> {
  switch (provider) {
    case "stripe":
      return chargeStripe(amount, currency, metadata);
    case "razorpay":
      return chargeRazorpay(amount, currency, metadata);
    case "phonepe":
      return chargePhonePe(amount, metadata);
    case "paytm":
      return chargePaytm(amount, metadata);
    case "upi":
      return chargeUpi(amount, metadata);
    default:
      return mockCharge();
  }
}

function mockCharge(provider: PaymentProvider = "mock"): ChargeResult {
  console.warn(`[payments] ${provider} not configured — using mock payment success.`);
  return {
    success: true,
    reference: `MOCK-${Date.now().toString(36).toUpperCase()}`,
    provider: "mock",
  };
}

async function chargeStripe(
  amount: number,
  currency: string,
  metadata: Record<string, string>
): Promise<ChargeResult> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return mockCharge("stripe");

  try {
    const res = await fetch("https://api.stripe.com/v1/payment_intents", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${stripeKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        amount: String(amount),
        currency,
        ...Object.fromEntries(Object.entries(metadata).map(([k, v]) => [`metadata[${k}]`, v])),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message ?? "Stripe error");
    return { success: true, reference: data.id, provider: "stripe", clientSecret: data.client_secret };
  } catch (err) {
    console.error("[payments] Stripe charge failed:", err);
    return { success: false, reference: "", provider: "stripe" };
  }
}

async function chargeRazorpay(
  amount: number,
  currency: string,
  metadata: Record<string, string>
): Promise<ChargeResult> {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return mockCharge("razorpay");

  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      // Razorpay's own checkout natively offers UPI (Google Pay/PhonePe/Paytm), cards,
      // netbanking, and wallets for this order — no separate integration needed for those
      // when Razorpay is the active gateway.
      body: JSON.stringify({ amount, currency: currency.toUpperCase(), notes: metadata }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.description ?? "Razorpay error");
    return { success: true, reference: data.id, provider: "razorpay" };
  } catch (err) {
    console.error("[payments] Razorpay charge failed:", err);
    return { success: false, reference: "", provider: "razorpay" };
  }
}

/** PhonePe PG API — X-VERIFY = SHA256(base64Payload + "/pg/v1/pay" + saltKey) + "###" + saltIndex */
async function chargePhonePe(amount: number, metadata: Record<string, string>): Promise<ChargeResult> {
  const merchantId = process.env.PHONEPE_MERCHANT_ID;
  const saltKey = process.env.PHONEPE_SALT_KEY;
  const saltIndex = process.env.PHONEPE_SALT_INDEX || "1";
  const appBaseUrl = process.env.APP_BASE_URL;
  if (!merchantId || !saltKey || !appBaseUrl) return mockCharge("phonepe");

  try {
    const crypto = await import("crypto");
    const merchantTransactionId = `CR${Date.now()}`;
    const payload = {
      merchantId,
      merchantTransactionId,
      merchantUserId: metadata.userId,
      amount, // paise — PhonePe expects the smallest currency unit too
      redirectUrl: `${appBaseUrl}/booking/confirmation/${metadata.bookingId}`,
      redirectMode: "REDIRECT",
      callbackUrl: `${appBaseUrl}/api/webhooks/phonepe`,
      mobileNumber: metadata.phone,
      paymentInstrument: { type: "PAY_PAGE" },
    };
    const base64Payload = Buffer.from(JSON.stringify(payload)).toString("base64");
    const checksum =
      crypto.createHash("sha256").update(base64Payload + "/pg/v1/pay" + saltKey).digest("hex") +
      "###" +
      saltIndex;

    const res = await fetch(
      `${process.env.PHONEPE_API_BASE || "https://api.phonepe.com/apis/hermes"}/pg/v1/pay`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-VERIFY": checksum },
        body: JSON.stringify({ request: base64Payload }),
      }
    );
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data?.message ?? "PhonePe error");

    return {
      success: true,
      reference: merchantTransactionId,
      provider: "phonepe",
      redirectUrl: data.data.instrumentResponse.redirectInfo.url,
      pending: true,
    };
  } catch (err) {
    console.error("[payments] PhonePe charge failed:", err);
    return { success: false, reference: "", provider: "phonepe" };
  }
}

/** Paytm uses their official `paytmchecksum` package for AES-256 checksum generation. */
async function chargePaytm(amount: number, metadata: Record<string, string>): Promise<ChargeResult> {
  const merchantId = process.env.PAYTM_MERCHANT_ID;
  const merchantKey = process.env.PAYTM_MERCHANT_KEY;
  const website = process.env.PAYTM_WEBSITE || "DEFAULT";
  const appBaseUrl = process.env.APP_BASE_URL;
  if (!merchantId || !merchantKey || !appBaseUrl) return mockCharge("paytm");

  try {
    const PaytmChecksum = (await import("paytmchecksum")).default;
    const orderId = `CR${Date.now()}`;
    const params = {
      MID: merchantId,
      WEBSITE: website,
      ORDER_ID: orderId,
      CUST_ID: metadata.userId,
      TXN_AMOUNT: (amount / 100).toFixed(2),
      CHANNEL_ID: "WEB",
      INDUSTRY_TYPE_ID: "Retail",
      CALLBACK_URL: `${appBaseUrl}/api/webhooks/paytm`,
    };
    const checksum = await PaytmChecksum.generateSignature(params, merchantKey);
    const paytmBase = process.env.PAYTM_API_BASE || "https://securegw.paytm.in";

    return {
      success: true,
      reference: orderId,
      provider: "paytm",
      // Paytm's txn flow is a signed form POST, not a simple redirect URL — the client
      // renders a hidden auto-submit form to this action URL with `params` + `checksum`.
      redirectUrl: `${paytmBase}/order/process`,
      clientSecret: JSON.stringify({ ...params, CHECKSUMHASH: checksum }),
      pending: true,
    };
  } catch (err) {
    console.error("[payments] Paytm charge failed:", err);
    return { success: false, reference: "", provider: "paytm" };
  }
}

/** Generic UPI intent — works with Google Pay, PhonePe, Paytm, or any UPI app. No PSP, no webhook. */
async function chargeUpi(amount: number, metadata: Record<string, string>): Promise<ChargeResult> {
  const vpa = process.env.UPI_VPA;
  if (!vpa) return mockCharge("upi");

  const merchantName = process.env.UPI_MERCHANT_NAME || "Club Radiant International";
  const reference = `CR${Date.now()}`;
  const amountRupees = (amount / 100).toFixed(2);
  const upiLink = `upi://pay?pa=${encodeURIComponent(vpa)}&pn=${encodeURIComponent(merchantName)}&am=${amountRupees}&cu=INR&tn=${encodeURIComponent(`Booking ${metadata.bookingId?.slice(-8) ?? ""}`)}&tr=${reference}`;

  const QRCode = (await import("qrcode")).default;
  const qrDataUrl = await QRCode.toDataURL(upiLink, { margin: 1 });

  return {
    success: true,
    reference,
    provider: "upi",
    redirectUrl: upiLink,
    qrDataUrl,
    pending: true, // no PSP webhook for raw UPI — needs manual admin confirmation
  };
}

type RefundResult = { success: boolean; reference?: string };

/**
 * Issues a refund against the original gateway charge. Falls back to a no-op success
 * when the original payment was a mock/wallet/UPI payment — the caller is responsible for
 * crediting the user's wallet in that case (see /api/dashboard/bookings/[id]/cancel and
 * /api/admin/payments/[id]/refund).
 */
export async function refundCharge({
  provider,
  reference,
  amount,
}: {
  provider: string;
  reference: string;
  amount: number; // paise
}): Promise<RefundResult> {
  if (provider === "stripe" && process.env.STRIPE_SECRET_KEY) {
    try {
      const res = await fetch("https://api.stripe.com/v1/refunds", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({ payment_intent: reference, amount: String(amount) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? "Stripe refund failed");
      return { success: true, reference: data.id };
    } catch (err) {
      console.error("[payments] Stripe refund failed:", err);
      return { success: false };
    }
  }

  if (provider === "razorpay" && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    try {
      const auth = Buffer.from(
        `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
      ).toString("base64");
      const res = await fetch(`https://api.razorpay.com/v1/payments/${reference}/refund`, {
        method: "POST",
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.description ?? "Razorpay refund failed");
      return { success: true, reference: data.id };
    } catch (err) {
      console.error("[payments] Razorpay refund failed:", err);
      return { success: false };
    }
  }

  if (provider === "phonepe" && process.env.PHONEPE_MERCHANT_ID && process.env.PHONEPE_SALT_KEY) {
    try {
      const crypto = await import("crypto");
      const merchantId = process.env.PHONEPE_MERCHANT_ID;
      const saltKey = process.env.PHONEPE_SALT_KEY!;
      const saltIndex = process.env.PHONEPE_SALT_INDEX || "1";
      const refundId = `CRR${Date.now()}`;
      const payload = { merchantId, merchantUserId: "system", originalTransactionId: reference, merchantTransactionId: refundId, amount };
      const base64Payload = Buffer.from(JSON.stringify(payload)).toString("base64");
      const checksum =
        crypto.createHash("sha256").update(base64Payload + "/pg/v1/refund" + saltKey).digest("hex") +
        "###" +
        saltIndex;
      const res = await fetch(
        `${process.env.PHONEPE_API_BASE || "https://api.phonepe.com/apis/hermes"}/pg/v1/refund`,
        { method: "POST", headers: { "Content-Type": "application/json", "X-VERIFY": checksum }, body: JSON.stringify({ request: base64Payload }) }
      );
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data?.message ?? "PhonePe refund failed");
      return { success: true, reference: refundId };
    } catch (err) {
      console.error("[payments] PhonePe refund failed:", err);
      return { success: false };
    }
  }

  // mock/wallet/UPI/Paytm-without-refund-API-wired payments — nothing to refund at a
  // gateway automatically; caller handles wallet credit as the fallback.
  return { success: true };
}
