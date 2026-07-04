"use client";

import { Facebook, Twitter, Linkedin, Link2, Check } from "lucide-react";
import { useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const url = typeof window !== "undefined" ? window.location.href : "";
  const encodedTitle = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);

  return (
    <div className="flex items-center gap-3 mt-8 pt-6 border-t border-white/10">
      <span className="text-white/40 text-xs uppercase tracking-wide">Share</span>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-gold-400 hover:bg-white/10 transition-colors"
      >
        <Facebook className="w-3.5 h-3.5" />
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-gold-400 hover:bg-white/10 transition-colors"
      >
        <Twitter className="w-3.5 h-3.5" />
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-gold-400 hover:bg-white/10 transition-colors"
      >
        <Linkedin className="w-3.5 h-3.5" />
      </a>
      <button
        onClick={handleCopy}
        className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:text-gold-400 hover:bg-white/10 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
