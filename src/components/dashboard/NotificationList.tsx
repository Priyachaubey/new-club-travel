"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, BellOff } from "lucide-react";
import { cn } from "@/lib/utils";

type Notification = {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export default function NotificationList({ notifications }: { notifications: Notification[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  const markRead = async (id: string) => {
    setPending(id);
    await fetch(`/api/dashboard/notifications/${id}/read`, { method: "POST" });
    setPending(null);
    router.refresh();
  };

  if (notifications.length === 0) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <BellOff className="w-8 h-8 text-white/20 mx-auto mb-3" />
        <p className="text-white/60">You&apos;re all caught up.</p>
      </div>
    );
  }

  return (
    <div className="glass rounded-2xl divide-y divide-white/5">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={cn("flex items-start gap-4 p-5", !n.read && "bg-gold-500/5")}
        >
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center shrink-0", n.read ? "bg-white/5" : "bg-gold-500/15")}>
            <Bell className={cn("w-4 h-4", n.read ? "text-white/40" : "text-gold-400")} />
          </div>
          <div className="flex-1">
            <p className="text-white text-sm font-medium">{n.title}</p>
            <p className="text-white/50 text-sm mt-0.5">{n.message}</p>
            <p className="text-white/30 text-xs mt-1">
              {new Date(n.createdAt).toLocaleString()}
            </p>
          </div>
          {!n.read && (
            <button
              onClick={() => markRead(n.id)}
              disabled={pending === n.id}
              className="text-xs text-gold-400 hover:text-gold-300 shrink-0 disabled:opacity-50"
            >
              Mark read
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
