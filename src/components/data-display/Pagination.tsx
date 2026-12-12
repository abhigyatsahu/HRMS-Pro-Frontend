// src/components/data-display/Pagination.tsx

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/pagination.types";

interface PaginationProps {
  pagination?: PaginationMeta | null;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  if (!pagination || pagination.total_pages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2 border-t border-border/70 bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="tabular-nums text-xs text-muted-foreground">
        Page <span className="font-medium text-foreground">{pagination.page}</span> of{" "}
        <span className="font-medium text-foreground">{pagination.total_pages}</span>{" "}
        <span className="text-muted-foreground/80">
          ({pagination.total_items} total)
        </span>
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!pagination.has_previous}
          onClick={() => onPageChange(pagination.page - 1)}
          className="h-8 text-xs"
        >
          <ChevronLeft className="size-3.5" />
          Previous
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={!pagination.has_next}
          onClick={() => onPageChange(pagination.page + 1)}
          className="h-8 text-xs"
        >
          Next
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
