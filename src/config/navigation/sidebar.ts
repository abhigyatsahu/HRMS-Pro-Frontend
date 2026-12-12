// src/config/navigation/sidebar.ts

import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarCheck,
  CalendarDays,
  Clock,
  FileText,
  LayoutDashboard,
  Network,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { PERMISSIONS, type Permission } from "@/constants/permissions.constants";
import { ROUTES } from "@/routes/routeConfig";

export type SidebarGroupId =
  | "overview"
  | "people"
  | "time"
  | "finance"
  | "insights"
  | "system";

export interface SidebarItem {
  title: string;
  path: string;
  icon?: LucideIcon;
  group: SidebarGroupId;
  permissions?: Permission[];
  children?: SidebarItem[];
}

export const SIDEBAR_GROUP_LABELS: Record<SidebarGroupId, string> = {
  overview: "Overview",
  people: "People",
  time: "Time & Attendance",
  finance: "Finance",
  insights: "Insights",
  system: "System",
};

export const SIDEBAR_GROUP_ORDER: SidebarGroupId[] = [
  "overview",
  "people",
  "time",
  "finance",
  "insights",
  "system",
];

export const SIDEBAR_NAVIGATION: SidebarItem[] = [
  {
    title: "Dashboard",
    path: ROUTES.DASHBOARD,
    icon: LayoutDashboard,
    group: "overview",
    permissions: [PERMISSIONS.DASHBOARD_VIEW],
  },
  {
    title: "Employees",
    path: ROUTES.EMPLOYEES,
    icon: Users,
    group: "people",
    permissions: [PERMISSIONS.EMPLOYEE_VIEW],
  },
  {
    title: "Departments",
    path: ROUTES.DEPARTMENTS,
    icon: Network,
    group: "people",
    permissions: [PERMISSIONS.DEPARTMENT_VIEW],
  },
  {
    title: "Designations",
    path: ROUTES.DESIGNATIONS,
    icon: Briefcase,
    group: "people",
    permissions: [PERMISSIONS.DESIGNATION_VIEW],
  },
  {
    title: "Organization",
    path: ROUTES.ORGANIZATION,
    icon: Building2,
    group: "people",
    permissions: [PERMISSIONS.ORGANIZATION_VIEW],
  },
  {
    title: "Attendance",
    path: ROUTES.ATTENDANCE,
    icon: Clock,
    group: "time",
    permissions: [PERMISSIONS.ATTENDANCE_VIEW_SELF],
  },
  {
    title: "Leaves",
    path: ROUTES.LEAVES,
    icon: CalendarDays,
    group: "time",
    permissions: [PERMISSIONS.LEAVE_VIEW_SELF],
  },
  {
    title: "Holidays",
    path: ROUTES.HOLIDAYS,
    icon: CalendarCheck,
    group: "time",
    permissions: [PERMISSIONS.ATTENDANCE_VIEW_SELF],
  },
  {
    title: "Payroll",
    path: ROUTES.PAYROLL,
    icon: Wallet,
    group: "finance",
    permissions: [PERMISSIONS.PAYROLL_VIEW_SELF],
  },
  {
    title: "Documents",
    path: ROUTES.DOCUMENTS,
    icon: FileText,
    group: "insights",
    permissions: [PERMISSIONS.DOCUMENT_VIEW],
  },
  {
    title: "Reports",
    path: ROUTES.REPORTS,
    icon: BarChart3,
    group: "insights",
    permissions: [PERMISSIONS.REPORT_VIEW],
  },
  {
    title: "Notifications",
    path: ROUTES.NOTIFICATIONS,
    icon: Bell,
    group: "system",
  },
  {
    title: "Audit Logs",
    path: ROUTES.AUDIT_LOGS,
    icon: ShieldCheck,
    group: "system",
    permissions: [PERMISSIONS.AUDITLOG_VIEW],
  },
  {
    title: "Settings",
    path: ROUTES.SETTINGS,
    icon: Settings,
    group: "system",
    permissions: [PERMISSIONS.SETTINGS_MANAGE],
  },
];

export function filterVisibleSidebarItems(
  userPermissions: readonly string[],
  items: SidebarItem[] = SIDEBAR_NAVIGATION
): SidebarItem[] {
  return items.filter((item) => {
    if (!item.permissions || item.permissions.length === 0) {
      return true;
    }
    return item.permissions.some((perm) => userPermissions.includes(perm));
  });
}

export function groupSidebarItems(items: SidebarItem[]): Array<{
  id: SidebarGroupId;
  label: string;
  items: SidebarItem[];
}> {
  return SIDEBAR_GROUP_ORDER.map((groupId) => ({
    id: groupId,
    label: SIDEBAR_GROUP_LABELS[groupId],
    items: items.filter((item) => item.group === groupId),
  })).filter((group) => group.items.length > 0);
}
