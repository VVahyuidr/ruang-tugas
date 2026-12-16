export default function WorkspaceLoading() {
  return (
    <div role="status" aria-live="polite" className="py-16">
      <p className="index-numeral">Memuat</p>
      <p className="mt-2 text-sm text-muted">Menyiapkan ruang kerja...</p>
      <div className="mt-4 h-px w-24 bg-accent" aria-hidden="true" />
    </div>
  );
}
