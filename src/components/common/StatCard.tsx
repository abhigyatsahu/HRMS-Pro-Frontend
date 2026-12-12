// src/components/common/StatCard.tsx

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type StatTone = "primary" | "success" | "warning" | "danger" | "info" | "neutral";

const ICON_TONES: Record<StatTone, string> = {
  primary: "bg-primary/10 text-primary ring-primary/20",
  success:
    "bg-[var(--success-subtle)] text-emerald-600 ring-emerald-500/20 dark:text-emerald-400",
  warning:
    "bg-[var(--warning-subtle)] text-amber-600 ring-amber-500/20 dark:text-amber-400",
  danger:
    "bg-[var(--danger-subtle)] text-rose-600 ring-rose-500/20 dark:text-rose-400",
  info: "bg-[var(--info-subtle)] text-indigo-600 ring-indigo-500/20 dark:text-indigo-400",
  neutral: "bg-muted text-muted-foreground ring-border",
};

interface StatCardProps {
  title: string;
  value: string | number | ReactNode;
  subtitle?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  badge?: ReactNode;
  className?: string;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "primary",
  badge,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "group relative rounded-xl border bg-card p-5 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-border/90 hover:shadow-sm",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="truncate text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="tabular-nums text-2xl font-semibold tracking-tight text-foreground">
              {value}
            </span>
            {badge}
          </div>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>

        {Icon && (
          <div
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-lg ring-1",
              ICON_TONES[tone]
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
