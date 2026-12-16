import type { FormState } from "@/lib/form-state";

export function FormAlert({ state }: { state: FormState }) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  const isError = state.status === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      className={[
        "rounded-md border px-3 py-2.5 text-[0.8125rem]",
        isError
          ? "border-danger/40 bg-danger-soft text-danger"
          : "border-success/40 bg-success-soft text-success",
      ].join(" ")}
    >
      {state.message}
    </div>
  );
}

export function ConfigNotice({ message }: { message: string }) {
  return (
    <div className="rounded-md border border-line-strong bg-surface px-3 py-3 text-[0.8125rem] text-muted">
      <p className="font-semibold text-ink">Konfigurasi belum lengkap</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}
