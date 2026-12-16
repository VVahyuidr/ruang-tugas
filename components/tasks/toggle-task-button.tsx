"use client";

import { useActionState, useEffect } from "react";
import { toggleTaskAction } from "@/app/actions/tasks";
import { useToast } from "@/components/ui/toast";
import { initialActionResult } from "@/lib/form-state";

type ToggleTaskButtonProps = {
  id: string;
  title: string;
  done: boolean;
};

export function ToggleTaskButton({ id, title, done }: ToggleTaskButtonProps) {
  const [state, formAction, pending] = useActionState(
    toggleTaskAction,
    initialActionResult,
  );
  const { showToast } = useToast();

  const label = pending
    ? `Menyimpan status tugas: ${title}`
    : done
      ? `Buka lagi tugas: ${title}`
      : `Tandai selesai tugas: ${title}`;

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Status tugas diperbarui.");
    }
    if (state.status === "error") {
      showToast(state.message ?? "Status tugas belum berubah.", "error");
    }
  }, [state, showToast]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending || undefined}
        className="group -my-2.5 -ml-2.5 flex h-11 w-11 items-center justify-center rounded-full disabled:cursor-wait"
        aria-label={label}
        aria-pressed={done}
      >
        <span
          aria-hidden="true"
          className={[
            "flex h-6 w-6 items-center justify-center rounded-full border transition-colors",
            pending ? "opacity-60" : "",
            done
              ? "border-success bg-success text-paper"
              : "border-line-strong bg-surface text-transparent group-hover:border-accent group-hover:text-accent",
          ].join(" ")}
        >
          <svg
            viewBox="0 0 16 16"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>
    </form>
  );
}
