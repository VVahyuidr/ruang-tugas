import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { ConfigNotice } from "@/components/ui/form-alert";
import { hasSupabaseEnv, SUPABASE_SETUP_MESSAGE } from "@/lib/env";

export const metadata: Metadata = {
  title: "Lupa kata sandi",
};

export default function ForgotPasswordPage() {
  const configured = hasSupabaseEnv();

  return (
    <div>
      <p className="index-numeral">01 / Akun</p>
      <h1 className="display-title mt-3">Atur ulang kata sandi</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Masukkan email akun. Kami mengirim tautan untuk membuat kata sandi baru.
      </p>

      {!configured ? (
        <div className="mt-5">
          <ConfigNotice message={SUPABASE_SETUP_MESSAGE} />
        </div>
      ) : null}

      <div className="mt-6">
        <ForgotPasswordForm configured={configured} />
      </div>
    </div>
  );
}
