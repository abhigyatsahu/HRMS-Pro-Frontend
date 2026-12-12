// src/components/common/FilterPanel.tsx

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface FilterPanelProps {
  children: ReactNode;
  className?: string;
}

export default function FilterPanel({ children, className }: FilterPanelProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-3.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between",
        className
      )}
    >
      {children}
    </div>
  );
}
