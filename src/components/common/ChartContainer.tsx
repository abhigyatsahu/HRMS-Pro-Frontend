// src/components/common/ChartContainer.tsx

import { BarChart3 } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface ChartContainerProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  legend?: Array<{ label: string; colorVar: string }>;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
  className?: string;
}

export default function ChartContainer({
  title,
  subtitle,
  actions,
  legend,
  isEmpty = false,
  emptyMessage = "No chart data available for the selected range.",
  children,
  className,
}: ChartContainerProps) {
  return (
    <section
      className={cn(
        "flex flex-col rounded-xl border bg-card p-5 shadow-xs",
        className
      )}
    >
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold tracking-tight text-foreground">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>

      {legend && legend.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {legend.map((item) => (
            <span key={item.label} className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-2.5 rounded-xs"
                style={{ backgroundColor: `var(${item.colorVar})` }}
              />
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}

      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed bg-muted/20 py-12 text-center">
          <BarChart3 className="mb-2 size-6 text-muted-foreground/60" aria-hidden="true" />
          <p className="text-xs text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        <div className="flex-1">{children}</div>
      )}
    </section>
  );
}

export interface HorizontalBarDatum {
  label: string;
  value: number;
  secondaryValue?: string;
}

export function HorizontalBarList({
  data,
  colorVar = "--chart-1",
}: {
  data: HorizontalBarDatum[];
  colorVar?: string;
}) {
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const widthPercent = Math.max((item.value / maxValue) * 100, item.value > 0 ? 4 : 0);
        return (
          <div key={item.label} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-medium text-foreground">
                {item.label}
              </span>
              <span className="tabular-nums shrink-0 font-semibold text-muted-foreground">
                {item.secondaryValue ?? item.value}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${widthPercent}%`,
                  backgroundColor: `var(${colorVar})`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export interface MonthlyBarDatum {
  label: string;
  primary: number;
  secondary?: number;
}

export function MonthlyBarChart({
  data,
  primaryLabel = "Total",
  secondaryLabel,
  primaryColorVar = "--chart-1",
  secondaryColorVar = "--chart-2",
  height = 176,
}: {
  data: MonthlyBarDatum[];
  primaryLabel?: string;
  secondaryLabel?: string;
  primaryColorVar?: string;
  secondaryColorVar?: string;
  height?: number;
}) {
  const maxVal = Math.max(
    ...data.flatMap((d) => [d.primary, d.secondary ?? 0]),
    1
  );

  return (
    <div className="w-full">
      <div
        className="flex items-end gap-2 sm:gap-3"
        style={{ height: `${height}px` }}
        role="img"
        aria-label={`${primaryLabel} bar chart`}
      >
        {data.map((item) => {
          const primaryPct = Math.round((item.primary / maxVal) * 100);
          const secondaryPct =
            item.secondary !== undefined
              ? Math.round((item.secondary / maxVal) * 100)
              : null;

          return (
            <div
              key={item.label}
              className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
            >
              <div className="flex h-full w-full items-end justify-center gap-1 border-b border-border/70 pb-1">
                <div
                  title={`${item.label} ${primaryLabel}: ${item.primary}`}
                  className="w-full max-w-[18px] rounded-t-sm transition-opacity duration-150 group-hover:opacity-85"
                  style={{
                    height: `${Math.max(primaryPct, item.primary > 0 ? 6 : 2)}%`,
                    backgroundColor: `var(${primaryColorVar})`,
                  }}
                />
                {secondaryPct !== null && (
                  <div
                    title={`${item.label} ${secondaryLabel ?? "Secondary"}: ${item.secondary ?? 0}`}
                    className="w-full max-w-[18px] rounded-t-sm transition-opacity duration-150 group-hover:opacity-85"
                    style={{
                      height: `${Math.max(
                        secondaryPct,
                        (item.secondary ?? 0) > 0 ? 6 : 2
                      )}%`,
                      backgroundColor: `var(${secondaryColorVar})`,
                    }}
                  />
                )}
              </div>
              <span className="truncate text-[10px] font-medium text-muted-foreground">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
