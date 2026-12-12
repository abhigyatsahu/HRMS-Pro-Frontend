// src/components/feedback/DeleteDialog.tsx

import { ConfirmDialog } from "./ConfirmDialog";

interface DeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  itemName?: string;
  isPending?: boolean;
  onConfirm: () => unknown | Promise<unknown>;
}

export function DeleteDialog({
  open,
  onOpenChange,
  title = "Delete Record",
  itemName,
  isPending = false,
  onConfirm,
}: DeleteDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={
        itemName
          ? `Are you sure you want to delete "${itemName}"? This action cannot be undone from the list view.`
          : "Are you sure you want to delete this record?"
      }
      confirmLabel="Delete"
      confirmVariant="destructive"
      isPending={isPending}
      onConfirm={onConfirm}
    />
  );
}
