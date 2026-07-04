"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UploadCloud, Check } from "lucide-react";

type Rule = { country: string; visaType: string; requiredDocuments: string[] };

export default function VisaUploadForm({ rules }: { rules: Rule[] }) {
  const router = useRouter();
  const [country, setCountry] = useState(rules[0]?.country ?? "");
  const [passportNumber, setPassportNumber] = useState("");
  const [passportExpiry, setPassportExpiry] = useState("");
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    const form = new FormData();
    form.append("country", country);
    form.append("passportNumber", passportNumber);
    form.append("passportExpiry", passportExpiry);
    if (passportFile) form.append("passportFile", passportFile);
    if (photoFile) form.append("photoFile", photoFile);

    const res = await fetch("/api/dashboard/visa-documents", { method: "POST", body: form });
    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error || "Something went wrong");
      return;
    }
    setSuccess(true);
    setPassportNumber("");
    setPassportExpiry("");
    setPassportFile(null);
    setPhotoFile(null);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 sm:p-8">
      <h2 className="font-display text-lg font-semibold text-white mb-1">Submit New Application</h2>
      <p className="text-white/50 text-xs mb-5">
        Files upload to Cloudinary when configured; otherwise they&apos;re stored securely
        (2MB max) as a fallback — either way, your application is fully tracked.
      </p>

      {error && <p className="text-sm text-red-400 mb-4">{error}</p>}
      {success && (
        <p className="text-sm text-green-400 mb-4 flex items-center gap-1.5">
          <Check className="w-4 h-4" /> Application submitted
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
        >
          {rules.map((r) => (
            <option key={r.country} value={r.country} className="bg-navy-900">
              {r.country} &mdash; {r.visaType}
            </option>
          ))}
        </select>

        <input
          value={passportNumber}
          onChange={(e) => setPassportNumber(e.target.value)}
          placeholder="Passport number"
          required
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-gold-500"
        />

        <input
          type="date"
          value={passportExpiry}
          onChange={(e) => setPassportExpiry(e.target.value)}
          required
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-gold-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
        <label className="flex items-center gap-2 bg-white/5 border border-dashed border-white/15 rounded-xl px-4 py-3 text-sm cursor-pointer hover:border-gold-500/50 transition-colors">
          <UploadCloud className="w-4 h-4 text-gold-400 shrink-0" />
          <span className="text-white/70 truncate">
            {passportFile ? passportFile.name : "Upload passport scan"}
          </span>
          <input
            type="file"
            accept="image/*,application/pdf"
            onChange={(e) => setPassportFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
        <label className="flex items-center gap-2 bg-white/5 border border-dashed border-white/15 rounded-xl px-4 py-3 text-sm cursor-pointer hover:border-gold-500/50 transition-colors">
          <UploadCloud className="w-4 h-4 text-gold-400 shrink-0" />
          <span className="text-white/70 truncate">
            {photoFile ? photoFile.name : "Upload passport photo"}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-950 font-semibold rounded-xl px-6 py-3 text-sm transition-colors"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        Submit Application
      </button>
    </form>
  );
}
