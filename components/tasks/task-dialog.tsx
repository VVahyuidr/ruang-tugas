"use client";

import { Dialog } from "@/components/ui/dialog";
import { TaskForm } from "@/components/tasks/task-form";
import type { Task } from "@/lib/database.types";

type TaskDialogProps = {
  projects: { id: string; name: string }[];
  task?: Task;
  triggerLabel: string;
  triggerSize?: "small" | "medium";
  triggerVariant?: "primary" | "secondary" | "quiet" | "danger";
};

export function TaskDialog({
  projects,
  task,
  triggerLabel,
  triggerSize = "medium",
  triggerVariant = "primary",
}: TaskDialogProps) {
  return (
    <Dialog
      triggerLabel={triggerLabel}
      triggerVariant={triggerVariant}
      triggerSize={triggerSize}
      triggerAriaLabel={
        task ? `${triggerLabel} tugas ${task.title}` : undefined
      }
      title={task ? "Ubah tugas" : "Tugas baru"}
      description={
        task
          ? "Perbarui isi, status, atau tenggat tugas ini."
          : "Isi judul, lalu lengkapi detail yang relevan."
      }
      size="wide"
    >
      {({ close }) => (
        <TaskForm task={task} projects={projects} onDone={close} />
      )}
    </Dialog>
  );
}
