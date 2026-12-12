// src/features/employees/pages/EmployeesPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Building2,
  Eye,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  Users,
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
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { DeleteDialog } from "@/components/feedback";
import { SearchInput, SubmitButton } from "@/components/forms";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
import { toast } from "@/components/ui/toast-manager";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { USER_ROLES } from "@/constants/roles.constants";
import { useAuth, usePermission } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface NamedRef {
  uuid: string;
  name: string;
}

interface EmployeeItem {
  uuid: string;
  user_uuid?: string | null;
  user_email?: string | null;
  employee_code: string;
  first_name: string;
  middle_name?: string;
  last_name?: string;
  full_name: string;
  work_email: string;
  phone: string;
  joining_date: string;
  employment_type: string;
  employment_status: string;
  is_active: boolean;
  organization: NamedRef;
  branch: NamedRef;
  department: NamedRef;
  designation: NamedRef;
  reporting_manager?: {
    uuid: string;
    employee_code: string;
    full_name: string;
  } | null;
}

const EMPLOYMENT_TYPES = [
  "FULL TIME",
  "PART TIME",
  "CONTRACT",
  "INTERN",
  "CONSULTANT",
];

const INITIAL_FORM = {
  employee_code: "",
  first_name: "",
  middle_name: "",
  last_name: "",
  work_email: "",
  phone: "",
  organization: "",
  branch: "",
  department: "",
  designation: "",
  joining_date: new Date().toISOString().slice(0, 10),
  employment_type: "FULL TIME",
  employment_status: "ACTIVE",
  reporting_manager: "",
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function EmployeesPage() {
  const { user } = useAuth();
  const canCreate = usePermission(PERMISSIONS.EMPLOYEE_CREATE);
  const canUpdate = usePermission(PERMISSIONS.EMPLOYEE_UPDATE);
  const canDelete = usePermission(PERMISSIONS.EMPLOYEE_DELETE);
  const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewing, setViewing] = useState<EmployeeItem | null>(null);
  const [editing, setEditing] = useState<EmployeeItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EmployeeItem | null>(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees.all, page, search, departmentFilter],
    queryFn: () =>
      getPaginated<EmployeeItem>(API_ENDPOINTS.EMPLOYEES.LIST, {
        page,
        search: search || undefined,
        department: departmentFilter || undefined,
      }),
  });

  const orgsQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.all, "options"],
    queryFn: () =>
      getPaginated<NamedRef>(API_ENDPOINTS.ORGANIZATIONS.LIST, {
        page_size: 100,
      }),
    enabled: isSuperAdmin,
  });

  const branchesQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.branches, "options"],
    queryFn: () =>
      getPaginated<NamedRef>(API_ENDPOINTS.ORGANIZATIONS.BRANCHES, {
        page_size: 100,
      }),
    enabled: canCreate || canUpdate,
  });

  const deptsQuery = useQuery({
    queryKey: [...QUERY_KEYS.departments.all, "options"],
    queryFn: () =>
      getPaginated<NamedRef>(API_ENDPOINTS.DEPARTMENTS.LIST, { page_size: 100 }),
  });

  const desigsQuery = useQuery({
    queryKey: [...QUERY_KEYS.designations.all, "options"],
    queryFn: () =>
      getPaginated<NamedRef>(API_ENDPOINTS.DESIGNATIONS.LIST, {
        page_size: 100,
      }),
    enabled: canCreate || canUpdate,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        organization: form.organization || user?.organization_uuid || "",
        reporting_manager: form.reporting_manager || null,
      };
      return editing
        ? patchData(API_ENDPOINTS.EMPLOYEES.DETAILS(editing.uuid), payload)
        : postData(API_ENDPOINTS.EMPLOYEES.CREATE, payload);
    },
    onSuccess: () => {
      toast.add({ title: "Employee saved", type: "success" });
      setDialogOpen(false);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const statusMutation = useMutation({
    mutationFn: (emp: EmployeeItem) =>
      postData(
        emp.is_active
          ? API_ENDPOINTS.EMPLOYEES.DEACTIVATE(emp.uuid)
          : API_ENDPOINTS.EMPLOYEES.ACTIVATE(emp.uuid)
      ),
    onSuccess: () => {
      toast.add({ title: "Employee status updated", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.EMPLOYEES.DETAILS(uuid)),
    onSuccess: () => {
      toast.add({ title: "Employee deleted", type: "success" });
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.employees.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const openCreateDialog = () => {
    setEditing(null);
    setForm({
      ...INITIAL_FORM,
      organization:
        user?.organization_uuid ?? orgsQuery.data?.items[0]?.uuid ?? "",
      branch: branchesQuery.data?.items[0]?.uuid ?? "",
      department: deptsQuery.data?.items[0]?.uuid ?? "",
      designation: desigsQuery.data?.items[0]?.uuid ?? "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (emp: EmployeeItem) => {
    setEditing(emp);
    setForm({
      employee_code: emp.employee_code,
      first_name: emp.first_name,
      middle_name: emp.middle_name ?? "",
      last_name: emp.last_name ?? "",
      work_email: emp.work_email ?? "",
      phone: emp.phone ?? "",
      organization: emp.organization?.uuid ?? "",
      branch: emp.branch?.uuid ?? "",
      department: emp.department?.uuid ?? "",
      designation: emp.designation?.uuid ?? "",
      joining_date: emp.joining_date,
      employment_type: emp.employment_type,
      employment_status: emp.employment_status,
      reporting_manager: emp.reporting_manager?.uuid ?? "",
    });
    setDialogOpen(true);
  };

  const employeeItems = employeesQuery.data?.items ?? [];
  const totalEmployees =
    employeesQuery.data?.pagination?.total_items ?? employeeItems.length;
  const activeOnPage = employeeItems.filter((e) => e.is_active).length;

  const columns: DataTableColumn<EmployeeItem>[] = [
    {
      key: "name",
      header: "Employee",
      render: (e) => (
        <div className="flex items-center gap-3">
          <Avatar size="sm" className="ring-1 ring-border">
            <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
              {getInitials(e.full_name || e.employee_code)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{e.full_name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {e.work_email || "-"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "code",
      header: "Code",
      render: (e) => (
        <span className="tabular-nums rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
          {e.employee_code}
        </span>
      ),
    },
    {
      key: "dept",
      header: "Department",
      render: (e) => (
        <div>
          <p className="font-medium text-foreground">
            {e.department?.name ?? "-"}
          </p>
          <p className="text-xs text-muted-foreground">
            {e.designation?.name ?? "-"}
          </p>
        </div>
      ),
    },
    {
      key: "branch",
      header: "Branch",
      render: (e) => (
        <span className="text-muted-foreground">{e.branch?.name ?? "-"}</span>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (e) => (
        <span className="text-xs font-medium text-muted-foreground">
          {e.employment_type}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (e) => (
        <StatusBadge
          status={e.is_active ? e.employment_status || "ACTIVE" : "INACTIVE"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (e: EmployeeItem) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="xs"
            variant="ghost"
            aria-label="View employee details"
            onClick={() => setViewing(e)}
          >
            <Eye className="size-3.5" />
          </Button>
          {canUpdate && (
            <>
              <Button
                size="xs"
                variant="outline"
                onClick={() => openEditDialog(e)}
              >
                <Pencil className="size-3" />
                Edit
              </Button>
              <Button
                size="xs"
                variant="secondary"
                onClick={() => statusMutation.mutate(e)}
              >
                {e.is_active ? "Deactivate" : "Activate"}
              </Button>
            </>
          )}
          {canDelete && (
            <Button
              size="xs"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete employee"
              onClick={() => setDeleteTarget(e)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="People & Structure"
        title="Employees"
        description="Manage employee profiles, reporting hierarchy, and employment records."
        actions={
          canCreate ? (
            <Button size="sm" onClick={openCreateDialog}>
              <Plus className="size-4" />
              Add Employee
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Employees"
          value={totalEmployees}
          subtitle="Matching active directory filter"
          icon={Users}
          tone="primary"
        />
        <StatCard
          title="Active (Current View)"
          value={activeOnPage}
          subtitle="Currently active profiles"
          icon={UserCheck}
          tone="success"
        />
        <StatCard
          title="Departments"
          value={deptsQuery.data?.items?.length ?? 0}
          subtitle="Configured teams in scope"
          icon={Building2}
          tone="info"
        />
      </div>

      <FilterPanel>
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search code, name, email..."
          />
          <select
            aria-label="Filter by department"
            className="flex h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            value={departmentFilter}
            onChange={(e) => {
              setDepartmentFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Departments</option>
            {(deptsQuery.data?.items ?? []).map((d) => (
              <option key={d.uuid} value={d.uuid}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      </FilterPanel>

      <DataTable
        columns={columns}
        data={employeeItems}
        rowKey={(e) => e.uuid}
        isLoading={employeesQuery.isLoading}
        isError={employeesQuery.isError}
        pagination={employeesQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={Boolean(viewing)} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Employee Profile</DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 rounded-xl border bg-muted/30 p-4">
                <Avatar className="size-11 ring-1 ring-border">
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(viewing.full_name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold">
                    {viewing.full_name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {viewing.designation?.name} · {viewing.department?.name}
                  </p>
                </div>
                <StatusBadge
                  status={
                    viewing.is_active
                      ? viewing.employment_status || "ACTIVE"
                      : "INACTIVE"
                  }
                />
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">Employee Code</dt>
                  <dd className="tabular-nums font-mono font-medium">
                    {viewing.employee_code}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Joining Date</dt>
                  <dd className="tabular-nums font-medium">
                    {viewing.joining_date}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Work Email</dt>
                  <dd className="truncate font-medium">
                    {viewing.work_email || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Phone</dt>
                  <dd className="tabular-nums font-medium">
                    {viewing.phone || "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Branch</dt>
                  <dd className="font-medium">{viewing.branch?.name ?? "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    Employment Type
                  </dt>
                  <dd className="font-medium">{viewing.employment_type}</dd>
                </div>
                {viewing.reporting_manager && (
                  <div className="col-span-2">
                    <dt className="text-xs text-muted-foreground">
                      Reporting Manager
                    </dt>
                    <dd className="font-medium">
                      {viewing.reporting_manager.full_name} (
                      {viewing.reporting_manager.employee_code})
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Employee" : "New Employee"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="emp-code">Employee Code</Label>
                <Input
                  id="emp-code"
                  required
                  value={form.employee_code}
                  onChange={(e) =>
                    setForm({ ...form, employee_code: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emp-first">First Name</Label>
                <Input
                  id="emp-first"
                  required
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emp-last">Last Name</Label>
                <Input
                  id="emp-last"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emp-email">Work Email</Label>
                <Input
                  id="emp-email"
                  type="email"
                  value={form.work_email}
                  onChange={(e) =>
                    setForm({ ...form, work_email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emp-phone">Phone</Label>
                <Input
                  id="emp-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="emp-join">Joining Date</Label>
                <Input
                  id="emp-join"
                  type="date"
                  required
                  value={form.joining_date}
                  onChange={(e) =>
                    setForm({ ...form, joining_date: e.target.value })
                  }
                />
              </div>

              {isSuperAdmin && (
                <div className="space-y-1.5">
                  <Label htmlFor="emp-org">Organization</Label>
                  <select
                    id="emp-org"
                    className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                    value={form.organization}
                    onChange={(e) =>
                      setForm({ ...form, organization: e.target.value })
                    }
                    required
                  >
                    <option value="">Select organization</option>
                    {(orgsQuery.data?.items ?? []).map((o) => (
                      <option key={o.uuid} value={o.uuid}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="emp-branch">Branch</Label>
                <select
                  id="emp-branch"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                  required
                >
                  <option value="">Select branch</option>
                  {(branchesQuery.data?.items ?? []).map((b) => (
                    <option key={b.uuid} value={b.uuid}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="emp-dept">Department</Label>
                <select
                  id="emp-dept"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.department}
                  onChange={(e) =>
                    setForm({ ...form, department: e.target.value })
                  }
                  required
                >
                  <option value="">Select department</option>
                  {(deptsQuery.data?.items ?? []).map((d) => (
                    <option key={d.uuid} value={d.uuid}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="emp-desig">Designation</Label>
                <select
                  id="emp-desig"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.designation}
                  onChange={(e) =>
                    setForm({ ...form, designation: e.target.value })
                  }
                  required
                >
                  <option value="">Select designation</option>
                  {(desigsQuery.data?.items ?? []).map((d) => (
                    <option key={d.uuid} value={d.uuid}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="emp-type">Employment Type</Label>
                <select
                  id="emp-type"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.employment_type}
                  onChange={(e) =>
                    setForm({ ...form, employment_type: e.target.value })
                  }
                >
                  {EMPLOYMENT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="emp-status">Employment Status</Label>
                <select
                  id="emp-status"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.employment_status}
                  onChange={(e) =>
                    setForm({ ...form, employment_status: e.target.value })
                  }
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={saveMutation.isPending}>
                Save
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Employee"
        itemName={deleteTarget?.full_name}
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget ? deleteMutation.mutateAsync(deleteTarget.uuid) : undefined
        }
      />
    </PageContainer>
  );
}
