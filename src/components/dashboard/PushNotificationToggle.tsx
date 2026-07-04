"use client";

import { useEffect, useState } from "react";
import { Bell, BellRing, Loader2 } from "lucide-react";

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export default function PushNotificationToggle() {
  const [supported, setSupported] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSupported("serviceWorker" in navigator && "PushManager" in window);
  }, []);

  const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

  const subscribe = async () => {
    if (!vapidPublicKey) return;
    setLoading(true);
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setLoading(false);
        return;
      }
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });
      const json = subscription.toJSON();
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys }),
      });
      setSubscribed(true);
    } catch (err) {
      console.error("Push subscription failed:", err);
    }
    setLoading(false);
  };

  if (!supported) return null;

  if (!vapidPublicKey) {
    return (
      <p className="text-white/40 text-xs flex items-center gap-1.5">
        <Bell className="w-3.5 h-3.5" /> Push notifications aren&apos;t configured yet.
      </p>
    );
  }

  return (
    <button
      onClick={subscribe}
      disabled={loading || subscribed}
      className="flex items-center gap-2 text-xs px-4 py-2 rounded-full border border-white/15 text-white/70 hover:border-gold-500/50 hover:text-white transition-colors disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : subscribed ? (
        <BellRing className="w-3.5 h-3.5 text-gold-400" />
      ) : (
        <Bell className="w-3.5 h-3.5" />
      )}
      {subscribed ? "Notifications Enabled" : "Enable Push Notifications"}
    </button>
  );
}
