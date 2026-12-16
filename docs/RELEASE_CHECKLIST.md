# Checklist Rilis Lokal RuangTugas

Dokumen ini adalah daftar periksa sebelum rilis v1. Acuan fitur: `docs/PRD.md`. Acuan teknis: `docs/ARCHITECTURE.md`. Acuan visual: `docs/DESIGN_SYSTEM.md`.

Jangan deploy dari checklist ini. Jalankan hanya di lingkungan lokal atau proyek Supabase khusus pengujian.

## 1. Lingkup rilis

- [ ] Konfirmasi rilis hanya mencakup v1: akun, proyek, tugas, dashboard, dan pengaturan.
- [ ] Konfirmasi fitur di luar v1 tidak ikut dirilis: kolaborasi tim, undangan anggota, komentar, penugasan, notifikasi, unggah berkas, pembayaran, kalender eksternal, dan AI.
- [ ] Konfirmasi tidak ada perubahan konfigurasi layanan Supabase yang dilakukan hanya untuk tes lokal.
- [ ] Siapkan commit atau tag yang akan dirilis dan catat hash-nya.

## 2. Environment dan rahasia

- [ ] Salin `.env.example` menjadi `.env.local`.
- [ ] Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari proyek yang benar.
- [ ] Pastikan hanya publishable key atau anon key yang dipakai. Service role key, JWT secret, dan kata sandi database tidak boleh ada di aplikasi atau commit.
- [ ] Pastikan `.env.local` tidak ikut ter-track. `.gitignore` sudah mengabaikan `.env*`.
- [ ] Pisahkan proyek Supabase produksi dan proyek Supabase khusus pengujian.
- [ ] Isi `TEST_USER_A_*` dan `TEST_USER_B_*` hanya untuk proyek khusus pengujian.
- [ ] Isi `E2E_USER_A_*` dan `E2E_USER_B_*` hanya untuk proyek khusus pengujian.
- [ ] Set `E2E_ALLOW_WRITES=1` hanya bila proyek yang dipakai benar-benar proyek khusus pengujian.
- [ ] Isi `E2E_TEST_PROJECT_REF` dengan ref proyek khusus pengujian. Nilai ini harus cocok dengan subdomain `NEXT_PUBLIC_SUPABASE_URL`, jika tidak tes tulis tetap dilewati.
- [ ] Biarkan `E2E_BASE_URL` kosong untuk memakai `http://localhost:3000`, atau isi dengan URL server lokal yang sudah berjalan.
- [ ] Periksa tidak ada kredensial yang tercetak di log, screenshot, issue, atau chat.

## 3. Supabase dan migrasi

- [ ] Buat atau pilih proyek Supabase untuk lingkungan yang diuji.
- [ ] Aktifkan provider email pada Supabase Auth.
- [ ] Tambahkan redirect URL lokal `http://localhost:3000/auth/confirm` dan URL produksi yang setara.
- [ ] Terapkan `supabase/migrations/20261216090000_init.sql` pada database kosong, lewat SQL Editor atau `supabase db push`.
- [ ] Verifikasi tabel `profiles`, `projects`, dan `tasks` terbentuk.
- [ ] Verifikasi enum `theme_preference`, `task_status`, `task_priority`, dan `project_color`.
- [ ] Verifikasi trigger `handle_new_user`, `set_updated_at`, dan constraint `tasks_completed_at_matches_status`.
- [ ] Verifikasi RLS aktif pada ketiga tabel.
- [ ] Verifikasi policy select, insert, update, dan delete hanya mengizinkan `auth.uid()` pemilik baris.
- [ ] Verifikasi policy insert dan update tugas menolak `project_id` milik pengguna lain.
- [ ] Verifikasi grant untuk `authenticated` dan revoke untuk `anon`.
- [ ] Verifikasi foreign key `tasks.project_id` memakai `on delete set null`, sehingga tugas tetap ada saat proyek dihapus.
- [ ] Verifikasi indeks utama terbentuk, termasuk indeks aktif berdasarkan tenggat.
- [ ] Buat dua akun uji A dan B pada proyek khusus pengujian, konfirmasi emailnya, dan jangan gunakan akun pribadi.
- [ ] Catat hasil migrasi dan akun uji di catatan rilis tanpa menulis kata sandi.

