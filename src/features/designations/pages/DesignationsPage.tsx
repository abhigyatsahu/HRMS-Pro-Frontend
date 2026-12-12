// src/features/designations/pages/DesignationsPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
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

interface DesignationItem {
  uuid: string;
  name: string;
  code: string;
  description: string;
  level: number;
  is_active: boolean;
}

interface OrganizationOption {
  uuid: string;
  name: string;
}

export function DesignationsPage() {
  const { user } = useAuth();
  const canManage = usePermission(PERMISSIONS.DESIGNATION_MANAGE);
  const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DesignationItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DesignationItem | null>(
    null
  );
  const [form, setForm] = useState({
    organization_uuid: "",
    name: "",
    code: "",
    description: "",
    level: 1,
  });

  const desigQuery = useQuery({
    queryKey: [...QUERY_KEYS.designations.all, page, search],
    queryFn: () =>
      getPaginated<DesignationItem>(API_ENDPOINTS.DESIGNATIONS.LIST, {
        page,
        search: search || undefined,
      }),
  });

  const orgsQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.all, "options"],
    queryFn: () =>
      getPaginated<OrganizationOption>(API_ENDPOINTS.ORGANIZATIONS.LIST, {
        page_size: 100,
      }),
    enabled: isSuperAdmin,
  });

  const saveMutation = useMutation({
    mutationFn: () => {
      if (editing) {
        return patchData(API_ENDPOINTS.DESIGNATIONS.DETAILS(editing.uuid), {
          name: form.name,
          code: form.code,
          description: form.description,
          level: Number(form.level),
        });
      }
      return postData(API_ENDPOINTS.DESIGNATIONS.CREATE, {
        ...form,
        level: Number(form.level),
        organization_uuid:
          form.organization_uuid || user?.organization_uuid || "",
      });
    },
    onSuccess: () => {
      toast.add({ title: "Designation saved", type: "success" });
      setDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.designations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const statusMutation = useMutation({
    mutationFn: (item: DesignationItem) =>
      postData(
        item.is_active
          ? API_ENDPOINTS.DESIGNATIONS.DEACTIVATE(item.uuid)
          : API_ENDPOINTS.DESIGNATIONS.ACTIVATE(item.uuid)
      ),
    onSuccess: () => {
      toast.add({ title: "Designation status updated", type: "success" });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.designations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.DESIGNATIONS.DETAILS(uuid)),
    onSuccess: () => {
      toast.add({ title: "Designation deleted", type: "success" });
      setDeleteTarget(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.designations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const columns: DataTableColumn<DesignationItem>[] = [
    {
      key: "name",
      header: "Title",
      render: (d) => (
        <span className="font-medium text-foreground">{d.name}</span>
      ),
    },
    {
      key: "code",
      header: "Code",
      render: (d) => (
        <span className="rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
          {d.code}
        </span>
      ),
    },
    {
      key: "level",
      header: "Level",
      render: (d) => (
        <span className="tabular-nums text-xs font-medium text-muted-foreground">
          Level {d.level}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (d) => (
        <StatusBadge
          status={d.is_active ? "ACTIVE" : "INACTIVE"}
          label={d.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (d: DesignationItem) => (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setEditing(d);
                    setForm({
                      organization_uuid: user?.organization_uuid ?? "",
                      name: d.name,
                      code: d.code,
                      description: d.description ?? "",
                      level: d.level,
                    });
                    setDialogOpen(true);
                  }}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => statusMutation.mutate(d)}
                >
                  {d.is_active ? "Deactivate" : "Activate"}
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete designation"
                  onClick={() => setDeleteTarget(d)}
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
        eyebrow="People & Structure"
        title="Designations"
        description="Manage job titles, hierarchy levels, and designations."
        actions={
          canManage ? (
            <Button
              size="sm"
              onClick={() => {
                setEditing(null);
                setForm({
                  organization_uuid:
                    user?.organization_uuid ??
                    orgsQuery.data?.items[0]?.uuid ??
                    "",
                  name: "",
                  code: "",
                  description: "",
                  level: 1,
                });
                setDialogOpen(true);
              }}
            >
              <Plus className="size-4" />
              Add Designation
            </Button>
          ) : undefined
        }
      />

      <FilterPanel>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search designations..."
        />
      </FilterPanel>

      <DataTable
        columns={columns}
        data={desigQuery.data?.items ?? []}
        rowKey={(d) => d.uuid}
        isLoading={desigQuery.isLoading}
        isError={desigQuery.isError}
        pagination={desigQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Designation" : "New Designation"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveMutation.mutate();
            }}
          >
            {isSuperAdmin && !editing && (
              <div className="space-y-1.5">
                <Label htmlFor="desig-org">Organization</Label>
                <select
                  id="desig-org"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.organization_uuid}
                  onChange={(e) =>
                    setForm({ ...form, organization_uuid: e.target.value })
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
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="desig-name">Name</Label>
                <Input
                  id="desig-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="desig-code">Code</Label>
                <Input
                  id="desig-code"
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desig-level">Hierarchy Level</Label>
              <Input
                id="desig-level"
                type="number"
                min={1}
                required
                value={form.level}
                onChange={(e) =>
                  setForm({ ...form, level: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desig-desc">Description</Label>
              <Input
                id="desig-desc"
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
        title="Delete Designation"
        itemName={deleteTarget?.name}
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget ? deleteMutation.mutateAsync(deleteTarget.uuid) : undefined
        }
      />
    </PageContainer>
  );
}
