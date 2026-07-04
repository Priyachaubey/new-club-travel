import { prisma } from "@/lib/prisma";

/**
 * Sends a browser push notification via the Web Push protocol. No-ops with a console
 * warning if VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY aren't set. Generate a pair with:
 *   npx web-push generate-vapid-keys
 */
export async function sendPushToUser(userId: string, title: string, body: string, url = "/dashboard") {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;

  if (!publicKey || !privateKey) {
    console.warn("[push] VAPID keys not set — skipping push notification.");
    return;
  }

  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(
    `mailto:${process.env.VAPID_CONTACT_EMAIL || "info@clubradiantinternational.com"}`,
    publicKey,
    privateKey
  );

  const subscriptions = await prisma.pushSubscription.findMany({ where: { userId } });

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify({ title, body, url })
        );
      } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
        // 410/404 means the subscription is dead — clean it up.
        if (err?.statusCode === 410 || err?.statusCode === 404) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {});
        } else {
          console.error("[push] Send failed:", err);
        }
      }
    })
  );
}
