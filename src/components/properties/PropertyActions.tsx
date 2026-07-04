"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Heart, Share2, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function PropertyActions({ hotelId, hotelName }: { hotelId: string; hotelName: string }) {
  const { data: session } = useSession();
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    fetch(`/api/dashboard/saved-properties?hotelId=${hotelId}`)
      .then((r) => r.json())
      .then((d) => setSaved(!!d.saved))
      .catch(() => {});
  }, [session, hotelId]);

  const toggleSave = async () => {
    if (!session?.user) {
      window.location.href = `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    setLoading(true);
    const res = await fetch("/api/dashboard/saved-properties", {
      method: saved ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hotelId }),
    });
    if (res.ok) setSaved(!saved);
    setLoading(false);
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title: hotelName, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const askConcierge = () => {
    window.dispatchEvent(
      new CustomEvent("open-ai-concierge", {
        detail: { message: `Tell me more about ${hotelName} — what's it like, and what should I know before booking?` },
      })
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        onClick={askConcierge}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-gold-500/15 text-gold-300 border border-gold-500/30 hover:bg-gold-500/25 transition-colors"
      >
        <Sparkles className="w-4 h-4" />
        Ask AI Concierge
      </button>
      <button
        onClick={toggleSave}
        disabled={loading}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border transition-colors",
          saved
            ? "bg-gold-500 text-navy-950 border-gold-500"
            : "text-white/70 border-white/15 hover:border-gold-500/50"
        )}
      >
        <Heart className={cn("w-4 h-4", saved && "fill-navy-950")} />
        {saved ? "Saved" : "Save to Wishlist"}
      </button>
      <button
        onClick={share}
        className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border border-white/15 text-white/70 hover:border-gold-500/50 transition-colors"
      >
        {copied ? <Check className="w-4 h-4 text-green-400" /> : <Share2 className="w-4 h-4" />}
        {copied ? "Copied" : "Share"}
      </button>
    </div>
  );
}
