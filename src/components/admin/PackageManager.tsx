"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";

type Pkg = { id: string; title: string; destinationName: string; category: string; priceFrom: number; featured: boolean };

const CATEGORIES = ["LUXURY", "CORPORATE", "HONEYMOON", "FAMILY", "ADVENTURE", "CRUISE", "EDUCATIONAL", "WEEKEND", "DESTINATION_WEDDING", "MEDICAL_TOURISM", "RELIGIOUS"];

export default function PackageManager({
  initialPackages,
  destinations,
}: {
  initialPackages: Pkg[];
  destinations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [packages, setPackages] = useState(initialPackages);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", slug: "", summary: "", description: "", destinationId: destinations[0]?.id ?? "",
    priceFrom: 15000000, durationDays: 5, category: CATEGORIES[0], maxTravelers: 20,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        slug: form.slug || form.title.toLowerCase().replace(/\s+/g, "-"),
        images: [], inclusions: [], exclusions: [],
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || "Failed to create package");
      return;
    }
    const dest = destinations.find((d) => d.id === form.destinationId);
    setPackages((prev) => [
      { id: json.package.id, title: json.package.title, destinationName: dest?.name ?? "", category: json.package.category, priceFrom: json.package.priceFrom, featured: false },
      ...prev,
    ]);
    setShowForm(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this package? This does not delete existing bookings.")) return;
    await fetch(`/api/admin/packages/${id}`, { method: "DELETE" });
    setPackages((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <div>
      <button
        onClick={() => setShowForm((s) => !s)}
        className="flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Package"}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {error && <p className="sm:col-span-2 text-sm text-red-400">{error}</p>}
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <select value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white">
            {destinations.map((d) => <option key={d.id} value={d.id} className="bg-navy-900">{d.name}</option>)}
          </select>
          <input required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Summary" className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Full description" rows={3} className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 resize-none" />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white">
            {CATEGORIES.map((c) => <option key={c} value={c} className="bg-navy-900">{c}</option>)}
          </select>
          <input required type="number" value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: Number(e.target.value) })} placeholder="Duration (days)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required type="number" value={form.priceFrom / 100} onChange={(e) => setForm({ ...form, priceFrom: Math.round(Number(e.target.value) * 100) })} placeholder="Price from (₹)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input type="number" value={form.maxTravelers} onChange={(e) => setForm({ ...form, maxTravelers: Number(e.target.value) })} placeholder="Max travelers" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <p className="sm:col-span-2 text-white/30 text-xs">
            Itinerary, hotels, gallery images, and FAQs aren&apos;t editable here yet — add
            them via <code>prisma studio</code> or extend this form. Core fields only for now.
          </p>
          <button type="submit" disabled={loading} className="sm:col-span-2 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create Package
          </button>
        </form>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        {packages.map((p) => (
          <div key={p.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-white text-sm font-medium">{p.title}</p>
              <p className="text-white/40 text-xs">{p.destinationName} &middot; {p.category}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gold-400 text-sm">₹{(p.priceFrom / 100).toLocaleString("en-IN")}</span>
              <button onClick={() => handleDelete(p.id)} className="text-white/30 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
