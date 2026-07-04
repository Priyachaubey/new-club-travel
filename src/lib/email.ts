/**
 * Email sending via Resend. If RESEND_API_KEY is not set, this logs and no-ops
 * instead of throwing — so the booking flow never breaks in dev/staging without keys.
 * Set RESEND_API_KEY and FROM_EMAIL in your .env to activate real sending (Phase 10).
 */

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  attachments?: { filename: string; content: string }[]; // content = base64
};

export async function sendEmail({ to, subject, html, attachments }: SendEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL || "Club Radiant <info@clubradiantinternational.com>";

  if (!apiKey) {
    console.warn(
      `[email] RESEND_API_KEY not set — skipping send. Would have emailed "${subject}" to ${to}${attachments ? ` with ${attachments.length} attachment(s)` : ""}.`
    );
    return { sent: false, reason: "missing_api_key" as const };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html, attachments }),
    });

    if (!res.ok) {
      const errorBody = await res.text();
      console.error("[email] Resend API error:", errorBody);
      return { sent: false, reason: "api_error" as const };
    }

    return { sent: true };
  } catch (err) {
    console.error("[email] Send failed:", err);
    return { sent: false, reason: "network_error" as const };
  }
}

export function bookingConfirmationEmail(params: {
  name: string;
  packageTitle: string;
  bookingRef: string;
  total: string;
}) {
  return `
    <div style="font-family: sans-serif; background: #0d1423; color: #fff; padding: 32px;">
      <h1 style="color: #c9a84c;">Booking Confirmed</h1>
      <p>Hi ${params.name},</p>
      <p>Your booking for <strong>₹{params.packageTitle}</strong> is confirmed.</p>
      <p>Reference: <strong>₹{params.bookingRef}</strong></p>
      <p>Total paid: <strong>₹{params.total}</strong></p>
      <p>Our concierge team will be in touch with your detailed itinerary.</p>
    </div>
  `;
}
