"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Mail, KeyRound, Check } from "lucide-react";

export default function VerifyEmailForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || "Something went wrong");
      return;
    }
    setSuccess(true);
    setTimeout(() => router.push("/dashboard"), 1500);
  };

  if (success) {
    return (
      <div className="text-center py-6">
        <Check className="w-8 h-8 text-green-400 mx-auto mb-3" />
        <p className="text-white">Email verified — redirecting...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <p className="text-sm text-red-400">{error}</p>}
      <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
        <Mail className="w-4 h-4 text-white/40" />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none"
        />
      </label>
      <label className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus-within:border-gold-500 transition-colors">
        <KeyRound className="w-4 h-4 text-white/40" />
        <input
          required
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="6-digit code"
          className="bg-transparent flex-1 text-sm text-white placeholder:text-white/40 focus:outline-none tracking-widest"
        />
      </label>
      <button
        type="submit"
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-4 py-3.5 text-sm transition-colors"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Verify Email
      </button>
    </form>
  );
}
