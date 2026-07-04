import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import { ArrowDownLeft, ArrowUpRight, Wallet as WalletIcon } from "lucide-react";

export default async function WalletPage() {
  const session = await auth();
  const transactions = await prisma.walletTransaction.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
  });
  const balance = transactions.reduce((sum, t) => sum + t.amount, 0);

  return (
    <div>
      <PageHeader title="Wallet" subtitle="Track credits, refunds, and wallet spend" />

      <div className="glass rounded-2xl p-8 mb-8 flex items-center gap-5">
        <div className="w-14 h-14 rounded-2xl bg-gold-500/15 flex items-center justify-center">
          <WalletIcon className="w-7 h-7 text-gold-400" />
        </div>
        <div>
          <p className="text-white/50 text-sm">Available Balance</p>
          <p className="font-display text-3xl font-bold text-white">
            ₹{(balance / 100).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5">Transaction History</h2>
        {transactions.length === 0 ? (
          <p className="text-white/50 text-sm">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center ${
                      t.amount >= 0 ? "bg-green-500/15" : "bg-red-500/15"
                    }`}
                  >
                    {t.amount >= 0 ? (
                      <ArrowDownLeft className="w-4 h-4 text-green-400" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-red-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-white text-sm">{t.description}</p>
                    <p className="text-white/40 text-xs">{t.createdAt.toDateString()}</p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    t.amount >= 0 ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {t.amount >= 0 ? "+" : ""}
                  ₹{(t.amount / 100).toLocaleString("en-IN")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
