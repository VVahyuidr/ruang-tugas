"use client";

import { ProjectForm } from "@/components/projects/project-form";
import { Dialog } from "@/components/ui/dialog";
import type { Project } from "@/lib/database.types";

type ProjectDialogProps = {
  project?: Pick<Project, "id" | "name" | "description" | "color">;
  triggerLabel: string;
  triggerSize?: "small" | "medium";
  triggerVariant?: "primary" | "secondary" | "quiet" | "danger";
};

export function ProjectDialog({
  project,
  triggerLabel,
  triggerSize = "medium",
  triggerVariant = "primary",
}: ProjectDialogProps) {
  return (
    <Dialog
      triggerLabel={triggerLabel}
      triggerVariant={triggerVariant}
      triggerSize={triggerSize}
      triggerAriaLabel={
        project ? `${triggerLabel} proyek ${project.name}` : undefined
      }
      title={project ? "Ubah proyek" : "Proyek baru"}
      description={
        project
          ? "Perbarui nama, warna, atau deskripsi proyek."
          : "Beri nama yang mudah dikenali saat memilih proyek untuk tugas."
      }
    >
      {({ close }) => <ProjectForm project={project} onDone={close} />}
    </Dialog>
  );
}
