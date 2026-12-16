"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

export function SignUpForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useActionState(signUpAction, initialFormState);

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <FormAlert state={state} />
        <p className="text-sm text-muted">
          Setelah email dikonfirmasi, masuk untuk mulai menata proyek dan tugas.
        </p>
        <Link href="/login" className="btn btn-primary w-full">
          Ke halaman masuk
        </Link>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert state={state} />

      <Field
        id="displayName"
        label="Nama tampilan"
        hint="Dipakai untuk menyapa Anda di dashboard."
        error={state.errors?.displayName}
      >
        <input
          className="field-input"
          type="text"
          name="displayName"
          autoComplete="name"
          defaultValue={state.values?.displayName ?? ""}
          required
          minLength={2}
          maxLength={80}
          disabled={!configured}
        />
      </Field>

      <Field id="email" label="Email" error={state.errors?.email}>
        <input
          className="field-input"
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          defaultValue={state.values?.email ?? ""}
          required
          maxLength={254}
          disabled={!configured}
        />
      </Field>

      <Field
        id="password"
        label="Kata sandi"
        hint="Minimal 8 karakter, memuat huruf dan angka."
        error={state.errors?.password}
      >
        <input
          className="field-input"
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          disabled={!configured}
        />
      </Field>

      <div className="pt-1">
        <SubmitButton
          pendingLabel="Membuat akun..."
          className="w-full"
          disabled={!configured}
        >
          Buat akun
        </SubmitButton>
      </div>

      <p className="border-t border-line pt-4 text-[0.8125rem] text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="link-quiet font-medium">
          Masuk
        </Link>
      </p>
    </form>
  );
}
