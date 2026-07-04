"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Plus } from "lucide-react";

type Destination = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  country: string;
  heroImage: string;
  priceFrom: number;
  featured: boolean;
};

export default function DestinationManager({ initialDestinations }: { initialDestinations: Destination[] }) {
  const router = useRouter();
  const [destinations, setDestinations] = useState(initialDestinations);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", tagline: "", country: "", heroImage: "", priceFrom: 10000000, description: "" });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, "-"), category: [] }),
    });
    const json = await res.json();
    setLoading(false);
    if (res.ok) {
      setDestinations((prev) => [json.destination, ...prev]);
      setShowForm(false);
      setForm({ name: "", slug: "", tagline: "", country: "", heroImage: "", priceFrom: 10000000, description: "" });
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this destination? Packages linked to it will be affected.")) return;
    await fetch(`/api/admin/destinations/${id}`, { method: "DELETE" });
    setDestinations((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div>
      <button
        onClick={() => setShowForm((s) => !s)}
        className="flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Destination"}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug (auto if empty)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Tagline" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.heroImage} onChange={(e) => setForm({ ...form, heroImage: e.target.value })} placeholder="Hero image (Unsplash ID or URL)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required type="number" value={form.priceFrom / 100} onChange={(e) => setForm({ ...form, priceFrom: Math.round(Number(e.target.value) * 100) })} placeholder="Price from (₹)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 resize-none" />
          <button type="submit" disabled={loading} className="sm:col-span-2 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create
          </button>
        </form>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        {destinations.map((d) => (
          <div key={d.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-white text-sm font-medium">{d.name}</p>
              <p className="text-white/40 text-xs">{d.country} &middot; {d.tagline}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gold-400 text-sm">₹{(d.priceFrom / 100).toLocaleString("en-IN")}</span>
              <button onClick={() => handleDelete(d.id)} className="text-white/30 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
