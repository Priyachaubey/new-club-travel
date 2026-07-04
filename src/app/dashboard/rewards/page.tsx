import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { Gift } from "lucide-react";

const TIER_THRESHOLDS = { SILVER: 0, GOLD: 5000, PLATINUM: 15000 };

export default async function RewardsPage() {
  const session = await auth();
  const [entries, user] = await Promise.all([
    prisma.rewardPoint.findMany({
      where: { userId: session!.user.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findUnique({ where: { id: session!.user.id } }),
  ]);

  const total = entries.reduce((sum, e) => sum + e.points, 0);
  const nextTier =
    total < TIER_THRESHOLDS.GOLD ? "GOLD" : total < TIER_THRESHOLDS.PLATINUM ? "PLATINUM" : null;
  const nextThreshold = nextTier ? TIER_THRESHOLDS[nextTier as "GOLD" | "PLATINUM"] : total;
  const progress = nextTier ? Math.min(100, (total / nextThreshold) * 100) : 100;

  return (
    <div>
      <PageHeader title="Reward Points" subtitle="Earn points on every booking and redeem for perks" />

      <div className="glass rounded-2xl p-8 mb-8">
        <div className="flex items-center gap-5 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gold-500/15 flex items-center justify-center">
            <Gift className="w-7 h-7 text-gold-400" />
          </div>
          <div>
            <p className="text-white/50 text-sm">Total Points</p>
            <p className="font-display text-3xl font-bold text-white">{total.toLocaleString()}</p>
          </div>
          <span className="ml-auto text-xs px-3 py-1.5 rounded-full bg-gold-500/15 text-gold-400 capitalize">
            {user?.membershipTier.toLowerCase()} member
          </span>
        </div>

        {nextTier && (
          <div>
            <div className="flex justify-between text-xs text-white/50 mb-2">
              <span>{user?.membershipTier}</span>
              <span>{nextTier} at {nextThreshold.toLocaleString()} pts</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-gold-600 to-gold-400 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5">Points History</h2>
        {entries.length === 0 ? (
          <p className="text-white/50 text-sm">No reward activity yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {entries.map((e) => (
              <li key={e.id} className="flex items-center justify-between py-4">
                <div>
                  <p className="text-white text-sm">{e.reason}</p>
                  <p className="text-white/40 text-xs">{e.createdAt.toDateString()}</p>
                </div>
                <span className="text-sm font-semibold text-gold-400">+{e.points} pts</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
