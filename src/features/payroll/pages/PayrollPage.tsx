// src/features/payroll/pages/PayrollPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Banknote,
  CalendarRange,
  Download,
  FileText,
  Layers,
  Plus,
  Wallet,
} from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  getApiErrorMessage,
  getPaginated,
  postData,
} from "@/api";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { ConfirmDialog } from "@/components/feedback";
import { SubmitButton } from "@/components/forms";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast-manager";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { useAuth, usePermission } from "@/features/auth";
import { apiClient } from "@/lib/axios";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";
import { downloadService } from "@/services/download.service";
import { formatCurrency } from "@/utils/format/currency.util";

interface SalaryStructureItem {
  uuid: string;
  organization: string;
  name: string;
  currency: string;
  basic_salary: string;
  hra: string;
  other_allowances: string;
  other_deductions: string;
  is_active: boolean;
}

interface EmployeeSalaryItem {
  uuid: string;
  employee_code: string;
  employee_name: string;
  salary_structure_name: string;
  currency: string;
  basic_salary: string;
  hra: string;
  other_allowances: string;
  other_deductions: string;
  effective_from: string;
  effective_to: string | null;
  is_active: boolean;
}

interface PayrollPeriodItem {
  uuid: string;
  month: number;
  year: number;
  status: string;
  status_display: string;
}

interface PayrollRecordItem {
  uuid: string;
  employee_code: string;
  employee_name: string;
  period_month: number;
  period_year: number;
  currency: string;
  gross_salary: string;
  other_deductions: string;
  net_salary: string;
  payment_status: string;
  payslip_uuid: string | null;
}

interface PayslipItem {
  uuid: string;
  payslip_number: string;
  employee_code: string;
  employee_name: string;
  period_month: number;
  period_year: number;
  currency: string;
  gross_salary: string;
  net_salary: string;
  payment_status: string;
}

interface EmployeeOption {
  uuid: string;
  employee_code: string;
  full_name: string;
}

