"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud, Check } from "lucide-react";

type Settings = {
  heroVideoUrl: string;
  heroPosterImage: string;
  heroHeadline: string;
  heroSubheadline: string;
};

export default function HeroSettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleVideoUpload = async (file: File) => {
    setUploading(true);
    const uploadForm = new FormData();
    uploadForm.append("file", file);
    uploadForm.append("folder", "club-radiant/hero");
    uploadForm.append("resourceType", "video");

    const res = await fetch("/api/admin/media/upload", { method: "POST", body: uploadForm });
    const json = await res.json();
    setUploading(false);
    if (res.ok) setForm((f) => ({ ...f, heroVideoUrl: json.url }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    await fetch("/api/admin/settings/homepage", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    setSaved(true);
    router.refresh();
  };

  return (
    <div className="glass rounded-2xl p-6 sm:p-8 space-y-5">
      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
          Hero Video
        </label>
        <div className="flex items-center gap-3">
          <label className="flex-1 flex items-center gap-2 bg-white/5 border border-dashed border-white/15 rounded-xl px-4 py-3 text-sm cursor-pointer hover:border-gold-500/50 transition-colors">
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin text-gold-400" />
            ) : (
              <UploadCloud className="w-4 h-4 text-gold-400" />
            )}
            <span className="text-white/70 truncate">
              {form.heroVideoUrl ? "Video set — upload to replace" : "Upload a video"}
            </span>
            <input
              type="file"
              accept="video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleVideoUpload(e.target.files[0])}
            />
          </label>
        </div>
        {form.heroVideoUrl && (
          <p className="text-white/30 text-xs mt-1.5 truncate">{form.heroVideoUrl}</p>
        )}
      </div>

      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
          Poster Image (Unsplash ID or full URL)
        </label>
        <input
          value={form.heroPosterImage}
          onChange={(e) => setForm({ ...form, heroPosterImage: e.target.value })}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
        />
      </div>

      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
          Headline (use | to split into two animated lines)
        </label>
        <input
          value={form.heroHeadline}
          onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
          placeholder="Explore Beyond|Boundaries."
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-gold-500"
        />
      </div>

      <div>
        <label className="text-xs text-white/50 uppercase tracking-wider mb-1.5 block">
          Subheadline
        </label>
        <input
          value={form.heroSubheadline}
          onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
        />
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
        {saved ? "Saved" : "Save Changes"}
      </button>
    </div>
  );
}
