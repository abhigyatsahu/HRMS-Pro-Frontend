// src/features/attendance/pages/AttendancePage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Clock,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  Settings2,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  deleteData,
  getApiErrorMessage,
  getPaginated,
  patchData,
  postData,
} from "@/api";
import FilterPanel from "@/components/common/FilterPanel";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { DeleteDialog } from "@/components/feedback";
import { SearchInput, SubmitButton } from "@/components/forms";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { USER_ROLES } from "@/constants/roles.constants";
import { useAuth, usePermission } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface AttendanceRecord {
  uuid: string;
  employee: { uuid: string; employee_code: string; full_name: string };
  attendance_date: string;
  shift?: { uuid: string; name: string } | null;
  check_in: string | null;
  check_out: string | null;
  status: string;
  work_duration: string | null;
  is_late: boolean;
  is_early_checkout: boolean;
  remarks: string;
}

interface ShiftItem {
  uuid: string;
  organization_uuid: string;
  organization_name?: string;
  name: string;
  code: string;
  start_time: string;
  end_time: string;
  grace_period_minutes: number;
  is_overnight: boolean;
  is_active: boolean;
}

interface AttendanceConfigItem {
  uuid: string;
  organization_uuid: string;
  organization_name?: string;
  timezone: string;
  working_days: string[];
  default_shift_uuid: string;
  default_shift_name?: string;
  is_active: boolean;
}

interface EmployeeOption {
  uuid: string;
  user_uuid?: string | null;
  employee_code: string;
  full_name: string;
}

interface OrganizationOption {
  uuid: string;
  name: string;
}

const ATTENDANCE_STATUSES = [
  "PRESENT",
  "ABSENT",
  "HALF_DAY",
  "ON_LEAVE",
  "HOLIDAY",
  "WEEK_OFF",
  "WORK_FROM_HOME",
];

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;

