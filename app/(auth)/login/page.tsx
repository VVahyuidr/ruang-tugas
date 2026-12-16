import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { ConfigNotice } from "@/components/ui/form-alert";
import { hasSupabaseEnv, SUPABASE_SETUP_MESSAGE } from "@/lib/env";
import { safeNextPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Masuk",
};

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const error = typeof params.error === "string" ? params.error : "";
  const configured = hasSupabaseEnv();

  return (
    <div>
      <p className="index-numeral">01 / Akun</p>
      <h1 className="display-title mt-3">Masuk ke ruang kerja</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        Gunakan email dan kata sandi akun Anda untuk melanjutkan.
      </p>

      {error === "confirm" ? (
        <p
          role="alert"
          className="mt-5 rounded-md border border-danger/40 bg-danger-soft px-3 py-2.5 text-[0.8125rem] text-danger"
        >
          Tautan konfirmasi tidak berlaku lagi. Minta tautan baru dengan masuk
          ulang atau gunakan lupa kata sandi.
        </p>
      ) : null}

      {!configured ? (
        <div className="mt-5">
          <ConfigNotice message={SUPABASE_SETUP_MESSAGE} />
        </div>
      ) : null}

      <div className="mt-6">
        <LoginForm next={next} configured={configured} />
      </div>
    </div>
  );
}
