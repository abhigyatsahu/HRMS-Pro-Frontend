// src/features/organization/pages/OrganizationPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { Building2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast-manager";
import { PERMISSIONS } from "@/constants/permissions.constants";
import { USER_ROLES } from "@/constants/roles.constants";
import { useAuth, usePermission } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface OrganizationItem {
  uuid: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  country: string;
  is_active: boolean;
}

interface BranchItem {
  uuid: string;
  organization: { uuid: string; name: string } | string;
  organization_name?: string;
  name: string;
  code: string;
  city: string;
  state: string;
  country: string;
  email: string;
  phone: string;
  is_active: boolean;
}

export function OrganizationPage() {
  const { user } = useAuth();
  const canManage = usePermission(PERMISSIONS.ORGANIZATION_MANAGE);
  const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

  const [orgSearch, setOrgSearch] = useState("");
  const [orgPage, setOrgPage] = useState(1);
  const [branchSearch, setBranchSearch] = useState("");
  const [branchPage, setBranchPage] = useState(1);

  const [orgDialogOpen, setOrgDialogOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<OrganizationItem | null>(null);
  const [orgForm, setOrgForm] = useState({
    name: "",
    code: "",
    email: "",
    phone: "",
    country: "India",
  });
  const [deleteOrgTarget, setDeleteOrgTarget] =
    useState<OrganizationItem | null>(null);

  const [branchDialogOpen, setBranchDialogOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchItem | null>(null);
  const [branchForm, setBranchForm] = useState({
    organization_uuid: "",
    name: "",
    code: "",
    city: "",
    state: "",
    country: "India",
    email: "",
    phone: "",
  });
  const [deleteBranchTarget, setDeleteBranchTarget] =
    useState<BranchItem | null>(null);

  const orgsQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.all, orgPage, orgSearch],
    queryFn: () =>
      getPaginated<OrganizationItem>(API_ENDPOINTS.ORGANIZATIONS.LIST, {
        page: orgPage,
        search: orgSearch || undefined,
      }),
  });

  const branchesQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.branches, branchPage, branchSearch],
    queryFn: () =>
      getPaginated<BranchItem>(API_ENDPOINTS.ORGANIZATIONS.BRANCHES, {
        page: branchPage,
        search: branchSearch || undefined,
      }),
  });

  const saveOrgMutation = useMutation({
    mutationFn: () =>
      editingOrg
        ? patchData(
            API_ENDPOINTS.ORGANIZATIONS.DETAILS(editingOrg.uuid),
            orgForm
          )
        : postData(API_ENDPOINTS.ORGANIZATIONS.CREATE, orgForm),
    onSuccess: () => {
      toast.add({ title: "Organization saved", type: "success" });
      setOrgDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const toggleOrgStatusMutation = useMutation({
    mutationFn: (org: OrganizationItem) =>
      postData(
        org.is_active
          ? API_ENDPOINTS.ORGANIZATIONS.DEACTIVATE(org.uuid)
          : API_ENDPOINTS.ORGANIZATIONS.ACTIVATE(org.uuid)
      ),
    onSuccess: () => {
      toast.add({ title: "Organization status updated", type: "success" });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteOrgMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.ORGANIZATIONS.DETAILS(uuid)),
    onSuccess: () => {
      toast.add({ title: "Organization deleted", type: "success" });
      setDeleteOrgTarget(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.all,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const saveBranchMutation = useMutation({
    mutationFn: () => {
      const payload = {
        ...branchForm,
        organization_uuid:
          branchForm.organization_uuid || user?.organization_uuid || "",
      };
      return editingBranch
        ? patchData(
            API_ENDPOINTS.ORGANIZATIONS.BRANCH_DETAIL(editingBranch.uuid),
            payload
          )
        : postData(API_ENDPOINTS.ORGANIZATIONS.BRANCHES, payload);
    },
    onSuccess: () => {
      toast.add({ title: "Branch saved", type: "success" });
      setBranchDialogOpen(false);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.branches,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const toggleBranchStatusMutation = useMutation({
    mutationFn: (branch: BranchItem) =>
      postData(
        branch.is_active
          ? API_ENDPOINTS.ORGANIZATIONS.BRANCH_DEACTIVATE(branch.uuid)
          : API_ENDPOINTS.ORGANIZATIONS.BRANCH_ACTIVATE(branch.uuid)
      ),
    onSuccess: () => {
      toast.add({ title: "Branch status updated", type: "success" });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.branches,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteBranchMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.ORGANIZATIONS.BRANCH_DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Branch deleted", type: "success" });
      setDeleteBranchTarget(null);
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.organizations.branches,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const orgColumns: DataTableColumn<OrganizationItem>[] = [
    {
      key: "name",
      header: "Organization",
      render: (o) => (
        <span className="font-medium text-foreground">{o.name}</span>
      ),
    },
    {
      key: "code",
      header: "Code",
      render: (o) => (
        <span className="rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
          {o.code}
        </span>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (o) => (
        <span className="text-muted-foreground">{o.email || "-"}</span>
      ),
    },
    {
      key: "country",
      header: "Country",
      render: (o) => (
        <span className="text-muted-foreground">{o.country || "-"}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (o) => (
        <StatusBadge
          status={o.is_active ? "ACTIVE" : "INACTIVE"}
          label={o.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (o: OrganizationItem) => (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    setEditingOrg(o);
                    setOrgForm({
                      name: o.name,
                      code: o.code,
                      email: o.email ?? "",
                      phone: o.phone ?? "",
                      country: o.country ?? "India",
                    });
                    setOrgDialogOpen(true);
                  }}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => toggleOrgStatusMutation.mutate(o)}
                >
                  {o.is_active ? "Deactivate" : "Activate"}
                </Button>
                {isSuperAdmin && (
                  <Button
                    size="xs"
                    variant="ghost"
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Delete organization"
                    onClick={() => setDeleteOrgTarget(o)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  const branchColumns: DataTableColumn<BranchItem>[] = [
    {
      key: "name",
      header: "Branch",
      render: (b) => (
        <span className="font-medium text-foreground">{b.name}</span>
      ),
    },
    {
      key: "code",
      header: "Code",
      render: (b) => (
        <span className="rounded-md border bg-muted/40 px-2 py-0.5 font-mono text-xs font-medium text-foreground">
          {b.code}
        </span>
      ),
    },
    {
      key: "location",
      header: "Location",
      render: (b) => (
        <span className="text-muted-foreground">
          {[b.city, b.state, b.country].filter(Boolean).join(", ") || "-"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (b) => (
        <StatusBadge
          status={b.is_active ? "ACTIVE" : "INACTIVE"}
          label={b.is_active ? "Active" : "Inactive"}
        />
      ),
    },
    ...(canManage
      ? [
          {
            key: "actions",
            header: "Actions",
            className: "text-right",
            render: (b: BranchItem) => (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="xs"
                  variant="outline"
                  onClick={() => {
                    const orgUuid =
                      typeof b.organization === "object"
                        ? b.organization.uuid
                        : (user?.organization_uuid ?? "");
                    setEditingBranch(b);
                    setBranchForm({
                      organization_uuid: orgUuid,
                      name: b.name,
                      code: b.code,
                      city: b.city ?? "",
                      state: b.state ?? "",
                      country: b.country ?? "India",
                      email: b.email ?? "",
                      phone: b.phone ?? "",
                    });
                    setBranchDialogOpen(true);
                  }}
                >
                  <Pencil className="size-3" />
                  Edit
                </Button>
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => toggleBranchStatusMutation.mutate(b)}
                >
                  {b.is_active ? "Deactivate" : "Activate"}
                </Button>
                <Button
                  size="xs"
                  variant="ghost"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="Delete branch"
                  onClick={() => setDeleteBranchTarget(b)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const orgOptions = orgsQuery.data?.items ?? [];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="People & Structure"
        title="Organization & Branches"
        description="Manage organization profiles, operational status, and office branches."
      />

      <Tabs defaultValue="organizations" className="space-y-5">
        <TabsList className="h-10 bg-muted/70 p-1">
          <TabsTrigger value="organizations" className="gap-1.5">
            <Building2 className="size-3.5" />
            Organizations
          </TabsTrigger>
          <TabsTrigger value="branches" className="gap-1.5">
            <MapPin className="size-3.5" />
            Branches
          </TabsTrigger>
        </TabsList>

        <TabsContent value="organizations" className="space-y-4">
          <FilterPanel>
            <SearchInput
              value={orgSearch}
              onChange={(val) => {
                setOrgSearch(val);
                setOrgPage(1);
              }}
              placeholder="Search organizations..."
            />
            {isSuperAdmin && (
              <Button
                size="sm"
                onClick={() => {
                  setEditingOrg(null);
                  setOrgForm({
                    name: "",
                    code: "",
                    email: "",
                    phone: "",
                    country: "India",
                  });
                  setOrgDialogOpen(true);
                }}
              >
                <Plus className="size-4" />
                Add Organization
              </Button>
            )}
          </FilterPanel>

          <DataTable
            columns={orgColumns}
            data={orgsQuery.data?.items ?? []}
            rowKey={(o) => o.uuid}
            isLoading={orgsQuery.isLoading}
            isError={orgsQuery.isError}
            pagination={orgsQuery.data?.pagination}
            onPageChange={setOrgPage}
          />
        </TabsContent>

        <TabsContent value="branches" className="space-y-4">
          <FilterPanel>
            <SearchInput
              value={branchSearch}
              onChange={(val) => {
                setBranchSearch(val);
                setBranchPage(1);
              }}
              placeholder="Search branches..."
            />
            {canManage && (
              <Button
                size="sm"
                onClick={() => {
                  setEditingBranch(null);
                  setBranchForm({
                    organization_uuid:
                      user?.organization_uuid ?? orgOptions[0]?.uuid ?? "",
                    name: "",
                    code: "",
                    city: "",
                    state: "",
                    country: "India",
                    email: "",
                    phone: "",
                  });
                  setBranchDialogOpen(true);
                }}
              >
                <Plus className="size-4" />
                Add Branch
              </Button>
            )}
          </FilterPanel>

          <DataTable
            columns={branchColumns}
            data={branchesQuery.data?.items ?? []}
            rowKey={(b) => b.uuid}
            isLoading={branchesQuery.isLoading}
            isError={branchesQuery.isError}
            pagination={branchesQuery.data?.pagination}
            onPageChange={setBranchPage}
          />
        </TabsContent>
      </Tabs>

      <Dialog open={orgDialogOpen} onOpenChange={setOrgDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingOrg ? "Edit Organization" : "New Organization"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveOrgMutation.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="org-name">Name</Label>
                <Input
                  id="org-name"
                  required
                  value={orgForm.name}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-code">Code</Label>
                <Input
                  id="org-code"
                  required
                  value={orgForm.code}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, code: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-email">Email</Label>
                <Input
                  id="org-email"
                  type="email"
                  value={orgForm.email}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, email: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="org-phone">Phone</Label>
                <Input
                  id="org-phone"
                  value={orgForm.phone}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, phone: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOrgDialogOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={saveOrgMutation.isPending}>
                Save
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={branchDialogOpen} onOpenChange={setBranchDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingBranch ? "Edit Branch" : "New Branch"}
            </DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              saveBranchMutation.mutate();
            }}
          >
            {isSuperAdmin && !editingBranch && (
              <div className="space-y-1.5">
                <Label htmlFor="branch-org">Organization</Label>
                <select
                  id="branch-org"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={branchForm.organization_uuid}
                  onChange={(e) =>
                    setBranchForm({
                      ...branchForm,
                      organization_uuid: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select organization</option>
                  {orgOptions.map((o) => (
                    <option key={o.uuid} value={o.uuid}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="branch-name">Name</Label>
                <Input
                  id="branch-name"
                  required
                  value={branchForm.name}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="branch-code">Code</Label>
                <Input
                  id="branch-code"
                  required
                  value={branchForm.code}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, code: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="branch-city">City</Label>
                <Input
                  id="branch-city"
                  value={branchForm.city}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, city: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="branch-state">State</Label>
                <Input
                  id="branch-state"
                  value={branchForm.state}
                  onChange={(e) =>
                    setBranchForm({ ...branchForm, state: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBranchDialogOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton isSubmitting={saveBranchMutation.isPending}>
                Save
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={Boolean(deleteOrgTarget)}
        onOpenChange={(open) => !open && setDeleteOrgTarget(null)}
        title="Delete Organization"
        itemName={deleteOrgTarget?.name}
        isPending={deleteOrgMutation.isPending}
        onConfirm={() =>
          deleteOrgTarget
            ? deleteOrgMutation.mutateAsync(deleteOrgTarget.uuid)
            : undefined
        }
      />

      <DeleteDialog
        open={Boolean(deleteBranchTarget)}
        onOpenChange={(open) => !open && setDeleteBranchTarget(null)}
        title="Delete Branch"
        itemName={deleteBranchTarget?.name}
        isPending={deleteBranchMutation.isPending}
        onConfirm={() =>
          deleteBranchTarget
            ? deleteBranchMutation.mutateAsync(deleteBranchTarget.uuid)
            : undefined
        }
      />
    </PageContainer>
  );
}
