# RuangTugas

RuangTugas adalah aplikasi web untuk menata pekerjaan harian lewat proyek dan daftar tugas. Setiap akun memiliki data sendiri, dan data tersimpan di PostgreSQL sehingga tersedia lagi saat pengguna masuk dari sesi lain.

Dokumen acuan:

- `docs/PRD.md`: fitur, kriteria penerimaan, dan model data.
- `docs/DESIGN_SYSTEM.md`: warna, tipografi, layout, komponen, tema, dan aksesibilitas.
- `docs/ARCHITECTURE.md`: implementasi Next.js, Supabase, autentikasi, RLS, dan pengujian.
- `docs/RELEASE_CHECKLIST.md`: checklist rilis lokal dan status yang harus diverifikasi.

## Fitur v1

- Akun: daftar, konfirmasi email, masuk, keluar, lupa kata sandi, dan reset kata sandi.
- Proyek: buat, ubah nama, ubah warna penanda, ubah deskripsi, dan hapus.
- Tugas: buat, edit, tandai selesai, buka lagi, hapus, atur status, prioritas, tenggat, dan proyek opsional.
- Filter tugas: status, prioritas, proyek, tenggat, pencarian judul, dan pengurutan.
- Dashboard: jumlah tugas aktif, selesai, dan tenggat dekat, serta daftar fokus dan pembaruan terbaru dari data pengguna.
- Pengaturan: ubah nama tampilan dan pilih tema sistem, terang, atau gelap.
- Kondisi kosong, memuat, sukses, dan gagal ditampilkan dengan jelas.
- Layout responsif dan navigasi keyboard pada desktop dan ponsel.

## Di luar lingkup v1

RuangTugas v1 adalah aplikasi pribadi, bukan alat kolaborasi tim. Fitur berikut tidak termasuk:

- Workspace tim, undangan anggota, komentar, dan penugasan ke orang lain.
- Notifikasi email atau push, unggah berkas, pembayaran, dan aplikasi native.
- Integrasi kalender eksternal dan fitur AI.
- Berbagi proyek atau tugas antar pengguna.

## Tech stack

- Next.js 16.5.2 dengan App Router dan React 19.3.1.
- TypeScript strict.
- Tailwind CSS 4.3.3 melalui `@tailwindcss/turbopack`.
- Supabase Postgres, Supabase Auth email, dan Row Level Security.
- `@supabase/ssr` untuk sesi berbasis cookie.
- Zod untuk validasi input di server.
- Fraunces Variable dan Instrument Sans Variable dari Fontsource.
- Vitest untuk unit test dan database test.
- Playwright untuk end-to-end test.

## Struktur folder penting

```text
app/
  (auth)/                 Halaman login, daftar, lupa, dan reset kata sandi
  (workspace)/            Dashboard, tugas, proyek, pengaturan, loading, error
  actions/                Server Action untuk auth, proyek, tugas, dan profil
  auth/confirm/route.ts   Penukaran kode atau token konfirmasi menjadi sesi
  layout.tsx              Metadata, tema awal, dan provider toast
  globals.css             Token warna, komponen, fokus, dan reduced motion
components/
  auth/ projects/ tasks/ settings/ ui/
  app-shell.tsx nav.tsx mobile-nav.tsx theme-toggle.tsx
lib/
  supabase/               Klien browser, server, dan proxy
  validation/             Skema Zod
  projects/ tasks/        Query dan helper domain
  auth.ts env.ts theme.ts navigation.ts database.types.ts
proxy.ts                  Penyegaran sesi dan redirect rute terlindungi
supabase/migrations/      Migrasi SQL, RLS, trigger, dan indeks
tests/
  unit/                   Tes fungsi murni dan validasi
  db/                     Tes RLS dengan dua akun nyata
  e2e/                    Tes Playwright
docs/                     PRD, Design System, arsitektur, checklist rilis
```

## Prasyarat

