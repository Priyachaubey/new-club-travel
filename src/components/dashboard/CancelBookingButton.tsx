"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";

export default function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleCancel = async () => {
    if (!confirm("Cancel this booking? This cannot be undone.")) return;
    setLoading(true);
    await fetch(`/api/dashboard/bookings/${bookingId}/cancel`, { method: "POST" });
    setLoading(false);
    router.refresh();
  };

  return (
    <button
      onClick={handleCancel}
      disabled={loading}
      className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-red-500/30 text-red-400 text-sm hover:bg-red-500/10 transition-colors disabled:opacity-60"
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
      Cancel Booking
    </button>
  );
}
