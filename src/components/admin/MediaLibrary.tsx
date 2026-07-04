"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { UploadCloud, Loader2, Trash2, Star, Play } from "lucide-react";
import { resolveImageUrl, cn } from "@/lib/utils";

type Item = {
  id: string;
  type: string;
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  category: string;
  featured: boolean;
};

const CATEGORIES = ["Beaches", "Cities", "Culture", "Mountains", "Resorts", "Destination Films", "Travel Reels", "Customer Stories"];

export default function MediaLibrary({ initialItems }: { initialItems: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [file, setFile] = useState<File | null>(null);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setError(null);

    const isVideo = file.type.startsWith("video/");

    const form = new FormData();
    form.append("file", file);
    form.append("folder", "club-radiant/gallery");
    form.append("resourceType", isVideo ? "video" : "image");

    const uploadRes = await fetch("/api/admin/media/upload", { method: "POST", body: form });
    const uploadJson = await uploadRes.json();
    if (!uploadRes.ok) {
      setError(uploadJson.error || "Upload failed");
      setUploading(false);
      return;
    }

    const itemRes = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: isVideo ? "VIDEO" : "PHOTO",
        url: uploadJson.url,
        category,
        caption: caption || undefined,
        width: isVideo ? 16 : 4,
        height: isVideo ? 9 : 5,
      }),
    });
    const itemJson = await itemRes.json();
    setUploading(false);

    if (!itemRes.ok) {
      setError(itemJson.error || "Failed to save item");
      return;
    }

    setItems((prev) => [itemJson.item, ...prev]);
    setFile(null);
    setCaption("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this media item?")) return;
    await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const toggleFeatured = async (item: Item) => {
    await fetch(`/api/admin/gallery/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !item.featured }),
    });
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, featured: !i.featured } : i)));
  };

  return (
    <div>
      <form onSubmit={handleUpload} className="glass rounded-2xl p-6 sm:p-8 mb-8 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">Upload Media</h2>
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="flex items-center gap-2 bg-white/5 border border-dashed border-white/15 rounded-xl px-4 py-3 text-sm cursor-pointer hover:border-gold-500/50 transition-colors sm:col-span-1">
            <UploadCloud className="w-4 h-4 text-gold-400 shrink-0" />
            <span className="text-white/70 truncate">{file ? file.name : "Choose image or video"}</span>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-navy-900">
                {c}
              </option>
            ))}
          </select>
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Caption (optional)"
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
          />
        </div>
        <button
          type="submit"
          disabled={uploading || !file}
          className="flex items-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-40 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors"
        >
          {uploading && <Loader2 className="w-4 h-4 animate-spin" />}
          Upload
        </button>
      </form>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {items.map((item) => (
          <div key={item.id} className="relative rounded-xl overflow-hidden aspect-square group">
            <Image
              src={resolveImageUrl(item.thumbnailUrl ?? item.url, "w=400&q=80")}
              alt={item.caption ?? "Media item"}
              fill
              className="object-cover"
            />
            {item.type !== "PHOTO" && (
              <div className="absolute inset-0 flex items-center justify-center bg-navy-950/30">
                <Play className="w-6 h-6 text-white fill-white" />
              </div>
            )}
            <div className="absolute inset-0 bg-navy-950/0 group-hover:bg-navy-950/60 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
              <button
                onClick={() => toggleFeatured(item)}
                className={cn("w-8 h-8 rounded-full flex items-center justify-center", item.featured ? "bg-gold-500 text-navy-950" : "bg-white/20 text-white")}
              >
                <Star className="w-4 h-4" fill={item.featured ? "currentColor" : "none"} />
              </button>
              <button
                onClick={() => handleDelete(item.id)}
                className="w-8 h-8 rounded-full bg-red-500/80 text-white flex items-center justify-center"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
