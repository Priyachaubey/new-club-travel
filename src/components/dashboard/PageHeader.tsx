import type { ReactNode } from "react";

export default function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-8 gap-4 flex-wrap">
      <div>
        <h1 className="font-display text-3xl font-bold text-white mb-1">{title}</h1>
        {subtitle && <p className="text-white/50 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
