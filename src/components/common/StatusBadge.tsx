// src/components/common/StatusBadge.tsx

import { cn } from "@/lib/utils";

type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const TONE_CLASSES: Record<StatusTone, string> = {
  success:
    "border-emerald-500/25 bg-[var(--success-subtle)] text-emerald-700 dark:text-emerald-300",
  warning:
    "border-amber-500/25 bg-[var(--warning-subtle)] text-amber-700 dark:text-amber-300",
  danger:
    "border-rose-500/25 bg-[var(--danger-subtle)] text-rose-700 dark:text-rose-300",
  info: "border-indigo-500/25 bg-[var(--info-subtle)] text-indigo-700 dark:text-indigo-300",
  neutral:
    "border-border bg-muted/70 text-muted-foreground",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-indigo-500",
  neutral: "bg-muted-foreground/60",
};

const STATUS_TONES: Record<string, StatusTone> = {
  ACTIVE: "success",
  APPROVED: "success",
  PRESENT: "success",
  PAID: "success",
  FINALIZED: "success",
  COMPLETED: "success",
  VERIFIED: "success",
  READ: "neutral",
  UNREAD: "info",
  PENDING: "warning",
  DRAFT: "neutral",
  PROCESSING: "info",
  PROCESSED: "info",
  LATE: "warning",
  HALF_DAY: "warning",
  EARLY_CHECKOUT: "warning",
  PROBATION: "info",
  ON_LEAVE: "info",
  INACTIVE: "neutral",
  CANCELLED: "neutral",
  CANCELED: "neutral",
  REJECTED: "danger",
  ABSENT: "danger",
  TERMINATED: "danger",
  RESIGNED: "danger",
  FAILED: "danger",
  DELETED: "danger",
  TRUE: "success",
  FALSE: "neutral",
};

interface StatusBadgeProps {
  status: string | boolean | null | undefined;
  label?: string;
  tone?: StatusTone;
  showDot?: boolean;
  className?: string;
}

export default function StatusBadge({
  status,
  label,
  tone,
  showDot = true,
  className,
}: StatusBadgeProps) {
  const raw =
    typeof status === "boolean"
      ? status
        ? "TRUE"
        : "FALSE"
      : String(status ?? "UNKNOWN");
  const normalizedKey = raw.trim().toUpperCase().replace(/\s+/g, "_");
  const resolvedTone = tone ?? STATUS_TONES[normalizedKey] ?? "neutral";
  const displayLabel =
    label ??
    (typeof status === "boolean"
      ? status
        ? "Active"
        : "Inactive"
      : raw.replace(/_/g, " "));

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] leading-4 font-medium capitalize tracking-wide",
        TONE_CLASSES[resolvedTone],
        className
      )}
    >
      {showDot && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 shrink-0 rounded-full", DOT_CLASSES[resolvedTone])}
        />
      )}
      <span>{displayLabel.toLowerCase()}</span>
    </span>
  );
}
