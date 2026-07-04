"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Loader2, Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

const AMOUNTS = [500000, 1000000, 2500000, 5000000]; // ₹5,000 / ₹10,000 / ₹25,000 / ₹50,000

export default function GiftCardForm() {
  const { data: session } = useSession();
  const [amount, setAmount] = useState(AMOUNTS[1]);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!session?.user) {
    return (
      <div className="glass rounded-2xl p-10">
        <p className="text-white/60 text-sm mb-4">Sign in to purchase a gift card.</p>
        <Link
          href="/auth/login?callbackUrl=/gift-cards"
          className="inline-block px-6 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold text-sm transition-colors"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (code) {
    return (
      <div className="glass rounded-2xl p-10">
        <Check className="w-8 h-8 text-green-400 mx-auto mb-3" />
        <p className="text-white font-medium mb-4">Gift card purchased</p>
        <div className="flex items-center justify-center gap-2 bg-white/5 rounded-xl px-4 py-3 mb-2">
          <code className="text-gold-400 font-mono text-sm">{code}</code>
          <button
            onClick={() => {
              navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
          >
            {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-white/50" />}
          </button>
        </div>
        <p className="text-white/40 text-xs">Redeem this code in the booking checkout flow.</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/gift-cards/purchase", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, recipientEmail: recipientEmail || undefined, message: message || undefined }),
    });
    const json = await res.json();
    setLoading(false);
    if (res.ok) setCode(json.giftCard.code);
  };

  return (
    <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 sm:p-8 space-y-5 text-left">
      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-2 block">Amount</label>
        <div className="grid grid-cols-4 gap-2">
          {AMOUNTS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAmount(a)}
              className={cn(
                "py-3 rounded-xl text-sm font-semibold border transition-colors",
                amount === a
                  ? "bg-gold-500 text-navy-950 border-gold-500"
                  : "text-white/60 border-white/15 hover:border-gold-500/50"
              )}
            >
              ₹{(a / 100).toLocaleString("en-IN")}
            </button>
          ))}
        </div>
      </div>
      <input
        type="email"
        value={recipientEmail}
        onChange={(e) => setRecipientEmail(e.target.value)}
        placeholder="Recipient email (optional — sends the code directly)"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold-500"
      />
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Personal message (optional)"
        rows={2}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold-500 resize-none"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3.5 text-sm transition-colors"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Purchase Gift Card
      </button>
    </form>
  );
}