## 4. Perintah verifikasi lokal

Jalankan berurutan dari akar repositori:

```bash
npm ci
npm run lint
npm run typecheck
npm run test
npm run build
npm run start
```

- [ ] Semua perintah di atas selesai tanpa error.
- [ ] Server produksi lokal dapat dibuka di `http://localhost:3000`.
- [ ] `npm run start` hanya dijalankan setelah `npm run build`.

Jika akun uji tersedia:

```bash
npm run test:db
E2E_ALLOW_WRITES=1 npm run test:e2e
```

- [ ] `npm run test:db` lulus untuk kedua akun uji.
- [ ] `npm run test:e2e` lulus untuk seluruh alur, termasuk isolasi data A dan B.
- [ ] `E2E_TEST_PROJECT_REF` cocok dengan proyek Supabase khusus pengujian sebelum tes tulis dijalankan.
- [ ] Tes Playwright yang menulis data hanya membuat data dengan nama unik dan menghapus data buatannya sendiri.
- [ ] Tidak ada data akun lain yang disentuh.

Jika akun uji belum tersedia, jalankan hanya tes publik yang tidak memerlukan login:

```bash
npm run test:e2e -- tests/e2e/public.spec.ts tests/e2e/responsive.spec.ts tests/e2e/theme.spec.ts
```

- [ ] Tes publik lulus.
- [ ] Tes workspace, dialog, navigasi, tema pengaturan, alur proyek dan tugas, serta RLS dilaporkan sebagai belum dijalankan, bukan lulus.
- [ ] Jangan menyebut RLS atau alur autentikasi terverifikasi bila tesnya dilewati.

## 5. Smoke test fungsional

- [ ] `/` mengarah ke `/dashboard` saat masuk dan ke `/login` saat belum masuk.
- [ ] Daftar akun, konfirmasi email, masuk, keluar, dan lupa kata sandi berjalan.
- [ ] Tautan reset kata sandi membuka `/reset-password` dan kata sandi baru dapat disimpan.
- [ ] Tautan konfirmasi yang kedaluwarsa menampilkan pesan yang jelas.
- [ ] Rute `/dashboard`, `/tasks`, `/projects`, dan `/settings` mengarah ke login bila belum masuk.
- [ ] Proyek dapat dibuat, diubah namanya, diubah warnanya, dan dihapus.
- [ ] Menghapus proyek memberi penjelasan bahwa tugas tetap tersimpan.
- [ ] Tugas dapat dibuat, diedit, ditandai selesai, dibuka lagi, dan dihapus.
- [ ] Status `todo`, `in_progress`, dan `done` serta prioritas `low`, `normal`, dan `high` tersimpan benar.
- [ ] `completed_at` terisi saat selesai dan kosong saat status lain.
- [ ] Filter status, prioritas, proyek, dan tenggat serta pencarian judul berjalan.
- [ ] Kondisi kosong, tidak ada hasil filter, memuat, sukses, dan gagal tampil dengan benar.
- [ ] Dashboard memakai angka dan daftar dari data pengguna yang masuk, bukan data contoh.
- [ ] Nama tampilan dan tema tersimpan di profil.
- [ ] Tema terang, gelap, dan ikuti sistem bertahan setelah muat ulang, keluar, dan masuk lagi.
- [ ] Perubahan data tersimpan di database, bukan hanya di state browser.

## 6. UI, responsif, dan aksesibilitas

