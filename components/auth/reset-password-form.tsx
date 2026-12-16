"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

export function ResetPasswordForm() {
  const [state, formAction] = useActionState(
    resetPasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert state={state} />

      <Field
        id="password"
        label="Kata sandi baru"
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
        />
      </Field>

      <Field
        id="confirmPassword"
        label="Ulangi kata sandi baru"
        error={state.errors?.confirmPassword}
      >
        <input
          className="field-input"
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
        />
      </Field>

      <div className="pt-1">
        <SubmitButton pendingLabel="Menyimpan..." className="w-full">
          Simpan kata sandi
        </SubmitButton>
      </div>
    </form>
  );
}
