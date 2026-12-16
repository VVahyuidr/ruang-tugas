"use client";

import { useActionState, useEffect } from "react";
import { deleteTaskAction } from "@/app/actions/tasks";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { initialActionResult } from "@/lib/form-state";

export function DeleteTaskForm({
  id,
  title,
  onDone,
}: {
  id: string;
  title: string;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(
    deleteTaskAction,
    initialActionResult,
  );
  const { showToast } = useToast();

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Tugas dihapus.");
      onDone();
    }
    if (state.status === "error") {
      showToast(state.message ?? "Tugas belum bisa dihapus.", "error");
    }
  }, [state, showToast, onDone]);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-muted">
        Tugas <span className="font-semibold text-ink">{title}</span> akan
        dihapus permanen. Tindakan ini tidak bisa dibatalkan.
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
          Hapus tugas
        </SubmitButton>
      </div>
    </form>
  );
}
