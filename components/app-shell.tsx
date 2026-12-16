import Link from "next/link";
import type { ReactNode } from "react";
import { signOutAction } from "@/app/actions/auth";
import { MobileNav } from "@/components/mobile-nav";
import { Nav } from "@/components/nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { SubmitButton } from "@/components/ui/submit-button";
import type { SessionUser } from "@/lib/auth";
import { formatLongDateId } from "@/lib/tasks/date";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("") || "RT";
}

export function AppShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const dateLabel = formatLongDateId();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <a href="#main" className="skip-link">
        Lewati ke konten
      </a>

      <aside className="hidden border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
        <div className="px-5 pb-6 pt-7">
          <Link
            href="/dashboard"
            className="font-display text-[1.375rem] font-medium tracking-tight"
          >
            RuangTugas
          </Link>
          <p className="mt-1 text-[0.75rem] text-muted">Meja kerja pribadi</p>
        </div>

        <nav aria-label="Navigasi utama" className="px-3">
          <Nav />
        </nav>

        <div className="mt-auto border-t border-line p-4">
          <div className="mb-3 flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-strong bg-paper text-[0.75rem] font-semibold"
            >
              {initials(user.profile.display_name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user.profile.display_name}
              </p>
              {user.email ? (
                <p className="truncate text-[0.75rem] text-muted">
                  {user.email}
                </p>
              ) : null}
            </div>
          </div>
          <form action={signOutAction}>
            <SubmitButton
              variant="secondary"
              size="small"
              pendingLabel="Keluar..."
              className="w-full"
            >
              Keluar
            </SubmitButton>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-paper">
          <div className="mx-auto flex min-h-[60px] w-full max-w-[1120px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3 lg:hidden">
              <MobileNav user={user} />
              <Link
                href="/dashboard"
                className="font-display text-[1.125rem] font-medium tracking-tight"
              >
                RuangTugas
              </Link>
            </div>
            <p className="hidden text-[0.8125rem] text-muted sm:block">
              {dateLabel}
            </p>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Link
                href="/settings"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-surface text-[0.75rem] font-semibold"
                aria-label="Buka pengaturan akun"
              >
                {initials(user.profile.display_name)}
              </Link>
            </div>
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10"
        >
          {children}
        </main>

        <footer className="mx-auto w-full max-w-[1120px] px-4 pb-8 sm:px-6 lg:px-10">
          <p className="border-t border-line pt-4 text-[0.75rem] text-muted">
            RuangTugas. Data milik akun Anda, tidak dibagikan.
          </p>
        </footer>
      </div>
    </div>
  );
}
