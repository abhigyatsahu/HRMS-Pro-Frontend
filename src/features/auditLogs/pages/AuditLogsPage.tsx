// src/features/auditLogs/pages/AuditLogsPage.tsx

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { API_ENDPOINTS, getPaginated } from "@/api";
import FilterPanel from "@/components/common/FilterPanel";
import PageContainer from "@/components/common/PageContainer";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { DataTable, type DataTableColumn } from "@/components/data-display";
import { SearchInput } from "@/components/forms";
import { QUERY_KEYS } from "@/lib/react-query";

interface AuditLogItem {
  uuid: string;
  actor_email: string | null;
  action: string;
  resource_type: string;
  resource_uuid: string;
  details: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
}

export function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const logsQuery = useQuery({
    queryKey: [...QUERY_KEYS.auditLogs.all, page, search],
    queryFn: () =>
      getPaginated<AuditLogItem>(API_ENDPOINTS.AUDIT_LOGS.LIST, {
        page,
        search: search || undefined,
      }),
  });

  const columns: DataTableColumn<AuditLogItem>[] = [
    {
      key: "action",
      header: "Action",
      render: (l) => <StatusBadge status={l.action} showDot={false} />,
    },
    {
      key: "res",
      header: "Resource",
      render: (l) => (
        <span className="font-medium text-foreground">{l.resource_type}</span>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      render: (l) => (
        <span className="text-muted-foreground">
          {l.actor_email || "System"}
        </span>
      ),
    },
    {
      key: "ip",
      header: "IP Address",
      render: (l) => (
        <span className="tabular-nums font-mono text-xs text-muted-foreground">
          {l.ip_address || "-"}
        </span>
      ),
    },
    {
      key: "when",
      header: "Timestamp",
      render: (l) => (
        <span className="tabular-nums text-xs text-muted-foreground">
          {new Date(l.created_at).toLocaleString()}
        </span>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Security & Compliance"
        title="Audit Logs"
        description="Review sensitive administrative, payroll, and user access actions."
      />

      <FilterPanel>
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search action, resource, or actor email..."
        />
      </FilterPanel>

      <DataTable
        columns={columns}
        data={logsQuery.data?.items ?? []}
        rowKey={(l) => l.uuid}
        isLoading={logsQuery.isLoading}
        isError={logsQuery.isError}
        pagination={logsQuery.data?.pagination}
        onPageChange={setPage}
      />
    </PageContainer>
  );
}
