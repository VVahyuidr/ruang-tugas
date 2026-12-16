"use client";

import { DeleteTaskForm } from "@/components/tasks/delete-task-form";
import { Dialog } from "@/components/ui/dialog";
import { useDeleteFeedback } from "@/components/ui/delete-feedback";

type DeleteTaskDialogProps = {
  id: string;
  title: string;
  triggerLabel?: string;
};

export function DeleteTaskDialog({
  id,
  title,
  triggerLabel = "Hapus",
}: DeleteTaskDialogProps) {
  const { clearError } = useDeleteFeedback();

  return (
    <Dialog
      triggerLabel={triggerLabel}
      triggerVariant="quiet"
      triggerSize="small"
      triggerAriaLabel={`Hapus tugas ${title}`}
      title="Hapus tugas?"
      description="Tindakan ini tidak bisa dibatalkan."
      onOpen={() => clearError(id)}
    >
      {({ close }) => (
        <DeleteTaskForm id={id} title={title} onDone={close} />
      )}
    </Dialog>
  );
}
