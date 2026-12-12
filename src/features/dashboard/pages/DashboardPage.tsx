// src/features/dashboard/pages/DashboardPage.tsx

import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

import { API_ENDPOINTS, getData } from "@/api";
import ChartContainer, {
  HorizontalBarList,
  MonthlyBarChart,
} from "@/components/common/ChartContainer";
import ErrorState from "@/components/common/ErrorState";
import {
  Skeleton,
  StatCardSkeleton,
} from "@/components/common/LoadingSkeleton";
import PageContainer from "@/components/common/PageContainer";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { useAuth, usePermission } from "@/features/auth";
import { QUERY_KEYS } from "@/lib/react-query";
import { ROUTES } from "@/routes/routeConfig";
import { formatCurrency } from "@/utils/format/currency.util";
import { formatNumber } from "@/utils/format/number.util";

interface DepartmentDistributionItem {
  department__uuid?: string | null;
  department__name?: string | null;
  employee_count?: number;
}

interface PayrollSummaryBucket {
  currency: string;
  employee_count: number;
  total_gross_salary: string | number;
  total_net_salary: string | number;
}

interface DashboardStatsResponse {
  scope?: string;
  employees?: {
    total_employees?: number;
    active_employees?: number;
    inactive_employees?: number;
  } | null;
  department_distribution?: DepartmentDistributionItem[];
  attendance_today?: {
    total_records?: number;
    present_count?: number;
    absent_count?: number;
    late_count?: number;
    status?: string;
    is_late?: boolean;
    is_early_checkout?: boolean;
  } | null;
  attendance_month?: {
    total_records?: number;
    present_days?: number;
    present_count?: number;
    late_days?: number;
    late_count?: number;
  } | null;
  leaves?: {
    pending_requests?: number;
    approved_requests_this_month?: number;
    approved_days_this_year?: number;
  } | null;
  payroll_summary?: PayrollSummaryBucket[] | null;
}

interface AnalyticsTrendResponse {
  year?: number;
  joining_trends?: Array<{ month: string; joiners_count: number }>;
  attendance_trends?: Array<{
    month: string;
    total_records: number;
    present_count: number;
    late_count: number;
  }>;
  leave_trends?: Array<{
    month: string;
    total_requests: number;
    approved_days: number;
  }>;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatMonthLabel(rawMonth: string): string {
  const parsed = new Date(rawMonth);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString("en-US", { month: "short" });
  }
  return rawMonth.slice(0, 6);
}

