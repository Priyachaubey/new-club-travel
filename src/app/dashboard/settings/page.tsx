import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import PasswordChangeForm from "@/components/dashboard/PasswordChangeForm";
import { Activity } from "lucide-react";

export default async function SettingsPage() {
  const session = await auth();
  const logs = await prisma.activityLog.findMany({
    where: { userId: session!.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <PageHeader title="Settings" subtitle="Security and account activity" />
        <div className="glass rounded-2xl p-6 sm:p-8">
          <h2 className="font-display text-lg font-semibold text-white mb-1">Change Password</h2>
          <p className="text-white/50 text-xs mb-5">
            Use a strong password you don&apos;t use elsewhere.
          </p>
          <PasswordChangeForm />
        </div>
      </div>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <Activity className="w-4 h-4 text-gold-400" /> Recent Activity
        </h2>
        {logs.length === 0 ? (
          <p className="text-white/50 text-sm">No activity recorded yet.</p>
        ) : (
          <ul className="divide-y divide-white/5">
            {logs.map((log) => (
              <li key={log.id} className="py-3 flex items-center justify-between text-sm">
                <span className="text-white/70">{log.action.replace(/_/g, " ").toLowerCase()}</span>
                <span className="text-white/30 text-xs">{log.createdAt.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
