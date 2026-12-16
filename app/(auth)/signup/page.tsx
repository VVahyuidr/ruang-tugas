import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/signup-form";
import { ConfigNotice } from "@/components/ui/form-alert";
import { hasSupabaseEnv, SUPABASE_SETUP_MESSAGE } from "@/lib/env";

export const metadata: Metadata = {
  title: "Buat akun",
};

export default function SignUpPage() {
  const configured = hasSupabaseEnv();

  return (
    <div>
      <p className="index-numeral">01 / Akun</p>
      <h1 className="display-title mt-3">Buat ruang kerja</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Satu akun untuk menyimpan proyek dan tugas Anda di semua sesi.
      </p>

      {!configured ? (
        <div className="mt-5">
          <ConfigNotice message={SUPABASE_SETUP_MESSAGE} />
        </div>
      ) : null}

      <div className="mt-6">
        <SignUpForm configured={configured} />
      </div>
    </div>
  );
}