export function DashboardPage() {
  const { user } = useAuth();
  const canViewReports = usePermission(PERMISSIONS.REPORT_VIEW);
  const canViewEmployees = usePermission(PERMISSIONS.EMPLOYEE_VIEW);
  const canViewAttendance = usePermission(PERMISSIONS.ATTENDANCE_VIEW_SELF);
  const canViewLeaves = usePermission(PERMISSIONS.LEAVE_VIEW_SELF);

  const {
    data: stats,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.dashboard.stats,
    queryFn: () =>
      getData<DashboardStatsResponse>(API_ENDPOINTS.DASHBOARD.STATS),
  });

  const { data: trends } = useQuery({
    queryKey: QUERY_KEYS.dashboard.trends,
    queryFn: () =>
      getData<AnalyticsTrendResponse>(API_ENDPOINTS.REPORTS.ANALYTICS_TRENDS),
    enabled: canViewReports,
  });

  if (isLoading) {
    return (
      <PageContainer>
        <div className="space-y-2 border-b border-border/70 pb-5">
          <Skeleton className="h-3.5 w-32" />
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <StatCardSkeleton count={4} />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </PageContainer>
    );
  }

  if (isError || !stats) {
    return (
      <ErrorState
        message="Unable to load dashboard analytics right now."
        onRetry={() => void refetch()}
      />
    );
  }

  const firstPayroll = stats.payroll_summary?.[0];
  const isSelfScope = stats.scope === "self";
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const statCards: Array<{
    title: string;
    value: string;
    subtitle: string;
    icon: typeof Users;
    tone: "primary" | "success" | "warning" | "info";
    to: string;
  }> = [
    ...(canViewEmployees && stats.employees
      ? [
          {
            title: "Total Employees",
            value: formatNumber(stats.employees.total_employees ?? 0),
            subtitle: `${formatNumber(stats.employees.active_employees ?? 0)} active · ${formatNumber(stats.employees.inactive_employees ?? 0)} inactive`,
            icon: Users,
            tone: "primary" as const,
            to: ROUTES.EMPLOYEES,
          },
        ]
      : [
          {
            title: "Month Attendance",
            value: formatNumber(
              stats.attendance_month?.present_days ??
                stats.attendance_month?.present_count ??
                0
            ),
            subtitle: `${formatNumber(stats.attendance_month?.total_records ?? 0)} records this month`,
            icon: Clock,
            tone: "primary" as const,
            to: ROUTES.ATTENDANCE,
          },
        ]),
    {
      title: "Attendance Today",
      value: isSelfScope
        ? (stats.attendance_today?.status ?? "Not Marked").replace(/_/g, " ")
        : formatNumber(stats.attendance_today?.present_count ?? 0),
      subtitle: isSelfScope
        ? stats.attendance_today?.is_late
          ? "Marked late today"
          : "Daily attendance status"
        : `${formatNumber(stats.attendance_today?.late_count ?? 0)} late · ${formatNumber(stats.attendance_today?.absent_count ?? 0)} absent`,
      icon: CheckCircle2,
      tone: "success",
      to: ROUTES.ATTENDANCE,
    },
    {
      title: "Pending Leaves",
      value: formatNumber(stats.leaves?.pending_requests ?? 0),
      subtitle: `${formatNumber(stats.leaves?.approved_days_this_year ?? 0)} approved days YTD`,
      icon: CalendarClock,
      tone: "warning",
      to: ROUTES.LEAVES,
    },
    {
      title: firstPayroll ? "Month Net Payroll" : "Payroll",
      value: firstPayroll
        ? formatCurrency(
            Number(firstPayroll.total_net_salary ?? 0),
            firstPayroll.currency
          )
        : "View Payslips",
      subtitle: firstPayroll
        ? `${formatNumber(firstPayroll.employee_count)} employee records (${firstPayroll.currency})`
        : "View salary & payslip records",
      icon: Wallet,
      tone: "info",
      to: ROUTES.PAYROLL,
    },
  ];

  const departments = stats.department_distribution ?? [];
  const joiningTrends = (trends?.joining_trends ?? []).slice(-6);
  const attendanceTrends = (trends?.attendance_trends ?? []).slice(-6);

  return (
    <PageContainer>
      <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-card p-6 shadow-xs lg:flex-row lg:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {todayLabel}
            </span>
            {stats.scope && (
              <StatusBadge
                status="INFO"
                tone="info"
                showDot={false}
                label={`${stats.scope} scope`}
              />
            )}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {getGreeting()}, {user?.full_name || user?.email || "there"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {user?.organization_name
              ? `Workforce, attendance, leave, and payroll overview for ${user.organization_name}.`
              : "Real-time overview of workforce activity, attendance, leaves, and payroll."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canViewAttendance && (
            <Button
              variant="outline"
              size="sm"
              render={<Link to={ROUTES.ATTENDANCE} />}
            >
              <Clock className="size-3.5" />
              Attendance
            </Button>
          )}
          {canViewLeaves && (
            <Button
              variant="outline"
              size="sm"
              render={<Link to={ROUTES.LEAVES} />}
            >
              <CalendarDays className="size-3.5" />
              Leaves
            </Button>
          )}
          {canViewReports && (
            <Button size="sm" render={<Link to={ROUTES.REPORTS} />}>
              <BarChart3 className="size-3.5" />
              Open Reports
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <Link
            key={card.title}
            to={card.to}
            className="block rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
          >
            <StatCard
              title={card.title}
              value={card.value}
              subtitle={card.subtitle}
              icon={card.icon}
              tone={card.tone}
              className="h-full hover:-translate-y-0.5 transition-transform"
            />
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Department Headcount"
          subtitle="Active employee distribution by department"
          isEmpty={departments.length === 0}
          emptyMessage="No department distribution data available."
          actions={
            canViewEmployees ? (
              <Link
                to={ROUTES.DEPARTMENTS}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Departments
                <ArrowRight className="size-3" />
              </Link>
            ) : undefined
          }
        >
          <HorizontalBarList
            colorVar="--chart-1"
            data={departments.map((dept) => ({
              label: dept.department__name || "Unassigned",
              value: dept.employee_count ?? 0,
              secondaryValue: `${formatNumber(dept.employee_count ?? 0)}`,
            }))}
          />
        </ChartContainer>

        {attendanceTrends.length > 0 ? (
          <ChartContainer
            title="Monthly Attendance Activity"
            subtitle="Present vs. late check-ins across recent months"
            legend={[
              { label: "Present records", colorVar: "--chart-1" },
              { label: "Late arrivals", colorVar: "--chart-4" },
            ]}
            actions={
              canViewReports ? (
                <Link
                  to={ROUTES.REPORTS}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Full Report
                  <ArrowRight className="size-3" />
                </Link>
              ) : undefined
            }
          >
            <MonthlyBarChart
              primaryLabel="Present"
              secondaryLabel="Late"
              primaryColorVar="--chart-1"
              secondaryColorVar="--chart-4"
              data={attendanceTrends.map((item) => ({
                label: formatMonthLabel(item.month),
                primary: item.present_count,
                secondary: item.late_count,
              }))}
            />
          </ChartContainer>
        ) : (
          <SectionCard
            title="Monthly Attendance Summary"
            description="Recorded activity for the current month"
            actions={
              <Link
                to={ROUTES.ATTENDANCE}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Open Attendance
                <ArrowRight className="size-3" />
              </Link>
            }
          >
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Total Records</p>
                <p className="tabular-nums mt-1 text-xl font-semibold">
                  {formatNumber(stats.attendance_month?.total_records ?? 0)}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Present</p>
                <p className="tabular-nums mt-1 text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatNumber(
                    stats.attendance_month?.present_days ??
                      stats.attendance_month?.present_count ??
                      0
                  )}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/30 p-3.5">
                <p className="text-xs text-muted-foreground">Late</p>
                <p className="tabular-nums mt-1 text-xl font-semibold text-amber-600 dark:text-amber-400">
                  {formatNumber(
                    stats.attendance_month?.late_days ??
                      stats.attendance_month?.late_count ??
                      0
                  )}
                </p>
              </div>
            </div>
          </SectionCard>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartContainer
          title="Monthly Hiring Trends"
          subtitle={
            trends?.year
              ? `Employee onboarding activity (${trends.year})`
              : "Recent joining velocity"
          }
          isEmpty={joiningTrends.length === 0}
          emptyMessage="No recent joining trend data available for your scope."
          legend={
            joiningTrends.length > 0
              ? [{ label: "New joiners", colorVar: "--chart-2" }]
              : undefined
          }
        >
          <MonthlyBarChart
            primaryLabel="Joined"
            primaryColorVar="--chart-2"
            data={joiningTrends.map((item) => ({
              label: formatMonthLabel(item.month),
              primary: item.joiners_count,
            }))}
          />
        </ChartContainer>

        <SectionCard
          title="Leaves & Payroll Summary"
          description="Operational highlights across leave approvals and payroll"
          actions={
            <Link
              to={ROUTES.PAYROLL}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
            >
              View Payroll
              <ArrowRight className="size-3" />
            </Link>
          }
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border bg-muted/25 p-3.5">
                <p className="text-xs text-muted-foreground">Pending Requests</p>
                <p className="tabular-nums mt-1 text-lg font-semibold">
                  {formatNumber(stats.leaves?.pending_requests ?? 0)}
                </p>
              </div>
              <div className="rounded-lg border bg-muted/25 p-3.5">
                <p className="text-xs text-muted-foreground">
                  Approved Days (YTD)
                </p>
                <p className="tabular-nums mt-1 text-lg font-semibold">
                  {formatNumber(stats.leaves?.approved_days_this_year ?? 0)}
                </p>
              </div>
            </div>

            {stats.payroll_summary && stats.payroll_summary.length > 0 ? (
              <div className="divide-y rounded-lg border">
                {stats.payroll_summary.map((bucket) => (
                  <div
                    key={bucket.currency}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-muted-foreground" />
                      <span className="font-medium">
                        {bucket.currency} ({formatNumber(bucket.employee_count)} records)
                      </span>
                    </div>
                    <div className="tabular-nums text-right">
                      <span className="font-semibold text-foreground">
                        {formatCurrency(
                          Number(bucket.total_net_salary ?? 0),
                          bucket.currency
                        )}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        net
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-dashed px-4 py-3 text-xs text-muted-foreground">
                No payroll cycle summary data available for the current period.
              </p>
            )}
          </div>
        </SectionCard>
      </div>
    </PageContainer>
  );
}
