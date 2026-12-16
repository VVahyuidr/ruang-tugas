import type { Metadata } from "next";
import { signOutAction } from "@/app/actions/auth";
import { ProfileForm } from "@/components/settings/profile-form";
import { ThemeForm } from "@/components/settings/theme-form";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Pengaturan",
};

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <>
      <PageHeader
        index="04"
        label="Pengaturan"
        title="Pengaturan"
        description="Atur nama tampilan dan tema. Preferensi tersimpan di profil dan dipakai lagi saat Anda masuk dari perangkat lain."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <section className="panel p-5 sm:p-6">
          <h2 className="section-title">Profil</h2>
          <p className="mt-1 text-[0.8125rem] text-muted">
            Nama tampilan dipakai untuk menyapa Anda di dashboard.
          </p>
          <div className="mt-5">
            <ProfileForm displayName={user.profile.display_name} />
          </div>
        </section>

        <div className="space-y-6">
          <section className="panel p-5 sm:p-6">
            <h2 className="section-title">Tema</h2>
            <p className="mt-1 mb-4 text-[0.8125rem] text-muted">
              Pilih tampilan yang nyaman. Perubahan langsung diterapkan.
            </p>
            <ThemeForm initialTheme={user.profile.theme} />
          </section>

          <section className="panel p-5 sm:p-6">
            <h2 className="section-title">Akun</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-[0.75rem] font-semibold text-muted">Email</dt>
                <dd className="mt-0.5 break-all">
                  {user.email ?? "Email tidak tersedia pada sesi ini."}
                </dd>
              </div>
            </dl>
            <form action={signOutAction} className="mt-5 border-t border-line pt-4">
              <SubmitButton
                variant="secondary"
                size="small"
                pendingLabel="Keluar..."
              >
                Keluar dari akun ini
              </SubmitButton>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
