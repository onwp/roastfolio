import { cn } from "@/lib/utils";
import { SEVERITY_LABELS, type Severity } from "@/lib/constants";

interface SeverityBadgeProps {
  severity: Severity | string;
  className?: string;
}

const severityStyles: Record<Severity, string> = {
  "barely-singed": "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
  "mild-burn": "bg-green-500/10 text-green-400 border-green-500/30",
  "medium-roast": "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
  "heavy-roast": "bg-orange-500/10 text-orange-400 border-orange-500/30",
  "absolute-inferno": "bg-red-500/10 text-red-400 border-red-500/30",
};

const DEFAULT_STYLE = "bg-gray-500/10 text-gray-400 border-gray-500/30";

function isKnownSeverity(s: string): s is Severity {
  return s in severityStyles;
}

export function SeverityBadge({ severity, className }: SeverityBadgeProps) {
  const known = isKnownSeverity(severity);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
        known ? severityStyles[severity] : DEFAULT_STYLE,
        className
      )}
    >
      {known ? SEVERITY_LABELS[severity] : severity}
    </span>
  );
}
