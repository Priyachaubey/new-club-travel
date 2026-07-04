"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Power } from "lucide-react";
import { cn } from "@/lib/utils";

type Coupon = { id: string; code: string; type: string; value: number; usedCount: number; maxUses: number | null; active: boolean };

export default function CouponManager({ initialCoupons }: { initialCoupons: Coupon[] }) {
  const router = useRouter();
  const [coupons, setCoupons] = useState(initialCoupons);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: "", type: "PERCENT", value: 10, maxUses: "" });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code,
        type: form.type,
        value: form.type === "PERCENT" ? form.value : Math.round(form.value * 100),
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (res.ok) {
      setCoupons((prev) => [json.coupon, ...prev]);
      setShowForm(false);
      setForm({ code: "", type: "PERCENT", value: 10, maxUses: "" });
      router.refresh();
    }
  };

  const toggleActive = async (c: Coupon) => {
    await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !c.active }),
    });
    setCoupons((prev) => prev.map((x) => (x.id === c.id ? { ...x, active: !x.active } : x)));
  };

  return (
    <div>
      <button
        onClick={() => setShowForm((s) => !s)}
        className="flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Coupon"}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4">
          <input required value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="CODE" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white">
            <option value="PERCENT" className="bg-navy-900">Percent %</option>
            <option value="FLAT" className="bg-navy-900">Flat ₹</option>
          </select>
          <input required type="number" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} placeholder="Value" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input type="number" value={form.maxUses} onChange={(e) => setForm({ ...form, maxUses: e.target.value })} placeholder="Max uses (optional)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <button type="submit" disabled={loading} className="sm:col-span-4 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create
          </button>
        </form>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        {coupons.map((c) => (
          <div key={c.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-white text-sm font-mono font-medium">{c.code}</p>
              <p className="text-white/40 text-xs">
                {c.type === "PERCENT" ? `${c.value}% off` : `${(c.value / 100).toFixed(0)} off`} &middot; used {c.usedCount}
                {c.maxUses ? `/${c.maxUses}` : ""}
              </p>
            </div>
            <button
              onClick={() => toggleActive(c)}
              className={cn("flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full", c.active ? "bg-green-500/15 text-green-400" : "bg-white/10 text-white/40")}
            >
              <Power className="w-3 h-3" /> {c.active ? "Active" : "Inactive"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
