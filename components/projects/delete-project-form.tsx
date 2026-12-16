"use client";

import { useDeleteFeedback } from "@/components/ui/delete-feedback";
import { SubmitButton } from "@/components/ui/submit-button";

export function DeleteProjectForm({
  id,
  name,
  onDone,
}: {
  id: string;
  name: string;
  onDone: () => void;
}) {
  const { deleteAction, errorFor } = useDeleteFeedback();
  const error = errorFor(id);

  return (
    <form
      action={async (formData) => {
        const result = await deleteAction(id, formData);
        if (result.status === "success") {
          onDone();
        }
      }}
      className="space-y-4"
    >
      <input type="hidden" name="id" value={id} />
      <p className="text-sm text-muted">
        Proyek <span className="font-semibold text-ink">{name}</span> akan
        dihapus. Tugas di dalamnya tetap tersimpan dan menjadi tanpa proyek.
      </p>
      {error ? (
        <p role="alert" className="text-[0.8125rem] font-medium text-danger">
          {error}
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
