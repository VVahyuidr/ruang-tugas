# Arsitektur RuangTugas

## 1. Ringkasan

RuangTugas adalah aplikasi Next.js App Router dengan Supabase sebagai database dan penyedia autentikasi. Semua mutasi berjalan lewat Server Action. Semua pembacaan data berjalan di Server Component dengan klien Supabase yang membaca cookie sesi. Browser tidak pernah menerima service role key.

Bila ada perbedaan rujukan, `docs/PRD.md` menjadi acuan fitur dan model data, `docs/DESIGN_SYSTEM.md` menjadi acuan visual, dan dokumen ini menjelaskan implementasi teknis yang mengikuti keduanya.

Stack:

- Next.js 16.5.2, App Router, React 19.3.1, TypeScript strict.
- Tailwind CSS 4.3.3 melalui `@tailwindcss/turbopack`.
- Supabase Postgres, Auth email, dan Row Level Security.
- `@supabase/ssr` untuk sesi berbasis cookie.
- Zod untuk validasi.
- Vitest untuk unit test, Playwright untuk end-to-end.

## 2. Temuan scaffold awal

Scaffold `create-next-app` berisi halaman contoh, font Geist, tema bawaan, dan konfigurasi berikut:

- `next.config.ts` mengaktifkan `cacheComponents`, `partialPrefetching`, `agentFeedback`, dan loader Tailwind untuk Turbopack.
- Belum ada Supabase, test runner, dokumentasi produk, atau struktur rute.
- `.gitignore` sudah mengabaikan `.env*`, termasuk `.env.local`.
- Next.js 16 memakai `proxy.ts`, bukan `middleware.ts`. Nama lama sudah deprecated.

Keputusan:

1. `cacheComponents` dan `partialPrefetching` dimatikan untuk versi ini. Halaman terlindungi membaca cookie sesi dan data per pengguna, sehingga streaming dengan Suspense dan `use cache: private` menambah kompleksitas tanpa manfaat untuk aplikasi sebesar ini. `agentFeedback` dipertahankan sesuai AGENTS.md.
2. Halaman contoh diganti. Font Geist diganti Fraunces dan Instrument Sans sesuai Design System.
3. Proxy dipakai untuk menyegarkan token dan melakukan pemeriksaan rute tingkat awal. Pemeriksaan sesi tetap diulang di layout terlindungi dan di setiap Server Action.

## 3. Rute

| Rute | Jenis | Akses | Isi |
| --- | --- | --- | --- |
| `/` | Server Component | Publik | Redirect ke `/dashboard` atau `/login` |
| `/login` | Halaman + Server Action | Publik | Form masuk |
| `/signup` | Halaman + Server Action | Publik | Form daftar |
| `/forgot-password` | Halaman + Server Action | Publik | Kirim tautan reset |
| `/reset-password` | Halaman + Server Action | Sesi pemulihan | Kata sandi baru |
| `/auth/confirm` | Route Handler | Publik | Tukar `code` atau `token_hash` menjadi sesi |
| `/dashboard` | Server Component | Terlindungi | Ringkasan data nyata |
| `/tasks` | Server Component | Terlindungi | Daftar, filter, pencarian, CRUD tugas |
| `/projects` | Server Component | Terlindungi | Daftar dan CRUD proyek |
| `/settings` | Server Component | Terlindungi | Nama tampilan dan tema |

Route group:

- `app/(auth)/`: layout dua kolom untuk halaman auth, tanpa sidebar.
- `app/(workspace)/`: layout dengan pemeriksaan sesi dan kerangka sidebar/header.

## 4. Struktur berkas

