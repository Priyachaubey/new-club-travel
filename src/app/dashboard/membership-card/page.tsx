import QRCode from "qrcode";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";

const TIER_STYLE: Record<string, string> = {
  SILVER: "from-slate-400 to-slate-600",
  GOLD: "from-gold-300 to-gold-600",
  PLATINUM: "from-white to-slate-300",
};

export default async function MembershipCardPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({ where: { id: session!.user.id } });
  if (!user) return null;

  const qr = await QRCode.toDataURL(`CR-MEMBER:${user.id}`, {
    margin: 1,
    color: { dark: "#0d1423", light: "#00000000" },
  });

  return (
    <div>
      <PageHeader title="Membership Card" subtitle="Show this at partner hotels and lounges" />

      <div
        className={`relative w-full max-w-md rounded-3xl p-8 bg-gradient-to-br ${TIER_STYLE[user.membershipTier]} text-navy-950 shadow-2xl overflow-hidden`}
      >
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/20 blur-2xl" />
        <div className="relative flex items-start justify-between mb-10">
          <div>
            <p className="font-display font-bold text-lg">Club Radiant</p>
            <p className="text-[10px] tracking-[0.3em] uppercase">International</p>
          </div>
          <span className="text-xs font-semibold uppercase tracking-wide bg-navy-950/10 px-3 py-1 rounded-full">
            {user.membershipTier}
          </span>
        </div>

        <div className="relative flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide opacity-70 mb-1">Member</p>
            <p className="font-display font-bold text-xl">{user.name}</p>
            <p className="text-xs opacity-70 mt-1">
              Member since {user.createdAt.getFullYear()}
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="Membership QR code" className="w-20 h-20 bg-white rounded-lg p-1" />
        </div>
      </div>

      <p className="text-white/40 text-xs mt-6 max-w-md">
        ID: {user.id} &middot; Present the QR code to verify membership status at any Club Radiant
        partner venue.
      </p>
    </div>
  );
}
