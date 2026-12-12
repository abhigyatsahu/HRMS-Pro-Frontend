// src/layouts/AuthLayout.tsx

import { CheckCircle2, LockKeyhole, ShieldCheck } from "lucide-react";
import { Outlet } from "react-router-dom";

import ThemeToggle from "@/components/common/ThemeToggle";

const HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    text: "Organization-isolated multi-tenant workspace",
  },
  {
    icon: LockKeyhole,
    text: "HTTP-only session cookies & role-based access control",
  },
  {
    icon: CheckCircle2,
    text: "Unified people, attendance, leave, and payroll operations",
  },
];

export default function AuthLayout() {
  return (
    <div className="relative grid min-h-screen bg-background text-foreground lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-indigo-950/20 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-10 text-slate-50 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-indigo-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full bg-violet-500/10 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-indigo-500 text-sm font-bold tracking-tight text-white shadow-sm">
            HP
          </span>
          <div>
            <span className="text-base font-semibold tracking-tight text-white">
              HRMS Pro
            </span>
            <p className="text-xs text-slate-400">Enterprise People Platform</p>
          </div>
        </div>

        <div className="relative max-w-md space-y-6">
          <div className="space-y-3">
            <p className="inline-flex items-center rounded-full border border-indigo-400/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200">
              Modern Workforce Operations
            </p>
            <h1 className="text-3xl leading-tight font-semibold tracking-tight text-white">
              Manage people, time, and payroll with clarity.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Built for HR teams, managers, and employees across organizations
              with audit-ready workflows and real-time analytics.
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.text}
                  className="flex items-center gap-3 text-sm text-slate-200"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-white/10 text-indigo-300">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span>{item.text}</span>
                </li>
              );
            })}
          </ul>
        </div>

        <p className="relative text-xs text-slate-400">
          © {new Date().getFullYear()} HRMS Pro. Secure enterprise access.
        </p>
      </div>

      <div className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="absolute top-4 right-4">
          <ThemeToggle />
        </div>

        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
            HP
          </span>
          <span className="text-base font-semibold tracking-tight">HRMS Pro</span>
        </div>

        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