```
app/
  (auth)/
    layout.tsx
    login/page.tsx
    signup/page.tsx
    forgot-password/page.tsx
    reset-password/page.tsx
  (workspace)/
    layout.tsx
    dashboard/page.tsx
    tasks/page.tsx
    projects/page.tsx
    settings/page.tsx
    error.tsx
    loading.tsx
  actions/
    auth.ts
    projects.ts
    tasks.ts
    profile.ts
  auth/confirm/route.ts
  layout.tsx
  page.tsx
  globals.css
components/
  auth/
  projects/
  tasks/
  settings/
  ui/
  app-shell.tsx
  mobile-nav.tsx
  nav.tsx
  theme-toggle.tsx
lib/
  supabase/client.ts
  supabase/server.ts
  supabase/proxy.ts
  auth.ts
  env.ts
  database.types.ts
  navigation.ts
  theme.ts
  validation/
  projects/
  tasks/
proxy.ts
supabase/migrations/
tests/
  unit/
  db/
  e2e/
docs/
```

## 5. Komponen

- `AppShell`: sidebar desktop, header, menu geser ponsel, dan slot konten.
- `Nav`: empat tujuan nyata. Item aktif memakai garis aksen dan tint, bukan pill.
- `ThemeToggle`: mengubah `data-theme` di elemen html, menulis cookie, lalu menyimpan preferensi ke profil.
- `Dialog`: pembungkus native `<dialog>` dengan `showModal`, tombol tutup berlabel, dan pengembalian fokus.
- `Toast`: provider kecil dengan `role="status"`, dipakai untuk umpan balik aksi.
- `SubmitButton`: memakai `useFormStatus` untuk status menunggu dan mencegah klik ganda.
- `Field`, `Input`, `Textarea`, `Select`: label terlihat, `aria-describedby` untuk bantuan dan error.
- `EmptyState`: membedakan belum ada data dan tidak ada hasil filter.
- `TaskForm`, `TaskRow`, `TaskFiltersBar`: CRUD dan filter tugas.
- `ProjectForm`, `ProjectCard`: CRUD proyek dan penanda warna.
- `AuthForm`: form masuk, daftar, lupa, dan reset dengan state loading, error, dan sukses.

## 6. Alur data

1. Proxy membuat klien Supabase dari cookie, memanggil `auth.getClaims()` untuk memverifikasi token, dan menulis cookie hasil penyegaran ke respons.
2. Layout workspace memanggil ulang `getClaims()`, mengambil profil, lalu merender kerangka. Bila tidak ada sesi, `redirect('/login')`.
3. Setiap halaman mengambil data lewat fungsi query di server dengan `user_id` dari klaim, bukan dari parameter URL.
4. Setiap Server Action memanggil `requireUser()` sendiri, memvalidasi input dengan Zod, menulis lewat klien server, lalu memanggil `revalidatePath` untuk rute yang terdampak.
5. RLS menjadi lapisan terakhir. Walaupun kode aplikasi salah, database menolak baris milik pengguna lain.

Tidak ada query data di Client Component dan tidak ada fetch langsung ke Supabase dari browser. `lib/supabase/client.ts` hanya disiapkan untuk kebutuhan masa depan dan tidak dipakai untuk membaca tabel.

## 7. Model data

```sql
profiles (
  id uuid primary key references auth.users,
  display_name text not null,
  theme theme_preference not null default 'system',
  created_at timestamptz,
  updated_at timestamptz
)

projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users,
  name text not null,
  description text,
  color project_color not null default 'clay',
  created_at timestamptz,
  updated_at timestamptz
)

tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users,
  project_id uuid references projects on delete set null,
  title text not null,
  description text,
  status task_status not null default 'todo',
  priority task_priority not null default 'normal',
  due_date date,
  completed_at timestamptz,
  created_at timestamptz,
  updated_at timestamptz
)
```

Enum:

- `task_status`: todo, in_progress, done. Urutan ini dipakai untuk label dan filter status.
- `task_priority`: low, normal, high. Urutan naik ini membuat `order by priority desc` menempatkan high lebih dulu.
- `project_color`: clay, olive, ink, sand. Nilai ini dipetakan ke token aksen, sukses, tinta, dan garis kuat.
- `theme_preference`: system, light, dark.

Aturan turunan:

