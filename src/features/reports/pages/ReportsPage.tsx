// src/features/reports/pages/ReportsPage.tsx

import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  CalendarDays,
  Clock,
  Download,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import { API_ENDPOINTS, getApiErrorMessage, getData } from "@/api";
import ChartContainer, {
  HorizontalBarList,
} from "@/components/common/ChartContainer";
import ErrorState from "@/components/common/ErrorState";
import FilterPanel from "@/components/common/FilterPanel";
import { StatCardSkeleton } from "@/components/common/LoadingSkeleton";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast-manager";
import { apiClient } from "@/lib/axios";
import { QUERY_KEYS } from "@/lib/react-query";
import { downloadService } from "@/services/download.service";
import { formatCurrency } from "@/utils/format/currency.util";
import { formatNumber } from "@/utils/format/number.util";

export function ReportsPage() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filterParams = {
    start_date: startDate || undefined,
    end_date: endDate || undefined,
  };

  const empSummaryQuery = useQuery({
    queryKey: [...QUERY_KEYS.reports.all, "emp-summary", filterParams],
    queryFn: () =>
      getData<Record<string, unknown>>(
        API_ENDPOINTS.REPORTS.EMPLOYEES_SUMMARY,
        filterParams
      ),
  });

  const attSummaryQuery = useQuery({
    queryKey: [...QUERY_KEYS.reports.all, "att-summary", filterParams],
    queryFn: () =>
      getData<Record<string, unknown>>(
        API_ENDPOINTS.REPORTS.ATTENDANCE_SUMMARY,
        filterParams
      ),
  });

  const leaveSummaryQuery = useQuery({
    queryKey: [...QUERY_KEYS.reports.all, "leave-summary", filterParams],
    queryFn: () =>
      getData<Record<string, unknown>>(
        API_ENDPOINTS.REPORTS.LEAVES_SUMMARY,
        filterParams
      ),
  });

  const payrollSummaryQuery = useQuery({
    queryKey: [...QUERY_KEYS.reports.all, "payroll-summary", filterParams],
    queryFn: () =>
      getData<Record<string, unknown>>(
        API_ENDPOINTS.REPORTS.PAYROLL_SUMMARY,
        filterParams
      ),
  });

  const exportFile = async (
    url: string,
    format: "csv" | "xlsx",
    prefix: string
  ) => {
    try {
      const response = await apiClient.get(url, {
        params: { ...filterParams, export: format },
        responseType: "blob",
      });
      downloadService.download(
        response.data as Blob,
        `${prefix}-report.${format}`
      );
    } catch (err) {
      toast.add({ title: getApiErrorMessage(err), type: "error" });
    }
  };

  const renderSummaryCards = (
    query: {
      isLoading: boolean;
      isError: boolean;
      data?: Record<string, unknown>;
    },
    exportUrl: string,
    exportPrefix: string
  ) => {
    if (query.isLoading) return <StatCardSkeleton count={4} />;
    if (query.isError || !query.data)
      return <ErrorState message="Failed to load report summary." />;

    const entries = Object.entries(query.data).filter(
      ([, v]) =>
        typeof v === "string" || typeof v === "number" || typeof v === "boolean"
    );

    const listEntries = Object.entries(query.data).filter(([, v]) =>
      Array.isArray(v)
    );

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            {startDate || endDate
              ? `Filtered range: ${startDate || "Start"} to ${endDate || "Today"}`
              : "Showing all available period data"}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => void exportFile(exportUrl, "csv", exportPrefix)}
            >
              <Download className="size-3.5" />
              Export CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => void exportFile(exportUrl, "xlsx", exportPrefix)}
            >
              <Download className="size-3.5" />
              Export Excel
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {entries.map(([key, value]) => {
            const label = key.replace(/_/g, " ");
            const formatted =
              key.includes("salary") ||
              key.includes("pay") ||
              key.includes("deduction")
                ? formatCurrency(Number(value))
                : typeof value === "number"
                  ? formatNumber(value)
                  : String(value);

            return (
              <StatCard
                key={key}
                title={label}
                value={formatted}
                icon={BarChart3}
                tone="primary"
              />
            );
          })}
        </div>

        {listEntries.length > 0 && (
          <div className="grid gap-5 lg:grid-cols-2">
            {listEntries.map(([listKey, items]) => {
              const rows = items as Array<Record<string, unknown>>;
              const chartData = rows
                .map((row, idx) => {
                  const name = String(
                    row.name ??
                      row.department_name ??
                      row.designation_name ??
                      row.leave_type ??
                      row.status ??
                      `Item ${idx + 1}`
                  );
                  const numericVal = Number(
                    row.count ?? row.total ?? row.total_net_salary ?? 0
                  );
                  return {
                    label: name,
                    value: Number.isFinite(numericVal) ? numericVal : 0,
                    secondaryValue: String(
                      row.count ?? row.total ?? row.total_net_salary ?? "0"
                    ),
                  };
                })
                .filter((d) => d.value >= 0);

              return (
                <div key={listKey} className="space-y-4">
                  <ChartContainer
                    title={listKey.replace(/_/g, " ")}
                    subtitle="Breakdown across categories"
                    isEmpty={chartData.length === 0}
                  >
                    <HorizontalBarList
                      data={chartData}
                      colorVar="--chart-1"
                    />
                  </ChartContainer>

                  <SectionCard
                    title={`${listKey.replace(/_/g, " ")} details`}
                    noPadding
                  >
                    <div className="divide-y divide-border/70">
                      {rows.map((row, idx) => (
                        <div
                          key={idx}
                          className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
                        >
                          <span className="font-medium text-foreground">
                            {String(
                              row.name ??
                                row.department_name ??
                                row.designation_name ??
                                row.leave_type ??
                                row.status ??
                                `Item ${idx + 1}`
                            )}
                          </span>
                          <StatusBadge
                            status="INFO"
                            tone="neutral"
                            showDot={false}
                            label={String(
                              row.count ??
                                row.total ??
                                row.total_net_salary ??
                                "0"
                            )}
                          />
                        </div>
                      ))}
                    </div>
                  </SectionCard>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Insights & Exports"
        title="Reports & Analytics"
        description="Analyze workforce, attendance, leave utilization, and payroll metrics with CSV and Excel exports."
      />

      <FilterPanel>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="report-start-date"
              className="text-xs font-medium text-muted-foreground"
            >
              From
            </label>
            <Input
              id="report-start-date"
              type="date"
              className="h-9 w-auto bg-background"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="report-end-date"
              className="text-xs font-medium text-muted-foreground"
            >
              To
            </label>
            <Input
              id="report-end-date"
              type="date"
              className="h-9 w-auto bg-background"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        {(startDate || endDate) && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
          >
            Clear Dates
          </Button>
        )}
      </FilterPanel>

      <Tabs defaultValue="employees" className="space-y-5">
        <TabsList className="h-10 bg-muted/70 p-1">
          <TabsTrigger value="employees" className="gap-1.5">
            <Users className="size-3.5" />
            Employees
          </TabsTrigger>
          <TabsTrigger value="attendance" className="gap-1.5">
            <Clock className="size-3.5" />
            Attendance
          </TabsTrigger>
          <TabsTrigger value="leaves" className="gap-1.5">
            <CalendarDays className="size-3.5" />
            Leaves
          </TabsTrigger>
          <TabsTrigger value="payroll" className="gap-1.5">
            <Wallet className="size-3.5" />
            Payroll
          </TabsTrigger>
        </TabsList>

        <TabsContent value="employees">
          {renderSummaryCards(
            empSummaryQuery,
            API_ENDPOINTS.REPORTS.EMPLOYEES_DIRECTORY,
            "employees"
          )}
        </TabsContent>
        <TabsContent value="attendance">
          {renderSummaryCards(
            attSummaryQuery,
            API_ENDPOINTS.REPORTS.ATTENDANCE_SUMMARY,
            "attendance-summary"
          )}
        </TabsContent>
        <TabsContent value="leaves">
          {renderSummaryCards(
            leaveSummaryQuery,
            API_ENDPOINTS.REPORTS.LEAVES_SUMMARY,
            "leave-summary"
          )}
        </TabsContent>
        <TabsContent value="payroll">
          {renderSummaryCards(
            payrollSummaryQuery,
            API_ENDPOINTS.REPORTS.PAYROLL_SUMMARY,
            "payroll-summary"
          )}
        </TabsContent>
      </Tabs>
    </PageContainer>
  );
}
