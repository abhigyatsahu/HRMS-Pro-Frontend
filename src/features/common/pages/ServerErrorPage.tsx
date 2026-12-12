// src/features/common/pages/ServerErrorPage.tsx

import { ArrowLeft, ServerCrash } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/routes";

export default function ServerErrorPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-[var(--danger-subtle)] text-destructive">
          <ServerCrash className="size-6" aria-hidden="true" />
        </div>
        <p className="tabular-nums text-xs font-semibold tracking-wider text-destructive uppercase">
          Error 500
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          An unexpected server error occurred. Please try again or return to the dashboard.
        </p>
        <div className="mt-6 flex justify-center">
          <Button render={<Link to={ROUTES.DASHBOARD} />}>
            <ArrowLeft className="size-4" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
