"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { hasSupabaseEnv, SUPABASE_SETUP_MESSAGE } from "@/lib/env";
import type { FormState } from "@/lib/form-state";
import { safeNextPath } from "@/lib/navigation";
import { getRequestOrigin } from "@/lib/request";
import { createClient } from "@/lib/supabase/server";
import {
  THEME_COOKIE,
  parseThemeCookie,
  resolveThemePreference,
  themeCookieOptions,
} from "@/lib/theme";
import {
  collectFieldErrors,
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@/lib/validation/auth";

function authErrorMessage(message: string) {
  const lowered = message.toLowerCase();

  if (lowered.includes("invalid login credentials")) {
    return "Email atau kata sandi tidak cocok.";
  }
  if (lowered.includes("email not confirmed")) {
    return "Konfirmasi email Anda dulu. Buka tautan yang kami kirim ke kotak masuk.";
  }
  if (lowered.includes("user already registered")) {
    return "Email ini sudah terdaftar. Coba masuk.";
  }
  if (lowered.includes("rate limit") || lowered.includes("too many")) {
    return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
  }
  if (lowered.includes("signups not allowed")) {
    return "Pendaftaran akun baru sedang ditutup.";
  }

  return "Permintaan belum bisa diproses. Coba lagi.";
}

async function syncThemeCookie(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  const cookieStore = await cookies();
  const existing = parseThemeCookie(cookieStore.get(THEME_COOKIE)?.value);
  const { data } = await supabase
    .from("profiles")
    .select("theme")
    .eq("id", userId)
    .maybeSingle();

  const theme = resolveThemePreference(data?.theme, existing);
  cookieStore.set(THEME_COOKIE, theme, themeCookieOptions());
}

export async function signInAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!hasSupabaseEnv()) {
    return { status: "error", message: SUPABASE_SETUP_MESSAGE };
  }

  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali email dan kata sandi.",
      errors: collectFieldErrors(parsed.error),
      values: { email: String(formData.get("email") ?? "") },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(error.message),
      values: { email: parsed.data.email },
    };
  }

  if (data.user) {
    await syncThemeCookie(supabase, data.user.id);
  }

  redirect(safeNextPath(formData.get("next")));
}

export async function signUpAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!hasSupabaseEnv()) {
    return { status: "error", message: SUPABASE_SETUP_MESSAGE };
  }

  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali isian pendaftaran.",
      errors: collectFieldErrors(parsed.error),
      values: {
        displayName: String(formData.get("displayName") ?? ""),
        email: String(formData.get("email") ?? ""),
      },
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { display_name: parsed.data.displayName },
      emailRedirectTo: `${origin}/auth/confirm?next=/dashboard`,
    },
  });

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(error.message),
      values: {
        displayName: parsed.data.displayName,
        email: parsed.data.email,
      },
    };
  }

  if (!data.session) {
    return {
      status: "success",
      message:
        "Permintaan pendaftaran diterima. Jika email ini belum terdaftar, tautan konfirmasi sudah dikirim. Buka tautan itu lalu masuk.",
      values: { email: parsed.data.email },
    };
  }

  if (data.user) {
    await syncThemeCookie(supabase, data.user.id);
  }

  redirect("/dashboard");
}

export async function forgotPasswordAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  if (!hasSupabaseEnv()) {
    return { status: "error", message: SUPABASE_SETUP_MESSAGE };
  }

  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Masukkan email yang valid.",
      errors: collectFieldErrors(parsed.error),
      values: { email: String(formData.get("email") ?? "") },
    };
  }

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  });

  return {
    status: "success",
    message:
      "Jika email tersebut terdaftar, tautan pengaturan ulang kata sandi sudah dikirim. Periksa kotak masuk dan folder spam.",
  };
}

export async function resetPasswordAction(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      status: "error",
      message:
        "Sesi pemulihan tidak ditemukan atau sudah kedaluwarsa. Minta tautan baru.",
    };
  }

  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Periksa kembali kata sandi baru.",
      errors: collectFieldErrors(parsed.error),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      status: "error",
      message: authErrorMessage(error.message),
    };
  }

  redirect("/dashboard?status=password-updated");
}

export async function signOutAction() {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
