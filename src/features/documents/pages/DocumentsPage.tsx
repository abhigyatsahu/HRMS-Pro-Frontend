// src/features/documents/pages/DocumentsPage.tsx

import { useMutation, useQuery } from "@tanstack/react-query";
import { Download, FileText, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  API_ENDPOINTS,
  deleteData,
  getApiErrorMessage,
  getPaginated,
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
import { useAuth, usePermission } from "@/features/auth";
import { apiClient } from "@/lib/axios";
import { queryClient, QUERY_KEYS } from "@/lib/react-query";
import { downloadService } from "@/services/download.service";

interface DocumentItem {
  uuid: string;
  employee_code: string;
  employee_name: string;
  document_type: string;
  title: string;
  file_name: string;
  file_size: number;
  uploaded_by_email: string | null;
  created_at: string;
}

interface EmployeeOption {
  uuid: string;
  user_uuid?: string | null;
  employee_code: string;
  full_name: string;
}

const DOC_TYPES = [
  "ID_PROOF",
  "RESUME",
  "OFFER_LETTER",
  "CONTRACT",
  "EXPERIENCE_LETTER",
  "EDUCATION",
  "TAX",
  "OTHER",
];

export function DocumentsPage() {
  const { user } = useAuth();
  const canManage = usePermission(PERMISSIONS.DOCUMENT_MANAGE);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DocumentItem | null>(null);
  const [employeeUuid, setEmployeeUuid] = useState("");
  const [documentType, setDocumentType] = useState("OTHER");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const docsQuery = useQuery({
    queryKey: [...QUERY_KEYS.documents.all, page, search],
    queryFn: () =>
      getPaginated<DocumentItem>(API_ENDPOINTS.DOCUMENTS.LIST, {
        page,
        search: search || undefined,
      }),
  });

  const employeesQuery = useQuery({
    queryKey: [...QUERY_KEYS.employees.all, "doc-options"],
    queryFn: () =>
      getPaginated<EmployeeOption>(API_ENDPOINTS.EMPLOYEES.LIST, {
        page_size: 100,
      }),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file) {
        throw new Error("Please select a file.");
      }
      const formData = new FormData();
      formData.append("employee", employeeUuid);
      formData.append("document_type", documentType);
      formData.append("title", title);
      formData.append("notes", notes);
      formData.append("file", file);
      const response = await apiClient.post(
        API_ENDPOINTS.DOCUMENTS.LIST,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      toast.add({ title: "Document uploaded", type: "success" });
      setUploadOpen(false);
      setTitle("");
      setNotes("");
      setFile(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (uuid: string) =>
      deleteData(API_ENDPOINTS.DOCUMENTS.DETAIL(uuid)),
    onSuccess: () => {
      toast.add({ title: "Document deleted", type: "success" });
      setDeleteTarget(null);
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.documents.all });
    },
    onError: (err) => toast.add({ title: getApiErrorMessage(err), type: "error" }),
  });

  const handleDownload = async (doc: DocumentItem) => {
    try {
      const response = await apiClient.get(
        API_ENDPOINTS.DOCUMENTS.DOWNLOAD(doc.uuid),
        {
          responseType: "blob",
        }
      );
      downloadService.download(
        response.data as Blob,
        doc.file_name || "document"
      );
    } catch (err) {
      toast.add({ title: getApiErrorMessage(err), type: "error" });
    }
  };

  const columns: DataTableColumn<DocumentItem>[] = [
    {
      key: "title",
      header: "Document",
      render: (d) => (
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">{d.title}</p>
            <p className="truncate text-xs text-muted-foreground">{d.file_name}</p>
          </div>
        </div>
      ),
    },
    {
      key: "type",
      header: "Category",
      render: (d) => (
        <StatusBadge
          status="INFO"
          tone="info"
          showDot={false}
          label={d.document_type.replace(/_/g, " ")}
        />
      ),
    },
    {
      key: "emp",
      header: "Employee",
      render: (d) => (
        <div>
          <p className="font-medium text-foreground">{d.employee_name}</p>
          <p className="tabular-nums font-mono text-xs text-muted-foreground">
            {d.employee_code}
          </p>
        </div>
      ),
    },
    {
      key: "size",
      header: "Size",
      render: (d) => (
        <span className="tabular-nums text-xs text-muted-foreground">
          {Math.max(1, Math.round(d.file_size / 1024))} KB
        </span>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (d) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="xs"
            variant="outline"
            onClick={() => void handleDownload(d)}
          >
            <Download className="size-3.5" />
            Download
          </Button>
          {canManage && (
            <Button
              size="xs"
              variant="ghost"
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              aria-label="Delete document"
              onClick={() => setDeleteTarget(d)}
            >
              <Trash2 className="size-3.5" />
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
        eyebrow="Records Vault"
        title="Documents"
        description="Securely upload, organize, and download employee files."
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEmployeeUuid(
                myEmployee?.uuid ?? employeesQuery.data?.items[0]?.uuid ?? ""
              );
              setUploadOpen(true);
            }}
          >
            <Plus className="size-4" />
            Upload Document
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
          placeholder="Search documents or employee..."
        />
      </FilterPanel>

      <DataTable
        columns={columns}
        data={docsQuery.data?.items ?? []}
        rowKey={(d) => d.uuid}
        isLoading={docsQuery.isLoading}
        isError={docsQuery.isError}
        pagination={docsQuery.data?.pagination}
        onPageChange={setPage}
      />

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Employee Document</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              uploadMutation.mutate();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="doc-employee">Employee</Label>
              <select
                id="doc-employee"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={employeeUuid}
                onChange={(e) => setEmployeeUuid(e.target.value)}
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
              <Label htmlFor="doc-type">Document Type</Label>
              <select
                id="doc-type"
                className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
              >
                {DOC_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-title">Title</Label>
              <Input
                id="doc-title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-file">
                File (PDF, Image, Office Docs, max 10 MB)
              </Label>
              <Input
                id="doc-file"
                type="file"
                required
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-notes">Notes</Label>
              <Input
                id="doc-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
              >
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={uploadMutation.isPending}
                loadingLabel="Uploading..."
              >
                Upload
              </SubmitButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Document"
        itemName={deleteTarget?.title}
        isPending={deleteMutation.isPending}
        onConfirm={() =>
          deleteTarget ? deleteMutation.mutateAsync(deleteTarget.uuid) : undefined
        }
      />
    </PageContainer>
  );
}
