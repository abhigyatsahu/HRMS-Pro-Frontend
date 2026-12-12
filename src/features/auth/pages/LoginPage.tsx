// src/features/auth/pages/LoginPage.tsx

import { LoginForm } from "../components/LoginForm";

export function LoginPage() {
  return (
    <div className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
      <div className="space-y-1.5">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Welcome back
        </h2>
        <p className="text-sm text-muted-foreground">
          Sign in with your organization account to continue.
        </p>
      </div>

      <LoginForm />
    </div>
  );
}
