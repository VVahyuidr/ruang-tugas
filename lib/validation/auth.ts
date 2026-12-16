import { z } from "zod";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, { error: "Email wajib diisi." })
  .email({ error: "Masukkan alamat email yang valid." });

export const passwordField = z
  .string()
  .min(8, { error: "Kata sandi minimal 8 karakter." })
  .max(72, { error: "Kata sandi maksimal 72 karakter." })
  .regex(/[A-Za-z]/, { error: "Kata sandi perlu memuat huruf." })
  .regex(/[0-9]/, { error: "Kata sandi perlu memuat angka." });

export const signUpSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, { error: "Nama minimal 2 karakter." })
    .max(80, { error: "Nama maksimal 80 karakter." }),
  email: emailField,
  password: passwordField,
});

export const signInSchema = z.object({
  email: emailField,
  password: z.string().min(1, { error: "Kata sandi wajib diisi." }),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const resetPasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z
      .string()
      .min(1, { error: "Konfirmasi kata sandi wajib diisi." }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    error: "Konfirmasi kata sandi belum sama.",
    path: ["confirmPassword"],
  });

export function collectFieldErrors(error: z.ZodError) {
  const errors: Record<string, string> = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !errors[key]) {
      errors[key] = issue.message;
    }
  }

  return errors;
}