- [ ] Periksa lebar 320, 375, 768, 1024, dan 1440 px tanpa overflow horizontal.
- [ ] Periksa tema terang dan gelap pada halaman auth, dashboard, tugas, proyek, dan pengaturan.
- [ ] Periksa urutan Tab, Enter, Escape, dan Shift+Tab.
- [ ] Periksa fokus terlihat pada tautan, tombol, input, select, radio tema, dan dialog.
- [ ] Periksa skip link memindahkan fokus ke konten utama.
- [ ] Periksa dialog memfokuskan field pertama dan mengembalikan fokus ke pemicu.
- [ ] Periksa menu mobile dapat dibuka, ditutup, dan dipakai berpindah rute.
- [ ] Periksa setiap input punya label terlihat dan setiap tombol ikon punya `aria-label`.
- [ ] Periksa pesan error memakai `role="alert"` dan status memakai live region.
- [ ] Periksa kontras teks minimal 4.5:1 dan border kontrol minimal 3:1.
- [ ] Periksa `prefers-reduced-motion` mematikan gerak non-esensial.
- [ ] Periksa zoom browser tidak diblokir.
- [ ] Periksa tidak ada gradien dekoratif, glow, glassmorphism, ikon dekoratif, atau statistik palsu.
- [ ] Periksa copy memakai bahasa Indonesia, kalimat pendek, tanpa em dash, dan tanpa klaim yang tidak terbukti.
- [ ] Simpan screenshot kedua tema dan lebar utama untuk ditinjau.

## 7. Keamanan dan isolasi data

- [ ] Pengguna A tidak dapat membaca data pengguna B.
- [ ] Pengguna A tidak dapat membuat, mengubah, atau menghapus data pengguna B.
- [ ] Pengguna anonim tidak dapat membaca tabel aplikasi.
- [ ] Tugas tidak dapat ditautkan ke proyek milik pengguna lain.
- [ ] Server Action memanggil `requireUser()` sebelum menyentuh data.
- [ ] Parameter `next` hanya menerima path internal.
- [ ] Cookie sesi tidak bocor ke response cache publik.
- [ ] Halaman terlindungi memeriksa sesi di server, bukan hanya di browser.
- [ ] Screenshot, trace, dan laporan Playwright tidak memuat cookie sesi atau kata sandi.
- [ ] Data uji dihapus setelah tes, atau dijelaskan jika tersisa karena kegagalan.

## 8. Konfigurasi rilis

- [ ] Environment produksi berisi URL dan publishable key proyek produksi.
- [ ] Redirect URL produksi sudah ditambahkan di Supabase Auth.
- [ ] `npm run build` menghasilkan build produksi tanpa error.
- [ ] `npm run start` melayani seluruh rute yang tercantum di PRD.
- [ ] Tema memakai cookie `secure` di produksi.
- [ ] Tidak ada service role key di bundle browser atau environment publik.
- [ ] Batas laju email Supabase Auth dipahami untuk uji coba pendaftaran.
- [ ] Rencana rollback build dan snapshot database dicatat sebelum migrasi produksi.
- [ ] Deploy tidak dijalankan sebagai bagian dari checklist lokal ini.

## 9. Dokumentasi dan status yang harus jujur

- [ ] `README.md` menjelaskan stack dan perintah proyek, bukan scaffold `create-next-app`.
- [ ] Catat status environment terakhir tanpa nilainya: akun uji A dan B serta variabel E2E tersedia; tes tulis hanya aktif untuk proyek Supabase khusus pengujian.
- [ ] Catat bahwa `npm run test:db` belum dijalankan pada pemeriksaan terakhir, sehingga RLS belum terverifikasi.
- [ ] Catat hasil `npm run test:e2e` yang sebenarnya, termasuk jumlah lulus, gagal, dan dilewati. Hasil terakhir: 33 lulus, 0 gagal, 0 dilewati.
- [ ] Jangan menandai rilis siap produksi bila RLS atau alur autentikasi belum diuji.
- [ ] Jangan menyimpan nilai environment di dokumen ini.

## 10. Sign-off

- [ ] Tanggal verifikasi dicatat.
- [ ] Commit atau tag yang diuji dicatat.
- [ ] Proyek Supabase yang dipakai dicatat tanpa kredensial.
- [ ] Semua item wajib lulus atau memiliki pengecualian tertulis.
- [ ] Pemilik proyek menyetujui rilis.
