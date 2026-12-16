"use client";

import { useActionState, useEffect } from "react";
import { updateProfileAction } from "@/app/actions/profile";
import { Field } from "@/components/ui/field";
import { FormAlert } from "@/components/ui/form-alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { useToast } from "@/components/ui/toast";
import { initialFormState } from "@/lib/form-state";

export function ProfileForm({ displayName }: { displayName: string }) {
  const [state, formAction] = useActionState(
    updateProfileAction,
    initialFormState,
  );
  const { showToast } = useToast();

  useEffect(() => {
    if (state.status === "success") {
      showToast(state.message ?? "Nama tampilan diperbarui.");
    }
    if (state.status === "error" && !state.errors) {
      showToast(state.message ?? "Nama tampilan belum tersimpan.", "error");
    }
  }, [state, showToast]);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormAlert state={state} />
      <Field
        id="displayName"
        label="Nama tampilan"
        hint="Nama ini muncul di dashboard dan menu akun."
        error={state.errors?.displayName}
      >
        <input
          className="field-input"
          type="text"
          name="displayName"
          defaultValue={state.values?.displayName ?? displayName}
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
        />
      </Field>
      <SubmitButton pendingLabel="Menyimpan...">
        Simpan nama
      </SubmitButton>
    </form>
  );
}