- Node.js 20.9.0 atau lebih baru. Proyek ini diuji dengan Node.js 24.
- npm.
- Proyek Supabase dengan Postgres, Auth email, dan RLS.
- Git.
- Chromium untuk Playwright. Pasang sekali dengan `npx playwright install chromium`.

## Instalasi lokal

```bash
git clone <url-repositori>
cd ruang-tugas
npm ci
cp .env.example .env.local
```

Isi `.env.local` sesuai tabel environment di bawah, lalu jalankan:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Variabel `.env.local`

Jangan commit `.env.local`. File tersebut sudah diabaikan Git. `.env.example` hanya berisi nama variabel dan placeholder kosong.

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Ya | URL proyek Supabase yang dipakai aplikasi. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Ya | Publishable key atau anon key untuk klien Supabase. Nilai ini memang terbaca di browser. Jangan memakai service role key. |
| `TEST_USER_A_EMAIL` | Untuk `test:db` | Email akun uji A pada proyek Supabase khusus pengujian. |
| `TEST_USER_A_PASSWORD` | Untuk `test:db` | Kata sandi akun uji A. |
| `TEST_USER_B_EMAIL` | Untuk `test:db` | Email akun uji B pada proyek Supabase khusus pengujian. |
| `TEST_USER_B_PASSWORD` | Untuk `test:db` | Kata sandi akun uji B. |
| `E2E_USER_A_EMAIL` | Untuk Playwright akun | Email pengguna A untuk alur end-to-end. |
| `E2E_USER_A_PASSWORD` | Untuk Playwright akun | Kata sandi pengguna A untuk alur end-to-end. |
| `E2E_USER_B_EMAIL` | Untuk Playwright akun | Email pengguna B untuk pemeriksaan isolasi data. |
| `E2E_USER_B_PASSWORD` | Untuk Playwright akun | Kata sandi pengguna B untuk pemeriksaan isolasi data. |
| `E2E_ALLOW_WRITES` | Untuk tes tulis | Harus bernilai `1` agar tes Playwright yang membuat atau menghapus data boleh berjalan. |
| `E2E_TEST_PROJECT_REF` | Untuk tes tulis | Ref proyek Supabase khusus pengujian. Harus cocok dengan subdomain `NEXT_PUBLIC_SUPABASE_URL`. |
| `E2E_BASE_URL` | Opsional | URL server yang sudah berjalan. Bila kosong, Playwright memakai atau menjalankan server di `http://localhost:3000`. |

Catatan keamanan:

- Service role key, JWT secret, dan kata sandi database tidak diperlukan aplikasi ini dan tidak boleh dimasukkan ke `.env.local` yang dipakai browser atau build publik.
- `NEXT_PUBLIC_*` akan tersedia di browser. Itu sebabnya hanya publishable key atau anon key yang boleh dipakai.
- Jangan memakai akun pribadi sebagai akun uji.

## Menyiapkan Supabase

1. Buat proyek Supabase untuk pengembangan atau pengujian.
2. Aktifkan provider email pada Supabase Auth.
3. Terapkan migrasi `supabase/migrations/20261216090000_init.sql`. Pilih salah satu:
   - Buka SQL Editor Supabase, salin isi berkas migrasi, lalu jalankan.
   - Atau gunakan Supabase CLI dengan `supabase db push` setelah proyek tertaut.
4. Tambahkan redirect URL autentikasi:
   - Lokal: `http://localhost:3000/auth/confirm`
   - Produksi: URL aplikasi Anda ditambah `/auth/confirm`
5. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local`.
6. Buat dua akun uji pada proyek khusus pengujian, konfirmasi emailnya, lalu isi variabel `TEST_USER_*` dan `E2E_USER_*` bila akan menjalankan tes akun.

Migrasi membuat tabel `profiles`, `projects`, dan `tasks`, enum, trigger pembaruan waktu, trigger pembuatan profil, RLS, policy, grant, dan indeks. Rincian model dan policy ada di `docs/ARCHITECTURE.md`.

## Perintah pengembangan

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan server pengembangan di port 3000. |
| `npm run lint` | Menjalankan ESLint. |
| `npm run typecheck` | Memeriksa TypeScript tanpa menghasilkan berkas. |
| `npm run test` | Menjalankan unit test Vitest di `tests/unit`. |
| `npm run test:db` | Menjalankan tes RLS dan isolasi data di `tests/db`. Dilewati bila akun uji tidak lengkap. |
| `npm run test:e2e` | Menjalankan seluruh tes Playwright. Tes akun dan tes tulis dilewati bila variabelnya tidak tersedia. |
| `npm run build` | Membuat build produksi Next.js. |
| `npm run start` | Menjalankan build produksi setelah `npm run build`. |

### Playwright

Pasang browser sekali:

```bash
npx playwright install chromium
```

Jalankan seluruh suite:

```bash
npm run test:e2e
```

Konfigurasi ada di `playwright.config.ts`. Playwright memakai ulang server di port 3000 bila sudah berjalan, atau menjalankannya sendiri. Screenshot tersimpan di `test-results/`, dan laporan HTML tersimpan di `playwright-report/`. Keduanya diabaikan Git.

Untuk menjalankan hanya tes publik yang tidak memerlukan akun:

```bash
npm run test:e2e -- tests/e2e/public.spec.ts tests/e2e/responsive.spec.ts tests/e2e/theme.spec.ts
```

## Tes akun dan isolasi data

Tes database dan tes Playwright akun hanya boleh diarahkan ke proyek Supabase khusus pengujian.

1. Pastikan `NEXT_PUBLIC_SUPABASE_URL` menunjuk ke proyek pengujian, bukan produksi.
2. Isi `TEST_USER_A_*` dan `TEST_USER_B_*` dengan dua akun yang sudah dikonfirmasi.
3. Isi `E2E_USER_A_*` dan `E2E_USER_B_*`. Akun yang sama boleh dipakai untuk kedua kelompok variabel.
4. Isi `E2E_TEST_PROJECT_REF` dengan ref proyek pengujian. Nilai ini harus sama dengan subdomain pada `NEXT_PUBLIC_SUPABASE_URL`.
5. Set `E2E_ALLOW_WRITES=1` hanya setelah langkah 1 sampai 4 benar.
6. Jalankan:

```bash
npm run test:db
npm run test:e2e
```

Tes Playwright yang menulis data membuat nama unik, hanya menghapus data yang dibuat tes itu sendiri, dan menjalankan pembersihan best-effort bila alur gagal. Tes tidak menyentuh data akun lain.

Bila `E2E_ALLOW_WRITES` tidak bernilai `1`, atau `E2E_TEST_PROJECT_REF` tidak cocok, tes tulis tetap dilewati.

## Status verifikasi

Status ini mencerminkan pemeriksaan lokal saat README diperbarui pada 16 Desember 2026.

- `npm run lint`: lulus.
- `npm run typecheck`: lulus.
- `npm run test`: 8 file, 60 tes lulus.
- `npm run build`: lulus dengan Next.js 16.5.2.
- `npm run test:e2e`: 33 tes lulus, 0 tes dilewati, 0 gagal. Tes tulis dijalankan ke proyek Supabase khusus pengujian dengan pembersihan data buatan tes sendiri.
- `npm run test:db`: belum dijalankan pada pemeriksaan ini. Tes RLS belum terverifikasi.

Tes Playwright yang lulus mencakup halaman auth, redirect rute terlindungi, validasi form, fokus keyboard, tema terang dan gelap, overflow horizontal pada 320, 375, 768, 1024, dan 1440 px, login dan layout workspace, navigasi desktop dan mobile, skip link, dialog proyek dan tugas, persistensi tema di pengaturan, alur proyek dan tugas, serta isolasi data pengguna A dan B.

Jangan menyebut RLS terverifikasi sampai `npm run test:db` dijalankan dan lulus.

`docs/RELEASE_CHECKLIST.md` memuat langkah lengkap untuk menyiapkan akun uji, memverifikasi migrasi, menjalankan smoke test, dan memeriksa kesiapan rilis lokal.
