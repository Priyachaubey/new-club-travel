"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, RotateCcw } from "lucide-react";

export default function ReapplyButton({ documentId }: { documentId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleReapply = async () => {
    setLoading(true);
    await fetch(`/api/dashboard/visa-documents/${documentId}/reapply`, { method: "POST" });
    setLoading(false);
    router.refresh();
  };

  return (
    <button
      onClick={handleReapply}
      disabled={loading}
      className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-full border border-gold-500/40 text-gold-400 hover:bg-gold-500/10 transition-colors disabled:opacity-60 ml-auto"
    >
      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
      Re-Apply
    </button>
  );
}