- `due_at` pada PRD dipetakan ke `due_date date` karena v1 hanya meminta tanggal tenggat tanpa jam.
- `projects.description` adalah field tambahan yang opsional. PRD hanya mewajibkan nama dan warna.
- `completed_at` diisi saat status berubah menjadi done dan dikosongkan saat status lain.
- `updated_at` diisi trigger pada setiap update.
- Tugas yang proyeknya dihapus tetap ada dengan `project_id` null.

## 8. Autentikasi

- `@supabase/ssr` membuat klien dengan `getAll` dan `setAll` pada cookie Next.js.
- Proxy memakai `getClaims()` dan meneruskan cookie yang disegarkan beserta header cache privat dari `@supabase/ssr`. `getSession()` tidak dipakai untuk otorisasi.
- Halaman terlindungi memakai `getClaims()` lagi di server. Pemeriksaan di browser bukan pengganti.
- Server Action memakai `requireUser()` sebelum menyentuh data.
- Daftar memakai `signUp` dengan `emailRedirectTo` ke `/auth/confirm?next=/dashboard`.
- Lupa kata sandi memakai `resetPasswordForEmail` dengan redirect ke `/auth/confirm?next=/reset-password`.
- `/auth/confirm` menerima `code` (PKCE) atau `token_hash` dan `type`, lalu memanggil `exchangeCodeForSession` atau `verifyOtp`. Respons konfirmasi memakai header cache privat karena menulis cookie sesi.
- Parameter `next` dibatasi ke path internal. Nilai yang diawali `//` atau berisi skema ditolak.
- Setelah masuk, tema dari profil disalin ke cookie `rt-theme` agar halaman berikutnya dirender dengan tema yang benar.

## 9. RLS dan kebijakan

RLS aktif pada `profiles`, `projects`, dan `tasks`.

| Tabel | Select | Insert | Update | Delete |
| --- | --- | --- | --- | --- |
| profiles | id = auth.uid() | id = auth.uid() | id = auth.uid() | Tidak ada |
| projects | user_id = auth.uid() | user_id = auth.uid() | user_id = auth.uid() | user_id = auth.uid() |
| tasks | user_id = auth.uid() | user_id = auth.uid() dan proyek milik sendiri | sama dengan insert | user_id = auth.uid() |

Catatan:

- `auth.uid()` dibungkus `(select auth.uid())` agar dievaluasi sekali per query.
- Policy tugas memeriksa kepemilikan `project_id` lewat subquery ke `projects`. Ini mencegah pengguna menautkan tugas ke proyek orang lain walaupun memanggil API langsung.
- Profil dibuat oleh trigger `security definer` dengan `search_path` kosong. Pengguna tidak perlu insert manual.
- Tidak ada kebijakan untuk role `anon`.

Indeks:

- projects: `(user_id, created_at desc)`, `(user_id, lower(name))`.
- tasks: `(user_id, status, due_date)`, `(user_id, project_id)`, `(user_id, updated_at desc)`, `(user_id, created_at desc)`, `(user_id, priority desc)`, partial `(user_id, due_date)` untuk tenggat.
- Pencarian judul memakai `ilike` pada subset pengguna. Untuk jumlah data versi ini, indeks trigram belum diperlukan dan ditunda sampai ada bukti kebutuhan.

## 10. Validasi

Validasi berlapis:

1. HTML: `required`, `maxLength`, `type=email`.
2. Server Action: Zod, sumber kebenaran.
3. Database: constraint panjang, enum, foreign key, not null.

Skema Zod:

- `signUpSchema`: nama 2 sampai 80, email valid, kata sandi 8 sampai 72 dengan huruf dan angka.
- `signInSchema`: email valid, kata sandi wajib.
- `forgotPasswordSchema`: email valid.
- `resetPasswordSchema`: kata sandi baru dan konfirmasi harus sama.
- `projectSchema`: nama 1 sampai 120, deskripsi maksimal 2000, warna dari enum `project_color` dengan default `clay`.
- `taskSchema`: judul 1 sampai 200, deskripsi maksimal 5000, status dan prioritas enum (`low`, `normal`, `high`), tanggal ISO valid atau null, project id UUID atau null.
- `profileSchema`: nama 2 sampai 80.
- `themeSchema`: tema `system`, `light`, atau `dark`.
- `parseTaskFilters`: status, prioritas, proyek, tenggat, urutan, dan pencarian dengan fallback aman. Proyek hanya diterima bila berbentuk UUID.

