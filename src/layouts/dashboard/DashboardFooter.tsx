// src/layouts/dashboard/DashboardFooter.tsx

export default function DashboardFooter() {
  return (
    <footer className="border-t bg-card/40">
      <div className="mx-auto flex w-full max-w-[1520px] flex-col items-center justify-between gap-2 px-4 py-3.5 text-xs text-muted-foreground sm:flex-row lg:px-8">
        <span>© {new Date().getFullYear()} HRMS Pro. Enterprise People Operations.</span>
        <span>Multi-tenant workspace</span>
      </div>
    </footer>
  );
}
