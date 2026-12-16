"use client";

import { DeleteProjectForm } from "@/components/projects/delete-project-form";
import { Dialog } from "@/components/ui/dialog";

export function DeleteProjectDialog({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  return (
    <Dialog
      triggerLabel="Hapus"
      triggerVariant="quiet"
      triggerSize="small"
      triggerAriaLabel={`Hapus proyek ${name}`}
      title="Hapus proyek?"
      description="Tugas tidak ikut terhapus."
    >
      {({ close }) => (
        <DeleteProjectForm id={id} name={name} onDone={close} />
      )}
    </Dialog>
  );
}