export function PayrollPage() {
  const { user } = useAuth();
  const canViewAll = usePermission(PERMISSIONS.PAYROLL_VIEW_ALL);
  const canManage = usePermission(PERMISSIONS.PAYROLL_MANAGE);

  const [recordsPage, setRecordsPage] = useState(1);
  const [payslipsPage, setPayslipsPage] = useState(1);

  const [structOpen, setStructOpen] = useState(false);
  const [structForm, setStructForm] = useState({
    organization: "",
    name: "",
    currency: "INR",
    basic_salary: "50000.00",
    hra: "10000.00",
    other_allowances: "5000.00",
    other_deductions: "2000.00",
  });

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignForm, setAssignForm] = useState({
    employee: "",
    salary_structure: "",
    effective_from: new Date().toISOString().slice(0, 10),
  });

  const [periodOpen, setPeriodOpen] = useState(false);
  const [periodForm, setPeriodForm] = useState({
    organization: "",
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  const [periodAction, setPeriodAction] = useState<{
    period: PayrollPeriodItem;
    type: "calculate" | "recalculate" | "approve" | "mark_paid" | "cancel";
  } | null>(null);

  const structuresQuery = useQuery({
    queryKey: QUERY_KEYS.payroll.structures,
    queryFn: () =>
      getPaginated<SalaryStructureItem>(
        API_ENDPOINTS.PAYROLL.SALARY_STRUCTURES,
        { page_size: 50 }
      ),
    enabled: canViewAll,
  });

  const salariesQuery = useQuery({
    queryKey: QUERY_KEYS.payroll.salaries,
    queryFn: () =>
      getPaginated<EmployeeSalaryItem>(
        API_ENDPOINTS.PAYROLL.EMPLOYEE_SALARIES,
        { page_size: 50 }
      ),
  });

  const periodsQuery = useQuery({
    queryKey: QUERY_KEYS.payroll.periods,
    queryFn: () =>
      getPaginated<PayrollPeriodItem>(API_ENDPOINTS.PAYROLL.PERIODS, {
        page_size: 24,
      }),
    enabled: canViewAll,
  });

  const recordsQuery = useQuery({
    queryKey: [...QUERY_KEYS.payroll.records, recordsPage],
    queryFn: () =>
      getPaginated<PayrollRecordItem>(API_ENDPOINTS.PAYROLL.RECORDS, {
        page: recordsPage,
      }),
  });

  const payslipsQuery = useQuery({
    queryKey: [...QUERY_KEYS.payroll.payslips, payslipsPage],
    queryFn: () =>
      getPaginated<PayslipItem>(API_ENDPOINTS.PAYROLL.PAYSLIPS, {
        page: payslipsPage,
      }),
  });

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees.all, "payroll-options"],
    queryFn: () =>
      getPaginated<EmployeeOption>(API_ENDPOINTS.EMPLOYEES.LIST, {
        page_size: 100,
      }),
    enabled: canManage,
  });

  const createStructureMutation = useMutation({
    mutationFn: () =>
      postData(API_ENDPOINTS.PAYROLL.SALARY_STRUCTURES, {
        ...structForm,
        organization: structForm.organization || user?.organization_uuid || "",
      }),
    onSuccess: () => {
      toast.add({ title: "Salary structure created", type: "success" });
      setStructOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.structures,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const assignSalaryMutation = useMutation({
    mutationFn: () =>
      postData(API_ENDPOINTS.PAYROLL.EMPLOYEE_SALARIES, assignForm),
    onSuccess: () => {
      toast.add({ title: "Salary assigned to employee", type: "success" });
      setAssignOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.salaries,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const createPeriodMutation = useMutation({
    mutationFn: () =>
      postData(API_ENDPOINTS.PAYROLL.PERIODS, {
        organization: periodForm.organization || user?.organization_uuid || "",
        month: Number(periodForm.month),
        year: Number(periodForm.year),
      }),
    onSuccess: () => {
      toast.add({ title: "Payroll period created", type: "success" });
      setPeriodOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.periods,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const runPeriodActionMutation = useMutation({
    mutationFn: () => {
      if (!periodAction) {
        return Promise.reject(new Error("Missing payroll period"));
      }
      const { uuid } = periodAction.period;
      switch (periodAction.type) {
        case "calculate":
          return postData(API_ENDPOINTS.PAYROLL.CALCULATE(uuid));
        case "recalculate":
          return postData(API_ENDPOINTS.PAYROLL.RECALCULATE(uuid));
        case "approve":
          return postData(API_ENDPOINTS.PAYROLL.APPROVE(uuid));
        case "mark_paid":
          return postData(API_ENDPOINTS.PAYROLL.MARK_PAID(uuid));
        case "cancel":
          return postData(API_ENDPOINTS.PAYROLL.CANCEL(uuid));
      }
    },
    onSuccess: () => {
      toast.add({ title: "Payroll period updated", type: "success" });
      setPeriodAction(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.periods,
      });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.records,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const generatePayslipMutation = useMutation({
    mutationFn: (recordUuid: string) =>
      postData(API_ENDPOINTS.PAYROLL.PAYSLIP_GENERATE(recordUuid)),
    onSuccess: () => {
      toast.add({ title: "Payslip generated", type: "success" });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.records,
      });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.payroll.payslips,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const handleDownloadPayslip = async (
    payslipUuid: string,
    filename: string
  ) => {
    try {
      const response = await apiClient.get(
        API_ENDPOINTS.PAYROLL.PAYSLIP_DOWNLOAD(payslipUuid),
        {
          responseType: "blob",
        }
      );
      downloadService.download(response.data as Blob, filename);
    } catch (err) {
      toast.add({ title: getApiErrorMessage(err), type: "error" });
    }
  };

  const recordItems = recordsQuery.data?.items ?? [];
  const totalRecords =
    recordsQuery.data?.pagination?.total_items ?? recordItems.length;
  const totalPayslips =
    payslipsQuery.data?.pagination?.total_items ??
    payslipsQuery.data?.items?.length ??
    0;
  const activeSalaryCount = (salariesQuery.data?.items ?? []).filter(
    (s) => s.is_active
  ).length;

  const recordColumns: DataTableColumn<PayrollRecordItem>[] = [
    {
      key: "emp",
      header: "Employee",
      render: (r) => (
        <div>
          <p className="font-medium text-foreground">{r.employee_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {r.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "period",
      header: "Period",
      render: (r) => (
        <span className="tabular-nums text-xs font-medium text-foreground">
          {String(r.period_month).padStart(2, "0")}/{r.period_year}
        </span>
      ),
    },
    {
      key: "gross",
      header: "Gross",
      className: "text-right",
      render: (r) => (
        <span className="tabular-nums text-foreground">
          {formatCurrency(Number(r.gross_salary), r.currency)}
        </span>
      ),
    },
    {
      key: "deductions",
      header: "Deductions",
      className: "text-right",
      render: (r) => (
        <span className="tabular-nums text-muted-foreground">
          {formatCurrency(Number(r.other_deductions), r.currency)}
        </span>
      ),
    },
    {
      key: "net",
      header: "Net Pay",
      className: "text-right",
      render: (r) => (
        <span className="tabular-nums font-semibold text-foreground">
          {formatCurrency(Number(r.net_salary), r.currency)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Payment",
      render: (r) => <StatusBadge status={r.payment_status} />,
    },
    {
      key: "actions",
      header: "Payslip",
      className: "text-right",
      render: (r) => (
        <div className="flex justify-end">
          {r.payslip_uuid ? (
            <Button
              size="xs"
              variant="outline"
              onClick={() =>
                void handleDownloadPayslip(
                  r.payslip_uuid!,
                  `payslip-${r.employee_code}-${r.period_year}-${r.period_month}.pdf`
                )
              }
            >
              <Download className="size-3.5" />
              PDF
            </Button>
          ) : canManage ? (
            <Button
              size="xs"
              variant="secondary"
              disabled={generatePayslipMutation.isPending}
              onClick={() => generatePayslipMutation.mutate(r.uuid)}
            >
              Generate
            </Button>
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          )}
        </div>
      ),
    },
  ];

  const periodColumns: DataTableColumn<PayrollPeriodItem>[] = [
    {
      key: "period",
      header: "Month / Year",
      render: (p) => (
        <span className="tabular-nums font-medium text-foreground">
          {String(p.month).padStart(2, "0")} / {p.year}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (p) => (
        <StatusBadge
          status={p.status}
          label={p.status_display || p.status}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Workflow Actions",
            className: "text-right",
            render: (p: PayrollPeriodItem) => (
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {p.status === "DRAFT" && (
                  <Button
                    size="xs"
                    onClick={() =>
                      setPeriodAction({ period: p, type: "calculate" })
                    }
                  >
                    Calculate
                  </Button>
                )}
                {p.status === "CALCULATED" && (
                  <>
                    <Button
                      size="xs"
                      variant="outline"
                      onClick={() =>
                        setPeriodAction({ period: p, type: "recalculate" })
                      }
                    >
                      Recalculate
                    </Button>
                    <Button
                      size="xs"
                      onClick={() =>
                        setPeriodAction({ period: p, type: "approve" })
                      }
                    >
                      Approve
                    </Button>
                  </>
                )}
                {p.status === "APPROVED" && (
                  <Button
                    size="xs"
                    onClick={() =>
                      setPeriodAction({ period: p, type: "mark_paid" })
                    }
                  >
                    Mark Paid
                  </Button>
                )}
                {(p.status === "DRAFT" || p.status === "CALCULATED") && (
                  <Button
                    size="xs"
                    variant="destructive"
                    onClick={() =>
                      setPeriodAction({ period: p, type: "cancel" })
                    }
                  >
                    Cancel
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const payslipColumns: DataTableColumn<PayslipItem>[] = [
    {
      key: "num",
      header: "Payslip #",
      render: (p) => (
        <span className="tabular-nums rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
          {p.payslip_number}
        </span>
      ),
    },
    {
      key: "emp",
      header: "Employee",
      render: (p) => (
        <div>
          <p className="font-medium text-foreground">{p.employee_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {p.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "period",
      header: "Period",
      render: (p) => (
        <span className="tabular-nums text-xs text-foreground">
          {String(p.period_month).padStart(2, "0")}/{p.period_year}
        </span>
      ),
    },
    {
      key: "net",
      header: "Net Pay",
      className: "text-right",
      render: (p) => (
        <span className="tabular-nums font-semibold text-foreground">
          {formatCurrency(Number(p.net_salary), p.currency)}
        </span>
      ),
    },
    {
      key: "download",
      header: "Download",
      className: "text-right",
      render: (p) => (
        <div className="flex justify-end">
          <Button
            size="xs"
            variant="outline"
            onClick={() =>
              void handleDownloadPayslip(p.uuid, `${p.payslip_number}.pdf`)
            }
          >
            <Download className="size-3.5" />
            Download PDF
          </Button>
        </div>
      ),
    },
  ];

  const salaryColumns: DataTableColumn<EmployeeSalaryItem>[] = [
    {
      key: "emp",
      header: "Employee",
      render: (s) => (
        <div>
          <p className="font-medium text-foreground">{s.employee_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {s.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "struct",
      header: "Structure",
      render: (s) => (
        <span className="font-medium text-foreground">
          {s.salary_structure_name}
        </span>
      ),
    },
    {
      key: "basic",
      header: "Basic",
      className: "text-right",
      render: (s) => (
        <span className="tabular-nums font-medium text-foreground">
          {formatCurrency(Number(s.basic_salary), s.currency)}
        </span>
      ),
    },
    {
      key: "from",
      header: "Effective From",
      render: (s) => (
        <span className="tabular-nums text-xs text-muted-foreground">
          {s.effective_from}
        </span>
      ),
    },
    {
      key: "active",
      header: "Status",
      render: (s) => (
        <StatusBadge
          status={s.is_active ? "ACTIVE" : "INACTIVE"}
          label={s.is_active ? "Active" : "Closed"}
        />
      ),
    },
  ];

  const structureColumns: DataTableColumn<SalaryStructureItem>[] = [
    {
      key: "name",
      header: "Structure",
      render: (s) => (
        <span className="font-medium text-foreground">{s.name}</span>
      ),
    },
    {
      key: "cur",
      header: "Currency",
      render: (s) => (
        <span className="rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium">
          {s.currency}
        </span>
      ),
    },
    {
      key: "basic",
      header: "Basic",
      className: "text-right",
      render: (s) => (
        <span className="tabular-nums">
          {formatCurrency(Number(s.basic_salary), s.currency)}
        </span>
      ),
    },
    {
      key: "hra",
      header: "HRA",
      className: "text-right",
      render: (s) => (
        <span className="tabular-nums">
          {formatCurrency(Number(s.hra), s.currency)}
        </span>
      ),
    },
    {
      key: "allow",
      header: "Allowances",
      className: "text-right",
      render: (s) => (
        <span className="tabular-nums">
          {formatCurrency(Number(s.other_allowances), s.currency)}
        </span>
      ),
    },
    {
      key: "ded",
      header: "Deductions",
      className: "text-right",
      render: (s) => (
        <span className="tabular-nums text-muted-foreground">
          {formatCurrency(Number(s.other_deductions), s.currency)}
        </span>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Finance & Compensation"
        title="Payroll & Payslips"
        description="Manage salary structures, employee compensations, monthly payroll runs, and payslips."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Payroll Records"
          value={totalRecords}
          subtitle="Total processed entries"
          icon={Wallet}
          tone="primary"
        />
        <StatCard
          title="Generated Payslips"
          value={totalPayslips}
          subtitle="Available for PDF download"
          icon={FileText}
          tone="success"
        />
        <StatCard
          title="Active Compensation"
          value={activeSalaryCount}
          subtitle="Assigned employee salaries"
          icon={Banknote}
          tone="info"
        />
      </div>

      <Tabs defaultValue="records" className="space-y-5">
        <TabsList className="h-auto flex-wrap bg-muted/70 p-1">
          <TabsTrigger value="records" className="gap-1.5">
            <Wallet className="size-3.5" />
            Payroll Records
          </TabsTrigger>
          <TabsTrigger value="payslips" className="gap-1.5">
            <FileText className="size-3.5" />
            Payslips
          </TabsTrigger>
          <TabsTrigger value="salaries" className="gap-1.5">
            <Banknote className="size-3.5" />
            Employee Salaries
          </TabsTrigger>
          {canViewAll && (
            <TabsTrigger value="periods" className="gap-1.5">
              <CalendarRange className="size-3.5" />
              Payroll Periods
            </TabsTrigger>
          )}
          {canViewAll && (
            <TabsTrigger value="structures" className="gap-1.5">
              <Layers className="size-3.5" />
              Salary Structures
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="records">
          <DataTable
            columns={recordColumns}
            data={recordItems}
            rowKey={(r) => r.uuid}
            isLoading={recordsQuery.isLoading}
            isError={recordsQuery.isError}
            pagination={recordsQuery.data?.pagination}
            onPageChange={setRecordsPage}
          />
        </TabsContent>

        <TabsContent value="payslips">
          <DataTable
            columns={payslipColumns}
            data={payslipsQuery.data?.items ?? []}
            rowKey={(p) => p.uuid}
            isLoading={payslipsQuery.isLoading}
            isError={payslipsQuery.isError}
            pagination={payslipsQuery.data?.pagination}
            onPageChange={setPayslipsPage}
          />
        </TabsContent>

        <TabsContent value="salaries" className="space-y-4">
          {canManage && (
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  setAssignForm({
                    employee: employeesQuery.data?.items[0]?.uuid ?? "",
                    salary_structure: structuresQuery.data?.items[0]?.uuid ?? "",
                    effective_from: new Date().toISOString().slice(0, 10),
                  });
                  setAssignOpen(true);
                }}
              >
                <Plus className="size-4" />
                Assign Salary
              </Button>
            </div>
          )}
          <DataTable
            columns={salaryColumns}
            data={salariesQuery.data?.items ?? []}
            rowKey={(s) => s.uuid}
            isLoading={salariesQuery.isLoading}
            isError={salariesQuery.isError}
          />
        </TabsContent>

        {canViewAll && (
          <TabsContent value="periods" className="space-y-4">
            {canManage && (
              <div className="flex justify-end">
                <Button size="sm" onClick={() => setPeriodOpen(true)}>
                  <Plus className="size-4" />
                  New Payroll Period
                </Button>
              </div>
            )}
            <DataTable
              columns={periodColumns}
              data={periodsQuery.data?.items ?? []}
              rowKey={(p) => p.uuid}
              isLoading={periodsQuery.isLoading}
              isError={periodsQuery.isError}
            />
          </TabsContent>
        )}

        {canViewAll && (
          <TabsContent value="structures" className="space-y-4">
            {canManage && (
              <div className="flex justify-end">
                <Button size="sm" onClick={() => setStructOpen(true)}>
                  <Plus className="size-4" />
                  New Salary Structure
                </Button>
              </div>
            )}
            <DataTable
              columns={structureColumns}
              data={structuresQuery.data?.items ?? []}
              rowKey={(s) => s.uuid}
              isLoading={structuresQuery.isLoading}
              isError={structuresQuery.isError}
            />
          </TabsContent>
        )}
      </Tabs>

      <Dialog open={structOpen} onOpenChange={setStructOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Salary Structure</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              createStructureMutation.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="struct-name">Name</Label>
                <Input
                  id="struct-name"
                  required
                  value={structForm.name}
                  onChange={(e) =>
                    setStructForm({ ...structForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="struct-currency">Currency</Label>
                <Input
                  id="struct-currency"
                  required
                  maxLength={3}
                  value={structForm.currency}
                  onChange={(e) =>
                    setStructForm({
                      ...structForm,
                      currency: e.target.value.toUpperCase(),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="struct-basic">Basic Salary</Label>
                <Input
                  id="struct-basic"
                  type="number"
                  step="0.01"
                  required
                  value={structForm.basic_salary}
                  onChange={(e) =>
                    setStructForm({
                      ...structForm,
                      basic_salary: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="struct-hra">HRA</Label>
                <Input
                  id="struct-hra"
                  type="number"
                  step="0.01"
                  value={structForm.hra}
                  onChange={(e) =>
                    setStructForm({ ...structForm, hra: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="struct-allow">Other Allowances</Label>
                <Input
                  id="struct-allow"
                  type="number"
                  step="0.01"
                  value={structForm.other_allowances}
                  onChange={(e) =>
                    setStructForm({
                      ...structForm,
                      other_allowances: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="struct-ded">Other Deductions</Label>
                <Input
                  id="struct-ded"
                  type="number"
                  step="0.01"
                  value={structForm.other_deductions}
                  onChange={(e) =>
                    setStructForm({
                      ...structForm,
                      other_deductions: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStructOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={createStructureMutation.isPending}>
                Create
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Employee Salary</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              assignSalaryMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="assign-emp">Employee</Label>
              <select
                id="assign-emp"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={assignForm.employee}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, employee: e.target.value })
                }
                required
              >
                <option value="">Select employee</option>
                {(employeesQuery.data?.items ?? []).map((emp) => (
                  <option key={emp.uuid} value={emp.uuid}>
                    {emp.employee_code} - {emp.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assign-struct">Salary Structure</Label>
              <select
                id="assign-struct"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={assignForm.salary_structure}
                onChange={(e) =>
                  setAssignForm({
                    ...assignForm,
                    salary_structure: e.target.value,
                  })
                }
                required
              >
                <option value="">Select structure</option>
                {(structuresQuery.data?.items ?? []).map((s) => (
                  <option key={s.uuid} value={s.uuid}>
                    {s.name} ({s.currency})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="assign-from">Effective From</Label>
              <Input
                id="assign-from"
                type="date"
                required
                value={assignForm.effective_from}
                onChange={(e) =>
                  setAssignForm({
                    ...assignForm,
                    effective_from: e.target.value,
                  })
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAssignOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={assignSalaryMutation.isPending}>
                Assign
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={periodOpen} onOpenChange={setPeriodOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Payroll Period</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              createPeriodMutation.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="period-month">Month (1-12)</Label>
                <Input
                  id="period-month"
                  type="number"
                  min={1}
                  max={12}
                  required
                  value={periodForm.month}
                  onChange={(e) =>
                    setPeriodForm({
                      ...periodForm,
                      month: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="period-year">Year</Label>
                <Input
                  id="period-year"
                  type="number"
                  min={2000}
                  max={9999}
                  required
                  value={periodForm.year}
                  onChange={(e) =>
                    setPeriodForm({
                      ...periodForm,
                      year: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPeriodOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={createPeriodMutation.isPending}
                loadingLabel="Creating..."
              >
                Create
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(periodAction)}
        onOpenChange={(open) => !open && setPeriodAction(null)}
        title={`Confirm ${periodAction?.type.replace("_", " ") ?? ""}`}
        description={
          periodAction
            ? `Run ${periodAction.type.replace("_", " ")} for payroll period ${periodAction.period.month}/${periodAction.period.year}?`
            : undefined
        }
        confirmVariant={
          periodAction?.type === "cancel" ? "destructive" : "default"
        }
        isPending={runPeriodActionMutation.isPending}
        onConfirm={() =>
          runPeriodActionMutation.mutateAsync().then(() => undefined)
        }
      />
    </PageContainer>
  );
}
