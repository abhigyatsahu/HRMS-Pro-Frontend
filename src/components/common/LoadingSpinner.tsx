// src/components/common/LoadingSpinner.tsx

import { Loader2 } from "lucide-react";

export default function LoadingSpinner() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-2.5 py-12 text-muted-foreground"
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
      <span className="text-xs font-medium">Loading workspace...</span>
    </div>
  );
}
