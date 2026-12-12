// src/config/navigation/breadcrumbs.ts

import { ROUTES } from "@/routes/routeConfig";

export interface BreadcrumbItem {
  path: string;
  label: string;
}

export const BREADCRUMBS: BreadcrumbItem[] = [
  { path: ROUTES.DASHBOARD, label: "Dashboard" },
  { path: ROUTES.ORGANIZATION, label: "Organization" },
  { path: ROUTES.EMPLOYEES, label: "Employees" },
  { path: "/employees/create", label: "Create Employee" },
  { path: ROUTES.DEPARTMENTS, label: "Departments" },
  { path: ROUTES.DESIGNATIONS, label: "Designations" },
  { path: ROUTES.ATTENDANCE, label: "Attendance" },
  { path: ROUTES.LEAVES, label: "Leaves" },
  { path: ROUTES.HOLIDAYS, label: "Holidays" },
  { path: ROUTES.PAYROLL, label: "Payroll" },
  { path: ROUTES.DOCUMENTS, label: "Documents" },
  { path: ROUTES.REPORTS, label: "Reports" },
  { path: ROUTES.NOTIFICATIONS, label: "Notifications" },
  { path: ROUTES.AUDIT_LOGS, label: "Audit Logs" },
  { path: ROUTES.PROFILE, label: "Profile" },
  { path: ROUTES.SETTINGS, label: "Settings" },
];

export function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const normalized = pathname === "/" ? ROUTES.DASHBOARD : pathname.replace(/\/+$/, "");

  const exact = BREADCRUMBS.find((item) => item.path === normalized);
  if (normalized === ROUTES.DASHBOARD) {
    return [{ path: ROUTES.DASHBOARD, label: "Dashboard" }];
  }

  if (exact) {
    return [{ path: ROUTES.DASHBOARD, label: "Dashboard" }, exact];
  }

  const segments = normalized.split("/").filter(Boolean);
  const trail: BreadcrumbItem[] = [{ path: ROUTES.DASHBOARD, label: "Dashboard" }];
  let currentPath = "";

  for (const segment of segments) {
    currentPath += `/${segment}`;
    const match = BREADCRUMBS.find((item) => item.path === currentPath);
    trail.push({
      path: currentPath,
      label:
        match?.label ??
        segment
          .replace(/[-_]/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase()),
    });
  }

  return trail;
}
