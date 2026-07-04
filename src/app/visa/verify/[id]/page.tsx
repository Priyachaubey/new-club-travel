import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ShieldCheck, ShieldX, ShieldQuestion } from "lucide-react";

export const metadata: Metadata = {
  title: "Visa Verification | Club Radiant International",
  robots: { index: false, follow: false }, // per-traveler personal data — never index
};

const STATUS_ICON: Record<string, { icon: typeof ShieldCheck; color: string }> = {
  Approved: { icon: ShieldCheck, color: "text-green-400" },
  Rejected: { icon: ShieldX, color: "text-red-400" },
};

export default async function VisaVerifyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const document = await prisma.visaDocument.findUnique({
    where: { id },
    select: { id: true, country: true, status: true, submittedAt: true, user: { select: { name: true } } },
  });

  if (!document) notFound();

  const info = STATUS_ICON[document.status] ?? { icon: ShieldQuestion, color: "text-yellow-400" };
  const Icon = info.icon;

  return (
    <main className="min-h-screen bg-navy-950 flex items-center justify-center px-4">
      <div className="max-w-sm w-full glass rounded-2xl p-10 text-center">
        <Icon className={`w-12 h-12 mx-auto mb-4 ${info.color}`} />
        <p className="font-display text-2xl font-bold text-white mb-1">{document.status}</p>
        <p className="text-white/50 text-sm mb-6">Club Radiant Visa Verification</p>

        <div className="text-left space-y-2 text-sm border-t border-white/10 pt-5">
          <div className="flex justify-between">
            <span className="text-white/40">Reference</span>
            <span className="text-white">#{document.id.slice(-8).toUpperCase()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Destination</span>
            <span className="text-white">{document.country}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Applicant</span>
            <span className="text-white">{document.user.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/40">Submitted</span>
            <span className="text-white">{document.submittedAt.toDateString()}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