Pesan error dikembalikan per field. Pesan database mentah tidak ditampilkan ke pengguna.

## 11. Pengujian

- Unit (Vitest): `tests/unit` memeriksa skema validasi, sanitasi redirect, parsing filter, pemetaan pengurutan, fungsi tanggal, escape pola `ilike`, dan parsing cookie tema.
- Database (Vitest): dua pengguna nyata pada Supabase. Memeriksa select, insert, update, dan delete lintas pengguna ditolak, warna proyek dari enum, prioritas `normal`, serta tugas tidak dapat ditautkan ke proyek orang lain. Dilewati dengan pesan jelas bila environment tidak tersedia.
- End-to-end (Playwright): `tests/e2e` memeriksa halaman auth, redirect rute terlindungi, overflow horizontal pada 320, 375, 768, 1024, dan 1440 px, tema terang/gelap, fokus keyboard, validasi form, dialog, navigasi, serta alur proyek dan tugas. Tes yang butuh akun dilewati dengan pesan jelas bila `E2E_USER_A_*` atau `E2E_USER_B_*` kosong. Tes yang menulis data juga dilewati kecuali `E2E_ALLOW_WRITES=1` dan `E2E_TEST_PROJECT_REF` cocok dengan ref pada `NEXT_PUBLIC_SUPABASE_URL`. Tes tersebut memakai nama unik dan membersihkan data buatannya sendiri. Screenshot disimpan di `test-results/`. `E2E_BASE_URL` dapat diarahkan ke server yang sudah berjalan; tanpa itu Playwright memakai atau menjalankan server di port 3000.
- Lint dan typecheck dijalankan pada setiap tahap. Build tidak membutuhkan kredensial nyata karena rute yang membaca sesi dirender dinamis. Bila build memerlukan variabel lingkungan, gunakan placeholder lokal di `.env.local`.

## 12. Kebutuhan konfigurasi eksternal

Wajib diisi sendiri oleh pemilik proyek:

1. `NEXT_PUBLIC_SUPABASE_URL`
2. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publishable key baru atau anon key lama)
3. Proyek Supabase dengan provider email aktif.
4. Redirect URL: `http://localhost:3000/auth/confirm` dan URL produksi yang setara.
5. Migrasi SQL dijalankan.
6. Akun uji A dan B untuk tes RLS (`TEST_USER_*`) serta Playwright (`E2E_USER_*`), beserta kredensial di `.env.local`. Tes Playwright yang menulis data memerlukan `E2E_ALLOW_WRITES=1` dan `E2E_TEST_PROJECT_REF` yang cocok dengan ref proyek, serta hanya boleh diarahkan ke proyek Supabase khusus pengujian.

Tidak diperlukan dan tidak boleh dikirim ke chat: service role key, JWT secret, atau kata sandi database.

## 13. Keputusan dan alasan

- Proxy 16 (`proxy.ts`): nama resmi baru, `middleware.ts` deprecated.
- `getClaims()`: memverifikasi tanda tangan token, bukan hanya membaca cookie.
- Server Action untuk mutasi: tidak ada endpoint API tambahan, cookie sesi tetap server-only, dan validasi berada dekat dengan database.
- Native `<dialog>`: fokus terkurung, Escape, dan backdrop ditangani browser.
- CSS variable untuk tema: tema terang dan gelap berbagi struktur yang sama, bukan dua set style terpisah.
- Tanpa library UI: ukuran aplikasi kecil, dan Design System ini butuh kontrol penuh atas radius, kontras, serta state.
