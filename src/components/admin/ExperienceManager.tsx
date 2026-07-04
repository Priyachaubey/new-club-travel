"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2 } from "lucide-react";

type Exp = { id: string; title: string; categoryName: string; destinationName: string | null; priceFrom: number };

export default function ExperienceManager({
  initialExperiences,
  categories,
  destinations,
}: {
  initialExperiences: Exp[];
  categories: { id: string; name: string }[];
  destinations: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [experiences, setExperiences] = useState(initialExperiences);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "", slug: "", summary: "", description: "", categoryId: categories[0]?.id ?? "",
    destinationId: "", heroImage: "", priceFrom: 500000, durationHours: 3,
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch("/api/admin/experiences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        slug: form.slug || form.title.toLowerCase().replace(/\s+/g, "-"),
        destinationId: form.destinationId || undefined,
      }),
    });
    const json = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(json.error || "Failed to create");
      return;
    }
    const cat = categories.find((c) => c.id === form.categoryId);
    const dest = destinations.find((d) => d.id === form.destinationId);
    setExperiences((prev) => [
      { id: json.experience.id, title: json.experience.title, categoryName: cat?.name ?? "", destinationName: dest?.name ?? null, priceFrom: json.experience.priceFrom },
      ...prev,
    ]);
    setShowForm(false);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this experience? (soft delete — recoverable via the database)")) return;
    await fetch(`/api/admin/experiences/${id}`, { method: "DELETE" });
    setExperiences((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div>
      <button
        onClick={() => setShowForm((s) => !s)}
        className="flex items-center gap-2 mb-6 px-5 py-2.5 rounded-full bg-gold-500 hover:bg-gold-400 text-navy-950 text-sm font-semibold transition-colors"
      >
        <Plus className="w-4 h-4" /> {showForm ? "Cancel" : "New Experience"}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="glass rounded-2xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {error && <p className="sm:col-span-2 text-sm text-red-400">{error}</p>}
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white">
            {categories.map((c) => <option key={c.id} value={c.id} className="bg-navy-900">{c.name}</option>)}
          </select>
          <select value={form.destinationId} onChange={(e) => setForm({ ...form, destinationId: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white">
            <option value="" className="bg-navy-900">No specific destination</option>
            {destinations.map((d) => <option key={d.id} value={d.id} className="bg-navy-900">{d.name}</option>)}
          </select>
          <input required type="number" value={form.durationHours} onChange={(e) => setForm({ ...form, durationHours: Number(e.target.value) })} placeholder="Duration (hours)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} placeholder="Summary" className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <textarea required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Full description" rows={3} className="sm:col-span-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 resize-none" />
          <input required value={form.heroImage} onChange={(e) => setForm({ ...form, heroImage: e.target.value })} placeholder="Hero image (Unsplash ID or URL)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <input required type="number" value={form.priceFrom / 100} onChange={(e) => setForm({ ...form, priceFrom: Math.round(Number(e.target.value) * 100) })} placeholder="Price from (₹)" className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30" />
          <button type="submit" disabled={loading} className="sm:col-span-2 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors">
            {loading && <Loader2 className="w-4 h-4 animate-spin" />} Create
          </button>
        </form>
      )}

      <div className="glass rounded-2xl divide-y divide-white/5">
        {experiences.map((e) => (
          <div key={e.id} className="flex items-center justify-between px-6 py-4">
            <div>
              <p className="text-white text-sm font-medium">{e.title}</p>
              <p className="text-white/40 text-xs">{e.categoryName}{e.destinationName ? ` · ${e.destinationName}` : ""}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gold-400 text-sm">₹{(e.priceFrom / 100).toLocaleString("en-IN")}</span>
              <button onClick={() => handleDelete(e.id)} className="text-white/30 hover:text-red-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
