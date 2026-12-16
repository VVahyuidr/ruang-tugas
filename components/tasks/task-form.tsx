"use client";

import { useActionState, useEffect } from "react";
import { saveTaskAction } from "@/app/actions/tasks";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import type { Task } from "@/lib/database.types";
import { initialFormState } from "@/lib/form-state";

type TaskFormProps = {
  task?: Task;
  projects: { id: string; name: string }[];
  onDone: () => void;
};

export function TaskForm({ task, projects, onDone }: TaskFormProps) {
  const [state, formAction] = useActionState(saveTaskAction, initialFormState);
  const { showToast } = useToast();

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Tugas disimpan.");
      onDone();
    }
    if (state.status === "error" && !state.errors) {
      showToast(state.message ?? "Tugas belum tersimpan.", "error");
    }
  }, [state, showToast, onDone]);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {task ? <input type="hidden" name="id" value={task.id} /> : null}
      <FormAlert state={state} />

      <Field id="title" label="Judul tugas" error={state.errors?.title}>
        <input
          className="field-input"
          type="text"
          name="title"
          defaultValue={state.values?.title ?? task?.title ?? ""}
          required
          maxLength={200}
          placeholder="Contoh: Susun ringkasan rapat"
        />
      </Field>

      <Field
        id="description"
        label="Deskripsi"
        optional
        error={state.errors?.description}
      >
        <textarea
          className="field-input"
          name="description"
          defaultValue={state.values?.description ?? task?.description ?? ""}
          maxLength={5000}
          rows={4}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="status" label="Status" error={state.errors?.status}>
          <select
            className="field-input"
            name="status"
            defaultValue={state.values?.status ?? task?.status ?? "todo"}
          >
            <option value="todo">Belum dikerjakan</option>
            <option value="in_progress">Sedang dikerjakan</option>
            <option value="done">Selesai</option>
          </select>
        </Field>

        <Field id="priority" label="Prioritas" error={state.errors?.priority}>
          <select
            className="field-input"
            name="priority"
            defaultValue={state.values?.priority ?? task?.priority ?? "normal"}
          >
            <option value="high">Tinggi</option>
            <option value="normal">Sedang</option>
            <option value="low">Rendah</option>
          </select>
        </Field>

        <Field id="projectId" label="Proyek" optional error={state.errors?.projectId}>
          <select
            className="field-input"
            name="projectId"
            defaultValue={
              state.values?.projectId ?? task?.project_id ?? ""
            }
          >
            <option value="">Tanpa proyek</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </Field>

        <Field
          id="dueDate"
          label="Tenggat"
          optional
          hint="Tanggal dalam zona waktu Asia/Jakarta."
          error={state.errors?.dueDate}
        >
          <input
            className="field-input"
            type="date"
            name="dueDate"
            defaultValue={state.values?.dueDate ?? task?.due_date ?? ""}
          />
        </Field>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-secondary" onClick={onDone}>
          Batal
        </button>
        <SubmitButton pendingLabel="Menyimpan...">
          {task ? "Simpan perubahan" : "Buat tugas"}
        </SubmitButton>
      </div>
    </form>
  );
}
