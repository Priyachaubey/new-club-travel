/**
 * WhatsApp messaging via the Meta Cloud API (WHATSAPP_TOKEN + WHATSAPP_PHONE_ID env vars).
 * No-ops with a console warning when unconfigured, so bookings never fail because
 * WhatsApp isn't set up yet.
 *
 * Two send modes:
 * - `sendWhatsAppMessage`: free-form text. Meta only allows this within a 24-hour window
 *   after the customer last messaged you — fine for support replies, not for the *first*
 *   business-initiated message.
 * - `sendWhatsAppTemplate`: pre-approved template messages, required for business-initiated
 *   messages outside that window (booking confirmations, invoices, reminders). Template
 *   names below must be created and approved in WhatsApp Business Manager first — sending
 *   with an unapproved name will fail at Meta's API, not here.
 */

export async function sendWhatsAppMessage(to: string, message: string) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) {
    console.warn(`[whatsapp] Not configured — skipping message to ${to}: "${message}"`);
    return { sent: false, reason: "missing_config" as const };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: message },
      }),
    });
    if (!res.ok) return { sent: false, reason: "api_error" as const };
    return { sent: true };
  } catch (err) {
    console.error("[whatsapp] Send failed:", err);
    return { sent: false, reason: "network_error" as const };
  }
}

/** Template names — must match exactly what's registered in WhatsApp Business Manager. */
export const WHATSAPP_TEMPLATES = {
  bookingConfirmation: "booking_confirmation",
  invoiceReady: "invoice_ready",
  travelReminder: "travel_reminder",
  supportUpdate: "support_ticket_update",
} as const;

export async function sendWhatsAppTemplate(
  to: string,
  templateName: (typeof WHATSAPP_TEMPLATES)[keyof typeof WHATSAPP_TEMPLATES],
  bodyParams: string[],
  languageCode = "en_US"
) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) {
    console.warn(
      `[whatsapp] Not configured — skipping template "${templateName}" to ${to} with params ${JSON.stringify(bodyParams)}.`
    );
    return { sent: false, reason: "missing_config" as const };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: languageCode },
          components: [
            {
              type: "body",
              parameters: bodyParams.map((text) => ({ type: "text", text })),
            },
          ],
        },
      }),
    });
    if (!res.ok) {
      console.error("[whatsapp] Template send failed:", await res.text().catch(() => ""));
      return { sent: false, reason: "api_error" as const };
    }
    return { sent: true };
  } catch (err) {
    console.error("[whatsapp] Template send failed:", err);
    return { sent: false, reason: "network_error" as const };
  }
}
