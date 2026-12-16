import Link from "next/link";
import type { ReactNode } from "react";

const points = [
  {
    index: "01",
    title: "Proyek",
    body: "Kelompokkan pekerjaan yang punya arah sama.",
  },
  {
    index: "02",
    title: "Tugas",
    body: "Simpan judul, prioritas, tenggat, dan statusnya.",
  },
  {
    index: "03",
    title: "Fokus",
    body: "Lihat apa yang paling dekat tenggatnya hari ini.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-grid">
      <aside className="hidden flex-col justify-between border-r border-line bg-surface px-10 py-10 lg:flex xl:px-14">
        <Link
          href="/"
          className="font-display text-[1.375rem] font-medium tracking-tight text-ink"
        >
          RuangTugas
        </Link>

        <div className="max-w-md py-12">
          <p className="index-numeral">Meja kerja pribadi</p>
          <h2 className="mt-4 font-display text-[2.125rem] font-medium leading-[1.15] tracking-[-0.01em]">
            Kerja harian, ditata dengan tenang.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Satu tempat untuk proyek, tugas, dan tenggat. Tanpa papan yang
            penuh warna, tanpa angka yang tidak perlu.
          </p>

          <ul className="rule-list mt-10">
            {points.map((point) => (
              <li key={point.index} className="flex gap-4 py-4">
                <span className="index-numeral pt-0.5">{point.index}</span>
                <div>
                  <p className="text-sm font-semibold text-ink">{point.title}</p>
                  <p className="mt-0.5 text-[0.8125rem] text-muted">
                    {point.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[0.8125rem] text-muted">
          Data tersimpan di akun Anda dan hanya bisa diakses oleh Anda.
        </p>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="px-4 py-5 sm:px-8 lg:hidden">
          <Link
            href="/"
            className="font-display text-[1.25rem] font-medium tracking-tight text-ink"
          >
            RuangTugas
          </Link>
        </header>
        <main className="flex flex-1 items-start justify-center px-4 pb-12 sm:px-8 lg:items-center lg:px-10">
          <div className="w-full max-w-[420px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
