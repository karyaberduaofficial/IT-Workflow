"use client";

import { AlertTriangle, CheckCircle2, Clock, OctagonAlert, WifiOff } from "lucide-react";

type Variant =
  | "healthy"
  | "warning"
  | "critical"
  | "offline"
  | "info"
  | "neutral";

const STYLES: Record<Variant, string> = {
  healthy: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
  critical: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  offline: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
  info: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  neutral: "bg-[var(--bg-subtle)] text-[var(--text-secondary)] border-[var(--border-hairline)]",
};

export function StatusBadge({
  variant,
  label,
  className = "",
}: {
  variant: Variant;
  label: string;
  className?: string;
}) {
  const Icon =
    variant === "healthy"
      ? CheckCircle2
      : variant === "warning"
        ? AlertTriangle
        : variant === "critical"
          ? OctagonAlert
          : variant === "offline"
            ? WifiOff
            : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${STYLES[variant]} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
