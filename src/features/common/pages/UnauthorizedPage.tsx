// src/features/common/pages/UnauthorizedPage.tsx

import { ArrowLeft, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/routes";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-[var(--warning-subtle)] text-amber-600 dark:text-amber-400">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </div>
        <p className="tabular-nums text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
          Error 403
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground">
          Access restricted
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view this resource. Contact your administrator if access is required.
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
