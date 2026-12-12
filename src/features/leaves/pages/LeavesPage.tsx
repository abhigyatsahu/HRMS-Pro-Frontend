// src/features/leaves/pages/LeavesPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { CalendarCheck, CalendarClock, CalendarDays, Plus } from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  getApiErrorMessage,
  getPaginated,
  postData,
} from "@/api";
import FilterPanel from "@/components/common/FilterPanel";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatCard from "@/components/common/StatCard";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { SearchInput, SubmitButton } from "@/components/forms";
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
import { useAuth, usePermission } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface LeaveItem {
  uuid: string;
  employee: { uuid: string; employee_code: string; full_name: string };
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  reviewed_by_email?: string | null;
  reviewer_remarks: string;
}

interface EmployeeOption {
  uuid: string;
  user_uuid?: string | null;
  employee_code: string;
  full_name: string;
}

const LEAVE_TYPES = [
  "CASUAL",
  "SICK",
  "EARNED",
  "PAID",
  "UNPAID",
  "MATERNITY",
  "PATERNITY",
  "COMPENSATORY",
];

export function LeavesPage() {
  const { user } = useAuth();
  const canApprove = usePermission(PERMISSIONS.LEAVE_APPROVE);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [applyOpen, setApplyOpen] = useState(false);
  const [applyForm, setApplyForm] = useState({
    employee: "",
    leave_type: "CASUAL",
    start_date: new Date().toISOString().slice(0, 10),
    end_date: new Date().toISOString().slice(0, 10),
    reason: "",
  });

  const [reviewState, setReviewState] = useState<{
    leave: LeaveItem;
    action: "approve" | "reject";
  } | null>(null);
  const [remarks, setRemarks] = useState("");

  const leavesQuery = useQuery({
    queryKey: [...QUERY_KEYS.leaves.all, page, search, statusFilter],
    queryFn: () =>
      getPaginated<LeaveItem>(API_ENDPOINTS.LEAVES.LIST, {
        page,
        search: search || undefined,
        status: statusFilter || undefined,
      }),
  });

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees.all, "leave-options"],
    queryFn: () =>
      getPaginated<EmployeeOption>(API_ENDPOINTS.EMPLOYEES.LIST, {
        page_size: 100,
      }),
  });

  const applyMutation = useMutation({
    mutationFn: () => postData(API_ENDPOINTS.LEAVES.LIST, applyForm),
    onSuccess: () => {
      toast.add({ title: "Leave request submitted", type: "success" });
      setApplyOpen(false);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.leaves.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const reviewMutation = useMutation({
    mutationFn: () => {
      if (!reviewState) {
        return Promise.reject(new Error("Missing leave selection"));
      }
      const url =
        reviewState.action === "approve"
          ? API_ENDPOINTS.LEAVES.APPROVE(reviewState.leave.uuid)
          : API_ENDPOINTS.LEAVES.REJECT(reviewState.leave.uuid);
      return postData(url, { reviewer_remarks: remarks });
    },
    onSuccess: () => {
      toast.add({
        title: `Leave request ${reviewState?.action === "approve" ? "approved" : "rejected"}`,
        type: "success",
      });
      setReviewState(null);
      setRemarks("");
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.leaves.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const cancelMutation = useMutation({
    mutationFn: (uuid: string) => postData(API_ENDPOINTS.LEAVES.CANCEL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Leave request cancelled", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.leaves.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const leaveItems = leavesQuery.data?.items ?? [];
  const totalRequests =
    leavesQuery.data?.pagination?.total_items ?? leaveItems.length;
  const pendingOnPage = leaveItems.filter((l) => l.status === "PENDING").length;
  const approvedOnPage = leaveItems.filter(
    (l) => l.status === "APPROVED"
  ).length;

  const columns: DataTableColumn<LeaveItem>[] = [
    {
      key: "emp",
      header: "Employee",
      render: (l) => (
        <div>
          <p className="font-medium text-foreground">{l.employee.full_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {l.employee.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (l) => (
        <StatusBadge
          status="INFO"
          tone="info"
          showDot={false}
          label={l.leave_type.replace(/_/g, " ")}
        />
      ),
    },
    {
      key: "dates",
      header: "Dates",
      render: (l) => (
        <span className="tabular-nums text-xs text-foreground">
          {l.start_date} – {l.end_date}
        </span>
      ),
    },
    {
      key: "days",
      header: "Days",
      render: (l) => (
        <span className="tabular-nums font-medium text-foreground">
          {l.total_days}
        </span>
      ),
    },
    {
      key: "reason",
      header: "Reason",
      render: (l) => (
        <span className="max-w-xs truncate text-muted-foreground">
          {l.reason || "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (l) => <StatusBadge status={l.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (l) => (
        <div className="flex items-center justify-end gap-1.5">
          {canApprove && l.status === "PENDING" && (
            <>
              <Button
                size="xs"
                variant="default"
                onClick={() => {
                  setRemarks("");
                  setReviewState({ leave: l, action: "approve" });
                }}
              >
                Approve
              </Button>
              <Button
                size="xs"
                variant="destructive"
                onClick={() => {
                  setRemarks("");
                  setReviewState({ leave: l, action: "reject" });
                }}
              >
                Reject
              </Button>
            </>
          )}
          {(l.status === "PENDING" || l.status === "APPROVED") && (
            <Button
              size="xs"
              variant="outline"
              disabled={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate(l.uuid)}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  const myEmployee = (employeesQuery.data?.items ?? []).find(
    (e) => e.user_uuid && e.user_uuid === user?.uuid
  );

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Time & Attendance"
        title="Leave Management"
        description="Submit leave requests, track balances, and process team approvals."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setApplyForm({
                employee:
                  myEmployee?.uuid ?? employeesQuery.data?.items[0]?.uuid ?? "",
                leave_type: "CASUAL",
                start_date: new Date().toISOString().slice(0, 10),
                end_date: new Date().toISOString().slice(0, 10),
                reason: "",
              });
              setApplyOpen(true);
            }}
          >
            <Plus className="size-4" />
            Apply Leave
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Leave Requests"
          value={totalRequests}
          subtitle="Matching current filter"
          icon={CalendarDays}
          tone="primary"
        />
        <StatCard
          title="Pending (Current View)"
          value={pendingOnPage}
          subtitle="Awaiting manager or HR review"
          icon={CalendarClock}
          tone="warning"
        />
        <StatCard
          title="Approved (Current View)"
          value={approvedOnPage}
          subtitle="Confirmed leave applications"
          icon={CalendarCheck}
          tone="success"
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
            placeholder="Search employee or reason..."
          />
          <select
            aria-label="Filter by leave status"
            className="flex h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="APPROVED">APPROVED</option>
            <option value="REJECTED">REJECTED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </FilterPanel>

      <DataTable
        columns={columns}
        data={leaveItems}
        rowKey={(l) => l.uuid}
        isLoading={leavesQuery.isLoading}
        isError={leavesQuery.isError}
        pagination={leavesQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              applyMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="leave-employee">Employee</Label>
              <select
                id="leave-employee"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={applyForm.employee}
                onChange={(e) =>
                  setApplyForm({ ...applyForm, employee: e.target.value })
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
              <Label htmlFor="leave-type">Leave Type</Label>
              <select
                id="leave-type"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={applyForm.leave_type}
                onChange={(e) =>
                  setApplyForm({ ...applyForm, leave_type: e.target.value })
                }
              >
                {LEAVE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="leave-start">Start Date</Label>
                <Input
                  id="leave-start"
                  type="date"
                  required
                  value={applyForm.start_date}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, start_date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="leave-end">End Date</Label>
                <Input
                  id="leave-end"
                  type="date"
                  required
                  value={applyForm.end_date}
                  onChange={(e) =>
                    setApplyForm({ ...applyForm, end_date: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="leave-reason">Reason</Label>
              <Input
                id="leave-reason"
                required
                value={applyForm.reason}
                onChange={(e) =>
                  setApplyForm({ ...applyForm, reason: e.target.value })
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setApplyOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={applyMutation.isPending}
                loadingLabel="Submitting..."
              >
                Submit
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(reviewState)}
        onOpenChange={(open) => !open && setReviewState(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewState?.action === "approve"
                ? "Approve Leave"
                : "Reject Leave"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              reviewMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="leave-remarks">
                Reviewer Remarks{" "}
                {reviewState?.action === "reject" ? "(Required)" : "(Optional)"}
              </Label>
              <Input
                id="leave-remarks"
                required={reviewState?.action === "reject"}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter remarks..."
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setReviewState(null)}
              >
                Cancel
              </Button>
              <SubmitButton
                variant={
                  reviewState?.action === "reject" ? "destructive" : "default"
                }
                isSubmitting={reviewMutation.isPending}
                loadingLabel="Saving..."
              >
                Confirm
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
