// src/routes/AppRoutes.tsx

import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import LoadingSpinner from "@/components/common/LoadingSpinner";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import NotFoundPage from "@/features/common/pages/NotFoundPage";
import ServerErrorPage from "@/features/common/pages/ServerErrorPage";
import UnauthorizedPage from "@/features/common/pages/UnauthorizedPage";
import { AuthLayout, DashboardLayout } from "@/layouts";
import { ROUTES } from "@/routes/routeConfig";

import { PermissionRoute } from "./guards/PermissionRoute";
import ProtectedRoute from "./guards/ProtectedRoute";
import PublicRoute from "./guards/PublicRoute";

const DashboardPage = lazy(() =>
  import("@/features/dashboard/pages/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  }))
);
const OrganizationPage = lazy(() =>
  import("@/features/organization/pages/OrganizationPage").then((m) => ({
    default: m.OrganizationPage,
  }))
);
const EmployeesPage = lazy(() =>
  import("@/features/employees/pages/EmployeesPage").then((m) => ({
    default: m.EmployeesPage,
  }))
);
const DepartmentsPage = lazy(() =>
  import("@/features/departments/pages/DepartmentsPage").then((m) => ({
    default: m.DepartmentsPage,
  }))
);
const DesignationsPage = lazy(() =>
  import("@/features/designations/pages/DesignationsPage").then((m) => ({
    default: m.DesignationsPage,
  }))
);
const AttendancePage = lazy(() =>
  import("@/features/attendance/pages/AttendancePage").then((m) => ({
    default: m.AttendancePage,
  }))
);
const LeavesPage = lazy(() =>
  import("@/features/leaves/pages/LeavesPage").then((m) => ({
    default: m.LeavesPage,
  }))
);
const HolidaysPage = lazy(() =>
  import("@/features/holidays/pages/HolidaysPage").then((m) => ({
    default: m.HolidaysPage,
  }))
);
const PayrollPage = lazy(() =>
  import("@/features/payroll/pages/PayrollPage").then((m) => ({
    default: m.PayrollPage,
  }))
);
const DocumentsPage = lazy(() =>
  import("@/features/documents/pages/DocumentsPage").then((m) => ({
    default: m.DocumentsPage,
  }))
);
const ReportsPage = lazy(() =>
  import("@/features/reports/pages/ReportsPage").then((m) => ({
    default: m.ReportsPage,
  }))
);
const NotificationsPage = lazy(() =>
  import("@/features/notifications/pages/NotificationsPage").then((m) => ({
    default: m.NotificationsPage,
  }))
);
const AuditLogsPage = lazy(() =>
  import("@/features/auditLogs/pages/AuditLogsPage").then((m) => ({
    default: m.AuditLogsPage,
  }))
);
const ProfilePage = lazy(() =>
  import("@/features/profile/pages/ProfilePage").then((m) => ({
    default: m.ProfilePage,
  }))
);
const SettingsPage = lazy(() =>
  import("@/features/settings/pages/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  }))
);

function withSuspense(element: React.ReactNode) {
  return <Suspense fallback={<LoadingSpinner />}>{element}</Suspense>;
}

const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            element: <LoginPage />,
          },
        ],
      },
    ],
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          {
            path: ROUTES.ROOT,
            element: withSuspense(<DashboardPage />),
          },
          {
            path: ROUTES.DASHBOARD,
            element: withSuspense(<DashboardPage />),
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.ORGANIZATION_VIEW} />,
            children: [
              {
                path: ROUTES.ORGANIZATION,
                element: withSuspense(<OrganizationPage />),
              },
            ],
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.EMPLOYEE_VIEW} />,
            children: [
              {
                path: ROUTES.EMPLOYEES,
                element: withSuspense(<EmployeesPage />),
              },
            ],
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.DEPARTMENT_VIEW} />,
            children: [
              {
                path: ROUTES.DEPARTMENTS,
                element: withSuspense(<DepartmentsPage />),
              },
            ],
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.DESIGNATION_VIEW} />,
            children: [
              {
                path: ROUTES.DESIGNATIONS,
                element: withSuspense(<DesignationsPage />),
              },
            ],
          },
          {
            path: ROUTES.ATTENDANCE,
            element: withSuspense(<AttendancePage />),
          },
          {
            path: ROUTES.LEAVES,
            element: withSuspense(<LeavesPage />),
          },
          {
            path: ROUTES.HOLIDAYS,
            element: withSuspense(<HolidaysPage />),
          },
          {
            path: ROUTES.PAYROLL,
            element: withSuspense(<PayrollPage />),
          },
          {
            path: ROUTES.DOCUMENTS,
            element: withSuspense(<DocumentsPage />),
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.REPORT_VIEW} />,
            children: [
              {
                path: ROUTES.REPORTS,
                element: withSuspense(<ReportsPage />),
              },
            ],
          },
          {
            path: ROUTES.NOTIFICATIONS,
            element: withSuspense(<NotificationsPage />),
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.AUDITLOG_VIEW} />,
            children: [
              {
                path: ROUTES.AUDIT_LOGS,
                element: withSuspense(<AuditLogsPage />),
              },
            ],
          },
          {
            path: ROUTES.PROFILE,
            element: withSuspense(<ProfilePage />),
          },
          {
            element: <PermissionRoute permission={PERMISSIONS.SETTINGS_MANAGE} />,
            children: [
              {
                path: ROUTES.SETTINGS,
                element: withSuspense(<SettingsPage />),
              },
            ],
          },
        ],
      },
    ],
  },

  {
    path: ROUTES.UNAUTHORIZED,
    element: <UnauthorizedPage />,
  },

  {
    path: ROUTES.SERVER_ERROR,
    element: <ServerErrorPage />,
  },

  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

export default function AppRoutes() {
  return <RouterProvider router={router} />;
}
