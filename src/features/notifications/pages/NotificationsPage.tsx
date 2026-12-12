// src/features/notifications/pages/NotificationsPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCheck, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  deleteData,
  getApiErrorMessage,
  getPaginated,
  postData,
} from "@/api";
import FilterPanel from "@/components/common/FilterPanel";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast-manager";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";

interface NotificationItem {
  uuid: string;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export function NotificationsPage() {
  const [filterRead, setFilterRead] = useState("");
  const [page, setPage] = useState(1);

  const notificationsQuery = useQuery({
    queryKey: [...QUERY_KEYS.notifications.all, page, filterRead],
    queryFn: () =>
      getPaginated<NotificationItem>(API_ENDPOINTS.NOTIFICATIONS.LIST, {
        page,
        is_read: filterRead || undefined,
      }),
  });

  const markReadMutation = useMutation({
    mutationFn: (uuid: string) =>
      postData(API_ENDPOINTS.NOTIFICATIONS.MARK_READ(uuid)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications.unreadCount,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const markAllMutation = useMutation({
    mutationFn: () => postData(API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ),
    onSuccess: () => {
      toast.add({ title: "All notifications marked read", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications.unreadCount,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.NOTIFICATIONS.DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Notification removed", type: "success" });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.notifications.all });
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.notifications.unreadCount,
      });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const columns: DataTableColumn<NotificationItem>[] = [
    {
      key: "title",
      header: "Notification",
      render: (n) => (
        <div className="flex max-w-lg items-start gap-2.5 whitespace-normal">
          {!n.is_read && (
            <span
              aria-hidden="true"
              className="mt-1.5 size-2 shrink-0 rounded-full bg-primary"
            />
          )}
          <div className="space-y-0.5">
            <p
              className={
                n.is_read
                  ? "font-medium text-foreground"
                  : "font-semibold text-foreground"
              }
            >
              {n.title}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {n.message}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "type",
      header: "Type",
      render: (n) => (
        <StatusBadge
          status="INFO"
          tone="neutral"
          showDot={false}
          label={n.notification_type.replace(/_/g, " ")}
        />
      ),
    },
    {
      key: "status",
      header: "State",
      render: (n) => (
        <StatusBadge
          status={n.is_read ? "READ" : "UNREAD"}
          label={n.is_read ? "Read" : "Unread"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (n) => (
        <div className="flex items-center justify-end gap-2">
          {!n.is_read && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => markReadMutation.mutate(n.uuid)}
            >
              Mark Read
            </Button>
          )}
          <Button
            size="xs"
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            aria-label="Delete notification"
            onClick={() => deleteMutation.mutate(n.uuid)}
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Stay informed on leave requests, attendance updates, and announcements."
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={markAllMutation.isPending}
            onClick={() => markAllMutation.mutate()}
          >
            <CheckCheck className="size-4" />
            Mark All Read
          </Button>
        }
      />

      <FilterPanel>
        <div className="flex items-center gap-2">
          <label
            htmlFor="notification-state-filter"
            className="text-xs font-medium text-muted-foreground"
          >
            Filter:
          </label>
          <select
            id="notification-state-filter"
            className="flex h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
            value={filterRead}
            onChange={(e) => {
              setFilterRead(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Notifications</option>
            <option value="false">Unread Only</option>
            <option value="true">Read Only</option>
          </select>
        </div>
      </FilterPanel>

      <DataTable
        columns={columns}
        data={notificationsQuery.data?.items ?? []}
        rowKey={(n) => n.uuid}
        isLoading={notificationsQuery.isLoading}
        isError={notificationsQuery.isError}
        pagination={notificationsQuery.data?.pagination}
        onPageChange={setPage}
      />
    </PageContainer>
  );
}
