"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

export function ForgotPasswordForm({ configured }: { configured: boolean }) {
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert state={state} />

      <Field
        id="email"
        label="Email"
        hint="Kami mengirim tautan pengaturan ulang ke alamat ini."
        error={state.errors?.email}
      >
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

      <div className="pt-1">
        <SubmitButton
          pendingLabel="Mengirim tautan..."
          className="w-full"
          disabled={!configured}
        >
          Kirim tautan
        </SubmitButton>
      </div>

      <p className="border-t border-line pt-4 text-[0.8125rem] text-muted">
        Ingat kata sandi?{" "}
        <Link href="/login" className="link-quiet font-medium">
          Kembali ke halaman masuk
        </Link>
      </p>
    </form>
  );
}
