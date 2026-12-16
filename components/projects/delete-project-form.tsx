"use client";

import { useActionState, useEffect } from "react";
import { deleteProjectAction } from "@/app/actions/projects";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { initialActionResult } from "@/lib/form-state";

export function DeleteProjectForm({
  id,
  name,
  onDone,
}: {
  id: string;
  name: string;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    deleteProjectAction,
    initialActionResult,
  );
  const { showToast } = useToast();

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Proyek dihapus.");
      onDone();
    }
    if (state.status === "error") {
      showToast(state.message ?? "Proyek belum bisa dihapus.", "error");
    }
  }, [state, showToast, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-muted">
        Proyek <span className="font-semibold text-ink">{name}</span> akan
        dihapus. Tugas di dalamnya tetap tersimpan dan menjadi tanpa proyek.
      </p>
      {state.status === "error" ? (
        <p role="alert" className="text-[0.8125rem] font-medium text-danger">
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" className="btn btn-secondary" onClick={onDone}>
          Batal
        </button>
        <SubmitButton variant="danger" pendingLabel="Menghapus...">
          Hapus proyek
        </SubmitButton>
      </div>
    </form>
  );
}
