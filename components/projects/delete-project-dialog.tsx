"use client";

import { DeleteProjectForm } from "@/components/projects/delete-project-form";
import { Dialog } from "@/components/ui/dialog";
import { useDeleteFeedback } from "@/components/ui/delete-feedback";

export function DeleteProjectDialog({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const { clearError } = useDeleteFeedback();

  return (
    <Dialog
      triggerLabel="Hapus"
      triggerVariant="quiet"
      triggerSize="small"
      triggerAriaLabel={`Hapus proyek ${name}`}
      title="Hapus proyek?"
      description="Tugas tidak ikut terhapus."
      onOpen={() => clearError(id)}
    >
      {({ close }) => (
        <DeleteProjectForm id={id} name={name} onDone={close} />
      )}
    </Dialog>
  );
}
