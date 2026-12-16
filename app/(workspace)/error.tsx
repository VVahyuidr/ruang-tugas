"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="py-10">
      <p className="index-numeral">Gangguan</p>
      <h1 className="section-title mt-2">Ruang kerja belum bisa dimuat</h1>
      <p className="mt-2 max-w-prose text-sm text-muted">
        Data Anda tidak diubah. Coba muat ulang. Bila masalah berulang, periksa
        koneksi ke database Supabase.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="btn btn-primary" onClick={reset}>
          Coba lagi
        </button>
        <Link href="/dashboard" className="btn btn-secondary">
          Kembali ke dashboard
        </Link>
      </div>
    </div>
  );
}
