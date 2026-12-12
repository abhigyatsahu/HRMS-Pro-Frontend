// src/features/holidays/pages/HolidaysPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { CalendarCheck, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  deleteData,
  getApiErrorMessage,
  getPaginated,
  patchData,
  postData,
} from "@/api";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { DeleteDialog } from "@/components/feedback";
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
import { toast } from "@/components/ui/toast-manager";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { useAuth, usePermission } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface HolidayItem {
  uuid: string;
  organization_uuid: string;
  name: string;
  holiday_date: string;
  description: string;
  is_active: boolean;
}

export function HolidaysPage() {
  const { user } = useAuth();
  const canManage = usePermission(PERMISSIONS.ATTENDANCE_MANAGE);

  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<HolidayItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HolidayItem | null>(null);
  const [form, setForm] = useState({
    organization_uuid: "",
    name: "",
    holiday_date: "",
    description: "",
  });

  const holidaysQuery = useQuery({
    queryKey: [...QUERY_KEYS.attendance.holidays, page],
    queryFn: () =>
      getPaginated<HolidayItem>(API_ENDPOINTS.ATTENDANCE.HOLIDAYS, { page }),
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...form,
        organization_uuid:
          form.organization_uuid || user?.organization_uuid || "",
      };
      return editing
        ? patchData(API_ENDPOINTS.ATTENDANCE.HOLIDAY_DETAIL(editing.uuid), payload)
        : postData(API_ENDPOINTS.ATTENDANCE.HOLIDAYS, payload);
    },
    onSuccess: () => {
      toast.add({ title: "Holiday saved", type: "success" });
      setDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.attendance.holidays,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.ATTENDANCE.HOLIDAY_DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Holiday deleted", type: "success" });
      setDeleteTarget(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.attendance.holidays,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const columns: DataTableColumn<HolidayItem>[] = [
    {
      key: "date",
      header: "Date",
      render: (h) => (
        <span className="tabular-nums inline-flex items-center gap-1.5 rounded-md border bg-muted/40 px-2.5 py-1 text-xs font-medium text-foreground">
          <CalendarCheck className="size-3.5 text-primary" aria-hidden="true" />
          {h.holiday_date}
        </span>
      ),
    },
    {
      key: "name",
      header: "Holiday",
      render: (h) => (
        <span className="font-medium text-foreground">{h.name}</span>
      ),
    },
    {
      key: "desc",
      header: "Description",
      render: (h) => (
        <span className="text-muted-foreground">{h.description || "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (h) => (
        <StatusBadge
          status={h.is_active ? "ACTIVE" : "INACTIVE"}
          label={h.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (h: HolidayItem) => (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setEditing(h);
                    setForm({
                      organization_uuid: h.organization_uuid,
                      name: h.name,
                      holiday_date: h.holiday_date,
                      description: h.description ?? "",
                    });
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete holiday"
                  onClick={() => setDeleteTarget(h)}
                >
                  <Trash2 className="size-3.5" />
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
        title="Organization Holidays"
        description="View and manage official organization holidays."
        actions={
          canManage ? (
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setForm({
                  organization_uuid: user?.organization_uuid ?? "",
                  name: "",
                  holiday_date: new Date().toISOString().slice(0, 10),
                  description: "",
                });
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" />
              Add Holiday
            </Button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={holidaysQuery.data?.items ?? []}
        rowKey={(h) => h.uuid}
        isLoading={holidaysQuery.isLoading}
        isError={holidaysQuery.isError}
        pagination={holidaysQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Holiday" : "Add Holiday"}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="holiday-name">Name</Label>
              <Input
                id="holiday-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="holiday-date">Date</Label>
              <Input
                id="holiday-date"
                type="date"
                required
                value={form.holiday_date}
                onChange={(e) =>
                  setForm({ ...form, holiday_date: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="holiday-desc">Description</Label>
              <Input
                id="holiday-desc"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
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
        title="Delete Holiday"
        itemName={deleteTarget?.name}
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget ? deleteMutation.mutateAsync(deleteTarget.uuid) : undefined
        }
      />
    </PageContainer>
  );
}
