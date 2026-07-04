import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageHeader from "@/components/dashboard/PageHeader";
import VisaUploadForm from "@/components/dashboard/VisaUploadForm";
import ReapplyButton from "@/components/dashboard/ReapplyButton";
import { cn } from "@/lib/utils";
import { QrCode, FileText } from "lucide-react";

const STATUS_STYLE: Record<string, string> = {
  Submitted: "bg-blue-500/15 text-blue-300",
  "In Review": "bg-yellow-500/15 text-yellow-400",
  "Additional Documents Required": "bg-orange-500/15 text-orange-400",
  Approved: "bg-green-500/15 text-green-400",
  Rejected: "bg-red-500/15 text-red-400",
};

export default async function VisaDocumentsPage() {
  const session = await auth();

  const [documents, rules] = await Promise.all([
    prisma.visaDocument.findMany({
      where: { userId: session!.user.id },
      include: { logs: { orderBy: { createdAt: "asc" } }, files: true },
      orderBy: { submittedAt: "desc" },
    }),
    prisma.visaCountryRule.findMany({ where: { active: true }, orderBy: { country: "asc" } }),
  ]);

  return (
    <div>
      <PageHeader title="Visa Documents" subtitle="Track applications, upload documents, and verify status" />

      {rules.length > 0 && <VisaUploadForm rules={rules} />}

      <div className="space-y-5 mt-8">
        {documents.length === 0 ? (
          <div className="glass rounded-2xl p-12 text-center">
            <p className="text-white/60">No visa applications yet.</p>
          </div>
        ) : (
          documents.map((d) => (
            <div key={d.id} className="glass rounded-2xl p-6 sm:p-8">
              <div className="flex items-start justify-between mb-4 gap-4 flex-wrap">
                <div>
                  <p className="text-white font-display font-semibold">{d.country} Visa</p>
                  <p className="text-white/40 text-xs">
                    Ref #{d.id.slice(-8).toUpperCase()} &middot; Submitted {d.submittedAt.toDateString()}
                  </p>
                </div>
                <span className={cn("text-xs px-3 py-1 rounded-full shrink-0", STATUS_STYLE[d.status] ?? "bg-white/10 text-white/60")}>
                  {d.status}
                </span>
              </div>

              {d.status === "Rejected" && d.rejectionReason && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 mb-4">
                  <p className="text-red-400 text-sm">{d.rejectionReason}</p>
                </div>
              )}

              {/* Timeline */}
              <div className="border-l border-white/10 ml-1.5 pl-5 space-y-4 mb-4">
                {d.logs.map((log) => (
                  <div key={log.id} className="relative">
                    <span className="absolute -left-[26px] top-1 w-2.5 h-2.5 rounded-full bg-gold-500" />
                    <p className="text-white text-sm">{log.status}</p>
                    {log.note && <p className="text-white/40 text-xs">{log.note}</p>}
                    <p className="text-white/30 text-xs">{log.createdAt.toLocaleString()}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4 flex-wrap">
                {d.files.length > 0 && (
                  <span className="flex items-center gap-1.5 text-white/40 text-xs">
                    <FileText className="w-3.5 h-3.5" /> {d.files.length} document{d.files.length > 1 ? "s" : ""} on file
                  </span>
                )}
                <a
                  href={`/visa/verify/${d.id}`}
                  target="_blank"
                  className="flex items-center gap-1.5 text-gold-400 hover:text-gold-300 text-xs"
                >
                  <QrCode className="w-3.5 h-3.5" /> QR Verification Link
                </a>
                {d.status === "Rejected" && <ReapplyButton documentId={d.id} />}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
