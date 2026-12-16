"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction } from "@/app/actions/auth";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { initialFormState } from "@/lib/form-state";

type LoginFormProps = {
  next: string;
  configured: boolean;
};

export function LoginForm({ next, configured }: LoginFormProps) {
  const [state, formAction] = useActionState(signInAction, initialFormState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <FormAlert state={state} />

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

      <Field id="password" label="Kata sandi" error={state.errors?.password}>
        <input
          className="field-input"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          maxLength={72}
          disabled={!configured}
        />
      </Field>

      <div className="flex items-center justify-between gap-3 pt-1">
        <Link href="/forgot-password" className="link-quiet text-[0.8125rem]">
          Lupa kata sandi?
        </Link>
        <SubmitButton pendingLabel="Memeriksa..." disabled={!configured}>
          Masuk
        </SubmitButton>
      </div>

      <p className="border-t border-line pt-4 text-[0.8125rem] text-muted">
        Belum punya akun?{" "}
        <Link href="/signup" className="link-quiet font-medium">
          Buat akun
        </Link>
      </p>
    </form>
  );
}
