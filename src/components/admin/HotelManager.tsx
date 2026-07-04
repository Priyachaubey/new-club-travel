"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Plus } from "lucide-react";

type Hotel = { id: string; name: string; city: string; country: string; starRating: number; image: string };

export default function HotelManager({ initialHotels }: { initialHotels: Hotel[] }) {
  const router = useRouter();
  const [hotels, setHotels] = useState(initialHotels);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", city: "", country: "", starRating: 5, image: "" });
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/admin/hotels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amenities: [] }),
    });
    const json = await res.json();
    setLoading(false);
    if (res.ok) {
      setHotels((prev) => [json.hotel, ...prev]);
      setShowForm(false);
      setForm({ name: "", city: "", country: "", starRating: 5, image: "" });
      router.refresh();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this hotel?")) return;
    await fetch(`/api/admin/hotels/${id}`, { method: "DELETE" });
    setHotels((prev) => prev.filter((h) => h.id !== id));
  };

  return (
    <div>
      <button
        onClick={() => setShowForm((s) => !s)}
        className="flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Hotel"}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Hotel name" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Country" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input type="number" min={1} max={5} value={form.starRating} onChange={(e) => setForm({ ...form, starRating: Number(e.target.value) })} placeholder="Star rating" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image (Unsplash ID or URL)" className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <button type="submit" disabled={loading} className="sm:col-span-2 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create
          </button>
        </form>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        {hotels.map((h) => (
          <div key={h.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-white text-sm font-medium">{h.name}</p>
              <p className="text-white/40 text-xs">{h.city}, {h.country} &middot; {"★".repeat(h.starRating)}</p>
            </div>
            <button onClick={() => handleDelete(h.id)} className="text-white/30 hover:text-red-400">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
