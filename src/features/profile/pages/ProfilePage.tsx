// src/features/profile/pages/ProfilePage.tsx

import { useMutation } from "@tanstack/react-query";
import { KeyRound, Shield } from "lucide-react";
import { useState } from "react";

import { API_ENDPOINTS, getApiErrorMessage, postData } from "@/api";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import StatusBadge from "@/components/common/StatusBadge";
import { SubmitButton } from "@/components/forms";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/toast-manager";
import { useAuth } from "@/features/auth";

export function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const changePasswordMutation = useMutation({
    mutationFn: () => postData(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, form),
    onSuccess: () => {
      toast.add({ title: "Password updated successfully", type: "success" });
      setForm({ current_password: "", new_password: "", confirm_password: "" });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const initials = (user?.full_name || user?.email || "U")
    .trim()
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account Settings"
        title="My Profile"
        description="View account identity details and update your security credentials."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard
          title="Account Summary"
          description="Identity and workspace membership associated with your login."
          actions={<Shield className="size-4 text-muted-foreground" aria-hidden="true" />}
        >
          <div className="mb-5 flex items-center gap-4 rounded-xl border bg-muted/30 p-4">
            <Avatar className="size-12 ring-1 ring-border">
              <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                {initials || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="truncate text-base font-semibold text-foreground">
                {user?.full_name || user?.username || "Authenticated User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
            {user?.role && (
              <StatusBadge status="INFO" tone="info" showDot={false} label={user.role.replace(/_/g, " ")} />
            )}
          </div>

          <dl className="divide-y divide-border/70 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Full Name</dt>
              <dd className="font-medium text-foreground">{user?.full_name || "-"}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Username</dt>
              <dd className="font-mono text-xs font-medium text-foreground">
                {user?.username || "-"}
              </dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="font-medium text-foreground">{user?.email || "-"}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-muted-foreground">Organization</dt>
              <dd className="font-medium text-foreground">
                {user?.organization_name ?? "Global"}
              </dd>
            </div>
          </dl>
        </SectionCard>

        <SectionCard
          title="Change Password"
          description="Use a strong, unique password to keep your account secure."
          actions={<KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />}
        >
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              changePasswordMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="current_password">Current Password</Label>
              <Input
                id="current_password"
                type="password"
                required
                value={form.current_password}
                onChange={(e) =>
                  setForm({ ...form, current_password: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new_password">New Password</Label>
              <Input
                id="new_password"
                type="password"
                required
                value={form.new_password}
                onChange={(e) => setForm({ ...form, new_password: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm_password">Confirm New Password</Label>
              <Input
                id="confirm_password"
                type="password"
                required
                value={form.confirm_password}
                onChange={(e) =>
                  setForm({ ...form, confirm_password: e.target.value })
                }
              />
            </div>
            <div className="pt-1">
              <SubmitButton
                isSubmitting={changePasswordMutation.isPending}
                loadingLabel="Updating Password..."
              >
                Update Password
              </SubmitButton>
            </div>
          </form>
        </SectionCard>
      </div>
    </PageContainer>
  );
}