export function AttendancePage() {
  const { user } = useAuth();
  const canManage = usePermission(PERMISSIONS.ATTENDANCE_MANAGE);
  const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

  const [activeTab, setActiveTab] = useState("logs");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const [manualOpen, setManualOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    employee: "",
    attendance_date: new Date().toISOString().slice(0, 10),
    status: "PRESENT",
    remarks: "",
  });

  const [shiftOpen, setShiftOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftItem | null>(null);
  const [shiftForm, setShiftForm] = useState({
    organization_uuid: "",
    name: "",
    code: "",
    start_time: "09:00:00",
    end_time: "18:00:00",
    grace_period_minutes: 15,
    is_active: true,
  });
  const [deleteShiftTarget, setDeleteShiftTarget] = useState<ShiftItem | null>(
    null
  );

  const [configOpen, setConfigOpen] = useState(false);
  const [editingConfig, setEditingConfig] =
    useState<AttendanceConfigItem | null>(null);
  const [configForm, setConfigForm] = useState({
    organization_uuid: "",
    timezone: "Asia/Kolkata",
    working_days: ["MON", "TUE", "WED", "THU", "FRI"] as string[],
    default_shift_uuid: "",
    is_active: true,
  });

  const [deleteTarget, setDeleteTarget] = useState<AttendanceRecord | null>(
    null
  );
  const [selectedPunchEmployee, setSelectedPunchEmployee] = useState("");

  const logsQuery = useQuery({
    queryKey: [
      ...QUERY_KEYS.attendance.all,
      page,
      search,
      statusFilter,
      dateFilter,
    ],
    queryFn: () =>
      getPaginated<AttendanceRecord>(API_ENDPOINTS.ATTENDANCE.LIST, {
        page,
        search: search || undefined,
        status: statusFilter || undefined,
        date: dateFilter || undefined,
      }),
  });

  const shiftsQuery = useQuery({
    queryKey: QUERY_KEYS.attendance.shifts,
    queryFn: () =>
      getPaginated<ShiftItem>(API_ENDPOINTS.ATTENDANCE.SHIFTS, {
        page_size: 50,
      }),
  });

  const configQuery = useQuery({
    queryKey: QUERY_KEYS.attendance.config,
    queryFn: () =>
      getPaginated<AttendanceConfigItem>(API_ENDPOINTS.ATTENDANCE.CONFIG, {
        page_size: 50,
      }),
  });

  const orgsQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.all, "attendance-options"],
    queryFn: () =>
      getPaginated<OrganizationOption>(API_ENDPOINTS.ORGANIZATIONS.LIST, {
        page_size: 100,
      }),
    enabled: isSuperAdmin,
  });

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees.all, "attendance-options"],
    queryFn: () =>
      getPaginated<EmployeeOption>(API_ENDPOINTS.EMPLOYEES.LIST, {
        page_size: 100,
      }),
  });

  const myEmployee = (employeesQuery.data?.items ?? []).find(
    (emp) => emp.user_uuid && emp.user_uuid === user?.uuid
  );
  const punchEmployeeUuid =
    myEmployee?.uuid ??
    selectedPunchEmployee ??
    (canManage ? employeesQuery.data?.items[0]?.uuid ?? "" : "");

  const hasActiveConfig = (configQuery.data?.items ?? []).some(
    (cfg) => cfg.is_active
  );

  const checkInMutation = useMutation({
    mutationFn: (empUuid: string) =>
      postData(API_ENDPOINTS.ATTENDANCE.CHECK_IN, { employee: empUuid }),
    onSuccess: () => {
      toast.add({ title: "Checked in successfully", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.attendance.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const checkOutMutation = useMutation({
    mutationFn: (empUuid: string) =>
      postData(API_ENDPOINTS.ATTENDANCE.CHECK_OUT, { employee: empUuid }),
    onSuccess: () => {
      toast.add({ title: "Checked out successfully", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.attendance.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const manualCreateMutation = useMutation({
    mutationFn: () => postData(API_ENDPOINTS.ATTENDANCE.LIST, manualForm),
    onSuccess: () => {
      toast.add({ title: "Attendance recorded", type: "success" });
      setManualOpen(false);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.attendance.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const saveShiftMutation = useMutation({
    mutationFn: () => {
      const payload = {
        name: shiftForm.name,
        code: shiftForm.code,
        start_time: shiftForm.start_time,
        end_time: shiftForm.end_time,
        grace_period_minutes: Number(shiftForm.grace_period_minutes),
        is_active: shiftForm.is_active,
        ...(shiftForm.organization_uuid || user?.organization_uuid
          ? {
              organization_uuid:
                shiftForm.organization_uuid || user?.organization_uuid || "",
            }
          : {}),
      };
      return editingShift
        ? patchData(
            API_ENDPOINTS.ATTENDANCE.SHIFT_DETAIL(editingShift.uuid),
            payload
          )
        : postData(API_ENDPOINTS.ATTENDANCE.SHIFTS, payload);
    },
    onSuccess: () => {
      toast.add({
        title: editingShift
          ? "Shift updated successfully"
          : "Shift created successfully",
        type: "success",
      });
      setShiftOpen(false);
      setEditingShift(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.attendance.shifts,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteShiftMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.ATTENDANCE.SHIFT_DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Shift deleted", type: "success" });
      setDeleteShiftTarget(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.attendance.shifts,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const saveConfigMutation = useMutation({
    mutationFn: () => {
      const payload = {
        timezone: configForm.timezone,
        working_days: configForm.working_days,
        default_shift_uuid: configForm.default_shift_uuid,
        is_active: configForm.is_active,
        ...(configForm.organization_uuid || user?.organization_uuid
          ? {
              organization_uuid:
                configForm.organization_uuid || user?.organization_uuid || "",
            }
          : {}),
      };
      return editingConfig
        ? patchData(
            API_ENDPOINTS.ATTENDANCE.CONFIG_DETAIL(editingConfig.uuid),
            payload
          )
        : postData(API_ENDPOINTS.ATTENDANCE.CONFIG, payload);
    },
    onSuccess: () => {
      toast.add({
        title: "Attendance configuration saved",
        type: "success",
      });
      setConfigOpen(false);
      setEditingConfig(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.attendance.config,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.ATTENDANCE.DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Attendance deleted", type: "success" });
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.attendance.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const openCreateShift = () => {
    setEditingShift(null);
    setShiftForm({
      organization_uuid:
        user?.organization_uuid ?? orgsQuery.data?.items[0]?.uuid ?? "",
      name: "",
      code: "",
      start_time: "09:00:00",
      end_time: "18:00:00",
      grace_period_minutes: 15,
      is_active: true,
    });
    setShiftOpen(true);
  };

  const openEditShift = (shift: ShiftItem) => {
    setEditingShift(shift);
    setShiftForm({
      organization_uuid: shift.organization_uuid,
      name: shift.name,
      code: shift.code,
      start_time: shift.start_time,
      end_time: shift.end_time,
      grace_period_minutes: shift.grace_period_minutes,
      is_active: shift.is_active,
    });
    setShiftOpen(true);
  };

  const openCreateConfig = () => {
    setEditingConfig(null);
    setConfigForm({
      organization_uuid:
        user?.organization_uuid ?? orgsQuery.data?.items[0]?.uuid ?? "",
      timezone: "Asia/Kolkata",
      working_days: ["MON", "TUE", "WED", "THU", "FRI"],
      default_shift_uuid: shiftsQuery.data?.items[0]?.uuid ?? "",
      is_active: true,
    });
    setConfigOpen(true);
  };

  const openEditConfig = (cfg: AttendanceConfigItem) => {
    setEditingConfig(cfg);
    setConfigForm({
      organization_uuid: cfg.organization_uuid,
      timezone: cfg.timezone,
      working_days: cfg.working_days,
      default_shift_uuid: cfg.default_shift_uuid,
      is_active: cfg.is_active,
    });
    setConfigOpen(true);
  };

  const toggleWeekday = (day: string) => {
    setConfigForm((prev) => ({
      ...prev,
      working_days: prev.working_days.includes(day)
        ? prev.working_days.filter((d) => d !== day)
        : [...prev.working_days, day],
    }));
  };

  const formatTime = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  const columns: DataTableColumn<AttendanceRecord>[] = [
    {
      key: "emp",
      header: "Employee",
      render: (r) => (
        <div>
          <p className="font-medium text-foreground">{r.employee.full_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {r.employee.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (r) => (
        <span className="tabular-nums text-xs font-medium text-foreground">
          {r.attendance_date}
        </span>
      ),
    },
    {
      key: "shift",
      header: "Shift",
      render: (r) => (
        <span className="text-xs text-muted-foreground">
          {r.shift?.name ?? "-"}
        </span>
      ),
    },
    {
      key: "in",
      header: "Check In",
      render: (r) => (
        <span className="tabular-nums text-xs font-medium text-foreground">
          {formatTime(r.check_in)}
        </span>
      ),
    },
    {
      key: "out",
      header: "Check Out",
      render: (r) => (
        <span className="tabular-nums text-xs font-medium text-foreground">
          {formatTime(r.check_out)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={r.status} />
          {r.is_late && (
            <StatusBadge status="LATE" tone="warning" label="Late" />
          )}
          {r.is_early_checkout && (
            <StatusBadge
              status="EARLY_CHECKOUT"
              tone="warning"
              label="Early out"
            />
          )}
        </div>
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (r: AttendanceRecord) => (
              <div className="flex justify-end">
                <Button
                  size="xs"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete attendance record"
                  onClick={() => setDeleteTarget(r)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const shiftColumns: DataTableColumn<ShiftItem>[] = [
    {
      key: "name",
      header: "Shift",
      render: (s) => (
        <span className="font-medium text-foreground">{s.name}</span>
      ),
    },
    {
      key: "code",
      header: "Code",
      render: (s) => (
        <span className="rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium">
          {s.code}
        </span>
      ),
    },
    {
      key: "window",
      header: "Window",
      render: (s) => (
        <span className="tabular-nums text-xs font-medium text-foreground">
          {s.start_time} – {s.end_time}
        </span>
      ),
    },
    {
      key: "grace",
      header: "Grace (mins)",
      render: (s) => (
        <span className="tabular-nums text-xs text-muted-foreground">
          {s.grace_period_minutes} min
        </span>
      ),
    },
    {
      key: "overnight",
      header: "Overnight",
      render: (s) => (
        <span className="text-xs text-muted-foreground">
          {s.is_overnight ? "Yes" : "No"}
        </span>
      ),
    },
    {
      key: "active",
      header: "Status",
      render: (s) => (
        <StatusBadge
          status={s.is_active ? "ACTIVE" : "INACTIVE"}
          label={s.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (s: ShiftItem) => (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => openEditShift(s)}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete shift"
                  onClick={() => setDeleteShiftTarget(s)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const configColumns: DataTableColumn<AttendanceConfigItem>[] = [
    {
      key: "org",
      header: "Organization",
      render: (c) => (
        <span className="font-medium text-foreground">
          {c.organization_name || "Organization"}
        </span>
      ),
    },
    {
      key: "tz",
      header: "Timezone",
      render: (c) => (
        <span className="font-mono text-xs text-muted-foreground">
          {c.timezone}
        </span>
      ),
    },
    {
      key: "shift",
      header: "Default Shift",
      render: (c) => (
        <span className="font-medium text-foreground">
          {c.default_shift_name || "-"}
        </span>
      ),
    },
    {
      key: "days",
      header: "Working Days",
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.working_days.length > 0 ? (
            c.working_days.map((d) => (
              <span
                key={d}
                className="rounded border bg-muted/40 px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
              >
                {d}
              </span>
            ))
          ) : (
            <span className="text-xs text-muted-foreground">-</span>
          )}
        </div>
      ),
    },
    {
      key: "active",
      header: "Status",
      render: (c) => (
        <StatusBadge
          status={c.is_active ? "ACTIVE" : "INACTIVE"}
          label={c.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (c: AttendanceConfigItem) => (
              <div className="flex justify-end">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => openEditConfig(c)}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Time & Attendance"
        title="Attendance & Shifts"
        description="Track daily check-ins, check-outs, work shifts, and organization attendance configuration."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {canManage &&
              !myEmployee &&
              (employeesQuery.data?.items?.length ?? 0) > 0 && (
                <select
                  aria-label="Select employee for punch"
                  className="flex h-8 rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
                  value={punchEmployeeUuid}
                  onChange={(e) => setSelectedPunchEmployee(e.target.value)}
                >
                  {(employeesQuery.data?.items ?? []).map((emp) => (
                    <option key={emp.uuid} value={emp.uuid}>
                      {emp.employee_code} - {emp.full_name}
                    </option>
                  ))}
                </select>
              )}
            {punchEmployeeUuid && (
              <>
                <Button
                  size="sm"
                  variant="default"
                  disabled={checkInMutation.isPending}
                  onClick={() => checkInMutation.mutate(punchEmployeeUuid)}
                >
                  <LogIn className="size-3.5" />
                  Check In
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={checkOutMutation.isPending}
                  onClick={() => checkOutMutation.mutate(punchEmployeeUuid)}
                >
                  <LogOut className="size-3.5" />
                  Check Out
                </Button>
              </>
            )}
            {canManage && (
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setManualForm({
                    employee: employeesQuery.data?.items[0]?.uuid ?? "",
                    attendance_date: new Date().toISOString().slice(0, 10),
                    status: "PRESENT",
                    remarks: "",
                  });
                  setManualOpen(true);
                }}
              >
                <Plus className="size-4" />
                Manual Entry
              </Button>
            )}
          </div>
        }
      />

      {!configQuery.isLoading && !hasActiveConfig && (
        <Alert className="border-amber-500/30 bg-[var(--warning-subtle)]">
          <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
          <AlertTitle className="text-foreground">
            Attendance Configuration Required
          </AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2 text-muted-foreground">
            <span>
              No active attendance configuration exists yet for this
              organization. Configure a default shift and working days before
              employees check in.
            </span>
            {canManage && (
              <Button
                size="xs"
                onClick={() => {
                  setActiveTab("config");
                  if ((shiftsQuery.data?.items?.length ?? 0) > 0) {
                    openCreateConfig();
                  } else {
                    setActiveTab("shifts");
                    openCreateShift();
                  }
                }}
              >
                Configure Now
              </Button>
            )}
          </AlertDescription>
        </Alert>
      )}

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-5"
      >
        <TabsList className="h-10 bg-muted/70 p-1">
          <TabsTrigger value="logs" className="gap-1.5">
            <Clock className="size-3.5" />
            Attendance Logs
          </TabsTrigger>
          <TabsTrigger value="shifts" className="gap-1.5">
            <Settings2 className="size-3.5" />
            Shifts
          </TabsTrigger>
          <TabsTrigger value="config" className="gap-1.5">
            <SlidersHorizontal className="size-3.5" />
            Configuration
          </TabsTrigger>
        </TabsList>

        <TabsContent value="logs" className="space-y-4">
          <FilterPanel>
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <SearchInput
                value={search}
                onChange={(v) => {
                  setSearch(v);
                  setPage(1);
                }}
                placeholder="Search employee..."
              />
              <Input
                type="date"
                aria-label="Filter by date"
                className="h-9 w-auto bg-background"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
              />
              <select
                aria-label="Filter by status"
                className="flex h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All Statuses</option>
                {ATTENDANCE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </FilterPanel>

          <DataTable
            columns={columns}
            data={logsQuery.data?.items ?? []}
            rowKey={(r) => r.uuid}
            isLoading={logsQuery.isLoading}
            isError={logsQuery.isError}
            pagination={logsQuery.data?.pagination}
            onPageChange={setPage}
          />
        </TabsContent>

        <TabsContent value="shifts" className="space-y-4">
          {canManage && (
            <div className="flex justify-end">
              <Button size="sm" onClick={openCreateShift}>
                <Plus className="size-4" />
                Add Shift
              </Button>
            </div>
          )}
          <DataTable
            columns={shiftColumns}
            data={shiftsQuery.data?.items ?? []}
            rowKey={(s) => s.uuid}
            isLoading={shiftsQuery.isLoading}
            isError={shiftsQuery.isError}
          />
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          {canManage && (configQuery.data?.items?.length ?? 0) === 0 && (
            <div className="flex justify-end">
              <Button size="sm" onClick={openCreateConfig}>
                <Plus className="size-4" />
                Add Configuration
              </Button>
            </div>
          )}
          <DataTable
            columns={configColumns}
            data={configQuery.data?.items ?? []}
            rowKey={(c) => c.uuid}
            isLoading={configQuery.isLoading}
            isError={configQuery.isError}
            emptyTitle="No attendance configuration"
            emptyDescription="Create an attendance configuration with a timezone, working days, and default shift."
          />
        </TabsContent>
      </Tabs>

      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Attendance</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              manualCreateMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="manual-emp">Employee</Label>
              <select
                id="manual-emp"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={manualForm.employee}
                onChange={(e) =>
                  setManualForm({ ...manualForm, employee: e.target.value })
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
              <Label htmlFor="manual-date">Date</Label>
              <Input
                id="manual-date"
                type="date"
                required
                value={manualForm.attendance_date}
                onChange={(e) =>
                  setManualForm({
                    ...manualForm,
                    attendance_date: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="manual-status">Status</Label>
              <select
                id="manual-status"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={manualForm.status}
                onChange={(e) =>
                  setManualForm({ ...manualForm, status: e.target.value })
                }
              >
                {ATTENDANCE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="manual-remarks">Remarks</Label>
              <Input
                id="manual-remarks"
                value={manualForm.remarks}
                onChange={(e) =>
                  setManualForm({ ...manualForm, remarks: e.target.value })
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setManualOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={manualCreateMutation.isPending}>
                Save
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={shiftOpen} onOpenChange={setShiftOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingShift ? "Edit Work Shift" : "New Work Shift"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveShiftMutation.mutate();
            }}
          >
            {isSuperAdmin && !editingShift && (
              <div className="space-y-1.5">
                <Label htmlFor="shift-org">Organization</Label>
                <select
                  id="shift-org"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={shiftForm.organization_uuid}
                  onChange={(e) =>
                    setShiftForm({
                      ...shiftForm,
                      organization_uuid: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select organization</option>
                  {(orgsQuery.data?.items ?? []).map((org) => (
                    <option key={org.uuid} value={org.uuid}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="shift-name">Name</Label>
                <Input
                  id="shift-name"
                  required
                  value={shiftForm.name}
                  onChange={(e) =>
                    setShiftForm({ ...shiftForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shift-code">Code</Label>
                <Input
                  id="shift-code"
                  required
                  value={shiftForm.code}
                  onChange={(e) =>
                    setShiftForm({ ...shiftForm, code: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shift-start">Start Time</Label>
                <Input
                  id="shift-start"
                  type="time"
                  step="1"
                  required
                  value={shiftForm.start_time}
                  onChange={(e) =>
                    setShiftForm({ ...shiftForm, start_time: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="shift-end">End Time</Label>
                <Input
                  id="shift-end"
                  type="time"
                  step="1"
                  required
                  value={shiftForm.end_time}
                  onChange={(e) =>
                    setShiftForm({ ...shiftForm, end_time: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shift-grace">Grace Period (minutes)</Label>
              <Input
                id="shift-grace"
                type="number"
                min={0}
                value={shiftForm.grace_period_minutes}
                onChange={(e) =>
                  setShiftForm({
                    ...shiftForm,
                    grace_period_minutes: Number(e.target.value),
                  })
                }
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={shiftForm.is_active}
                onChange={(e) =>
                  setShiftForm({ ...shiftForm, is_active: e.target.checked })
                }
              />
              Active Shift
            </label>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setShiftOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={saveShiftMutation.isPending}>
                {editingShift ? "Save Changes" : "Create"}
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={configOpen} onOpenChange={setConfigOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingConfig
                ? "Edit Attendance Configuration"
                : "New Attendance Configuration"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveConfigMutation.mutate();
            }}
          >
            {isSuperAdmin && !editingConfig && (
              <div className="space-y-1.5">
                <Label htmlFor="cfg-org">Organization</Label>
                <select
                  id="cfg-org"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={configForm.organization_uuid}
                  onChange={(e) =>
                    setConfigForm({
                      ...configForm,
                      organization_uuid: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select organization</option>
                  {(orgsQuery.data?.items ?? []).map((org) => (
                    <option key={org.uuid} value={org.uuid}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label htmlFor="cfg-tz">Timezone</Label>
              <Input
                id="cfg-tz"
                required
                value={configForm.timezone}
                onChange={(e) =>
                  setConfigForm({ ...configForm, timezone: e.target.value })
                }
                placeholder="e.g. Asia/Kolkata"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cfg-shift">Default Shift</Label>
              <select
                id="cfg-shift"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={configForm.default_shift_uuid}
                onChange={(e) =>
                  setConfigForm({
                    ...configForm,
                    default_shift_uuid: e.target.value,
                  })
                }
                required
              >
                <option value="">Select default shift</option>
                {(shiftsQuery.data?.items ?? []).map((shift) => (
                  <option key={shift.uuid} value={shift.uuid}>
                    {shift.name} ({shift.start_time} - {shift.end_time})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Working Days</Label>
              <div className="flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => {
                  const selected = configForm.working_days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWeekday(day)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "bg-background text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={configForm.is_active}
                onChange={(e) =>
                  setConfigForm({ ...configForm, is_active: e.target.checked })
                }
              />
              Active Configuration
            </label>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfigOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={saveConfigMutation.isPending}
                loadingLabel="Saving..."
              >
                Save Configuration
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Attendance Record"
        itemName={
          deleteTarget
            ? `${deleteTarget.employee.full_name} (${deleteTarget.attendance_date})`
            : undefined
        }
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget ? deleteMutation.mutateAsync(deleteTarget.uuid) : undefined
        }
      />

      <DeleteDialog
        open={Boolean(deleteShiftTarget)}
        onOpenChange={(open) => !open && setDeleteShiftTarget(null)}
        title="Delete Work Shift"
        itemName={deleteShiftTarget?.name}
        isPending={deleteShiftMutation.isPending}
        onConfirm={() =>
          deleteShiftTarget
            ? deleteShiftMutation.mutateAsync(deleteShiftTarget.uuid)
            : undefined
        }
      />
    </PageContainer>
  );
}
