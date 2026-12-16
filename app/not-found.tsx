import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <p className="index-numeral">404</p>
        <h1 className="display-title mt-3">Halaman tidak ditemukan</h1>
        <p className="mt-3 text-sm text-muted">
          Alamat ini tidak tersedia atau sudah dipindahkan. Kembali ke ruang
          kerja untuk melanjutkan.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/dashboard" className="btn btn-primary">
            Ke dashboard
          </Link>
          <Link href="/login" className="btn btn-secondary">
            Halaman masuk
          </Link>
        </div>
      </div>
    </main>
  );
}
