"use client";

import { useActionState, useEffect } from "react";
import { saveProjectAction } from "@/app/actions/projects";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import type { Project } from "@/lib/database.types";
import { initialFormState } from "@/lib/form-state";
import { PROJECT_COLOR_OPTIONS } from "@/lib/projects/colors";

type ProjectFormProps = {
  project?: Pick<Project, "id" | "name" | "description" | "color">;
  onDone: () => void;
};

export function ProjectForm({ project, onDone }: ProjectFormProps) {
  const [state, formAction] = useActionState(
    saveProjectAction,
    initialFormState,
  );
  const { showToast } = useToast();

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Proyek disimpan.");
      onDone();
    }
    if (state.status === "error" && !state.errors) {
      showToast(state.message ?? "Proyek belum tersimpan.", "error");
    }
  }, [state, showToast, onDone]);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      <FormAlert state={state} />

      <Field id="name" label="Nama proyek" error={state.errors?.name}>
        <input
          className="field-input"
          type="text"
          name="name"
          defaultValue={state.values?.name ?? project?.name ?? ""}
          required
          maxLength={120}
          placeholder="Contoh: Penataan rumah"
        />
      </Field>

      <Field
        id="description"
        label="Deskripsi"
        optional
        hint="Cukup satu atau dua kalimat tentang arah proyek ini."
        error={state.errors?.description}
      >
        <textarea
          className="field-input"
          name="description"
          defaultValue={state.values?.description ?? project?.description ?? ""}
          maxLength={2000}
          rows={3}
        />
      </Field>

      <Field
        id="color"
        label="Warna penanda"
        hint="Dipakai sebagai titik penanda di kartu proyek. Nama proyek tetap penanda utama."
        error={state.errors?.color}
      >
        <select
          className="field-input"
          name="color"
          defaultValue={state.values?.color || project?.color || "clay"}
        >
          {PROJECT_COLOR_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-secondary" onClick={onDone}>
          Batal
        </button>
        <SubmitButton pendingLabel="Menyimpan...">
          {project ? "Simpan perubahan" : "Buat proyek"}
        </SubmitButton>
      </div>
    </form>
  );
}
