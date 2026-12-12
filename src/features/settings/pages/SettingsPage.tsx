// src/features/settings/pages/SettingsPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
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
import { USER_ROLES } from "@/constants/roles.constants";
import { useAuth } from "@/features/auth";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface UserAccountItem {
  uuid: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: string;
  organization_name: string | null;
  is_active: boolean;
}

const ROLE_OPTIONS = [
  USER_ROLES.ADMIN,
  USER_ROLES.HR_MANAGER,
  USER_ROLES.MANAGER,
  USER_ROLES.EMPLOYEE,
];

function getInitials(label: string): string {
  return label
    .trim()
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function SettingsPage() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === USER_ROLES.SUPER_ADMIN;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    role: USER_ROLES.EMPLOYEE as string,
    organization: "",
  });

  const orgsQuery = useQuery({
    queryKey: [...QUERY_KEYS.organizations.all, "settings-options"],
    queryFn: () =>
      getPaginated<{ uuid: string; name: string }>(
        API_ENDPOINTS.ORGANIZATIONS.LIST,
        { page_size: 100 }
      ),
    enabled: isSuperAdmin,
  });

  const usersQuery = useQuery({
    queryKey: [...QUERY_KEYS.auth.users, page, search],
    queryFn: () =>
      getPaginated<UserAccountItem>(API_ENDPOINTS.AUTH.USERS, {
        page,
        search: search || undefined,
      }),
  });

  const createUserMutation = useMutation({
    mutationFn: () =>
      postData(API_ENDPOINTS.AUTH.USERS, {
        ...form,
        organization:
          (isSuperAdmin ? form.organization : user?.organization_uuid) ||
          undefined,
      }),
    onSuccess: () => {
      toast.add({ title: "User account created", type: "success" });
      setCreateOpen(false);
      setForm({
        username: "",
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        role: USER_ROLES.EMPLOYEE,
        organization: "",
      });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.users });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: (account: UserAccountItem) =>
      patchData(API_ENDPOINTS.AUTH.USER_DETAIL(account.uuid), {
        is_active: !account.is_active,
      }),
    onSuccess: () => {
      toast.add({ title: "User status updated", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.users });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const columns: DataTableColumn<UserAccountItem>[] = [
    {
      key: "name",
      header: "User",
      render: (u) => {
        const displayName = u.full_name || u.username;
        return (
          <div className="flex items-center gap-3">
            <Avatar size="sm" className="ring-1 ring-border">
              <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                {getInitials(displayName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {displayName}
              </p>
              <p className="truncate text-xs text-muted-foreground">{u.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "role",
      header: "Role",
      render: (u) => (
        <StatusBadge
          status="INFO"
          tone="info"
          showDot={false}
          label={u.role.replace(/_/g, " ")}
        />
      ),
    },
    {
      key: "org",
      header: "Organization",
      render: (u) => (
        <span className="text-muted-foreground">
          {u.organization_name ?? "Global"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (u) => (
        <StatusBadge
          status={u.is_active ? "ACTIVE" : "INACTIVE"}
          label={u.is_active ? "Active" : "Disabled"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (u) =>
        u.uuid !== user?.uuid ? (
          <Button
            size="xs"
            variant={u.is_active ? "outline" : "default"}
            onClick={() => toggleActiveMutation.mutate(u)}
          >
            {u.is_active ? "Deactivate" : "Activate"}
          </Button>
        ) : (
          <span className="text-xs font-medium text-muted-foreground">
            Current user
          </span>
        ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Administration"
        title="Settings & User Access"
        description="Manage organization user accounts and role assignments."
        actions={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" />
            Add User
          </Button>
        }
      />

      <FilterPanel>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search users by name, username, or email..."
        />
      </FilterPanel>

      <DataTable
        columns={columns}
        data={usersQuery.data?.items ?? []}
        rowKey={(u) => u.uuid}
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        pagination={usersQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create User Account</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              createUserMutation.mutate();
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="user-username">Username</Label>
                <Input
                  id="user-username"
                  required
                  value={form.username}
                  onChange={(e) =>
                    setForm({ ...form, username: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="user-email">Email</Label>
                <Input
                  id="user-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="user-first">First Name</Label>
                <Input
                  id="user-first"
                  value={form.first_name}
                  onChange={(e) =>
                    setForm({ ...form, first_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="user-last">Last Name</Label>
                <Input
                  id="user-last"
                  value={form.last_name}
                  onChange={(e) =>
                    setForm({ ...form, last_name: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="user-role">Role</Label>
              <select
                id="user-role"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {(isSuperAdmin
                  ? [USER_ROLES.SUPER_ADMIN, ...ROLE_OPTIONS]
                  : ROLE_OPTIONS
                ).map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
            {isSuperAdmin && form.role !== USER_ROLES.SUPER_ADMIN && (
              <div className="space-y-1.5">
                <Label htmlFor="user-org">Organization</Label>
                <select
                  id="user-org"
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                  value={form.organization}
                  onChange={(e) =>
                    setForm({ ...form, organization: e.target.value })
                  }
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
              <Label htmlFor="user-password">Initial Password</Label>
              <Input
                id="user-password"
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={createUserMutation.isPending}
                loadingLabel="Creating..."
              >
                Create User
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
