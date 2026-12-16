"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import type { ActionResult, FormState } from "@/lib/form-state";
import { createClient } from "@/lib/supabase/server";
import {
  THEME_COOKIE,
  isThemePreference,
  themeCookieOptions,
} from "@/lib/theme";
import type { ThemePreference } from "@/lib/database.types";
import {
  collectFieldErrors,
  profileSchema,
} from "@/lib/validation/entities";

export async function updateProfileAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali nama tampilan.",
      errors: collectFieldErrors(parsed.error),
      values: { displayName: String(formData.get("displayName") ?? "") },
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      status: "error",
      message: "Sesi sudah berakhir. Masuk kembali untuk menyimpan perubahan.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      status: "error",
      message: "Nama tampilan belum tersimpan. Coba lagi.",
      values: { displayName: parsed.data.displayName },
    };
  }

  revalidatePath("/", "layout");
  return {
    status: "success",
    message: "Nama tampilan diperbarui.",
    values: { displayName: parsed.data.displayName },
  };
}

export async function updateThemeAction(
  theme: ThemePreference,
): Promise<ActionResult> {
  if (!isThemePreference(theme)) {
    return { status: "error", message: "Pilihan tema tidak dikenal." };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      status: "error",
      message: "Sesi sudah berakhir. Masuk kembali untuk menyimpan tema.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update({ theme })
    .eq("id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      status: "error",
      message: "Tema belum tersimpan di profil. Coba lagi.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE, theme, themeCookieOptions());

  revalidatePath("/", "layout");
  return { status: "success" };
}
