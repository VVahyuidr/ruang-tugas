import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ConfigNotice } from "@/components/ui/form-alert";
import { getCurrentUser } from "@/lib/auth";
import { hasSupabaseEnv, SUPABASE_SETUP_MESSAGE } from "@/lib/env";

export const metadata: Metadata = {
  title: "Kata sandi baru",
};

export default async function ResetPasswordPage() {
  const configured = hasSupabaseEnv();
  const user = configured ? await getCurrentUser() : null;

  return (
    <div>
      <p className="index-numeral">01 / Akun</p>
      <h1 className="display-title mt-3">Kata sandi baru</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Pilih kata sandi baru untuk akun Anda.
      </p>

      {!configured ? (
        <div className="mt-5">
          <ConfigNotice message={SUPABASE_SETUP_MESSAGE} />
        </div>
      ) : null}

      {configured && !user ? (
        <div className="panel mt-6 space-y-3 p-4">
          <p className="text-sm text-ink">
            Sesi pemulihan tidak ditemukan atau sudah kedaluwarsa.
          </p>
          <p className="text-[0.8125rem] text-muted">
            Minta tautan baru, lalu buka dari email yang sama.
          </p>
          <Link href="/forgot-password" className="btn btn-primary">
            Minta tautan baru
          </Link>
        </div>
      ) : null}

      {user ? (
        <div className="mt-6">
          <p className="mb-4 rounded-md border border-line bg-surface px-3 py-2 text-[0.8125rem] text-muted">
            Masuk sebagai {user.email ?? user.profile.display_name}
          </p>
          <ResetPasswordForm />
        </div>
      ) : null}
    </div>
  );
}
