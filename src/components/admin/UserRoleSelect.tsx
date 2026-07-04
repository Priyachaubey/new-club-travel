"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UserRoleSelect({ userId, currentRole }: { userId: string; currentRole: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChange = async (role: string) => {
    setLoading(true);
    await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <select
      defaultValue={currentRole}
      onChange={(e) => handleChange(e.target.value)}
      disabled={loading}
      className="bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-gold-500"
    >
      <option value="MEMBER" className="bg-navy-900">Member</option>
      <option value="ADMIN" className="bg-navy-900">Admin</option>
    </select>
  );
}
