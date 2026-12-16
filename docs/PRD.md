# RuangTugas: PRD v1

## 1. Ringkasan produk

RuangTugas adalah aplikasi web untuk membantu seseorang mengatur pekerjaan harian melalui proyek dan daftar tugas. Data tersimpan pada akun pengguna, sehingga tersedia lagi saat pengguna masuk dari sesi lain.

## 2. Masalah dan pengguna

**Masalah:** daftar tugas lokal atau catatan biasa sulit diatur ketika tugas bertambah, dan datanya tidak tersinkron antar sesi.

**Pengguna utama:** individu yang mengelola pekerjaan, belajar, atau urusan pribadi sendiri. Produk v1 tidak mendukung kolaborasi tim.

## 3. Tujuan dan bukan tujuan

**Tujuan v1**
- Pengguna dapat mendaftar, masuk, keluar, dan mengatur ulang kata sandi.
- Pengguna dapat mengelola proyek dan tugasnya.
- Data tersimpan di PostgreSQL dan hanya dapat diakses pemiliknya.
- UI nyaman dipakai di desktop dan ponsel.

**Bukan tujuan v1**
- Workspace tim, undangan anggota, komentar, dan penugasan ke orang lain.
- Notifikasi email atau push, unggah berkas, pembayaran, dan aplikasi native.
- Integrasi kalender eksternal atau fitur AI.

## 4. Fitur dan kriteria penerimaan

### Akun
- Daftar dan masuk dengan email dan kata sandi.
- Keluar dan alur reset kata sandi.
- Halaman dashboard dan data tugas hanya bisa diakses setelah autentikasi.
- Pengguna yang keluar tidak dapat membaca atau mengubah data pengguna lain.

### Proyek
- Buat, ubah nama, dan hapus proyek.
- Setiap proyek dimiliki satu pengguna.
- Setiap proyek memiliki warna penanda dari palet yang ditetapkan.
- Penghapusan proyek tidak boleh menghapus tugas tanpa konfirmasi atau penjelasan yang jelas.

### Tugas
- Buat, edit, tandai selesai, dan hapus tugas.
- Kolom: judul wajib, deskripsi opsional, status, prioritas, tanggal tenggat opsional, proyek opsional.
- Status: `todo`, `in_progress`, `done`.
- Prioritas: `low`, `normal`, `high`.
- Filter menurut status, prioritas, proyek, dan tenggat; cari berdasarkan judul.
- Tampilkan kondisi kosong, memuat, berhasil, dan gagal.
- Perubahan tersimpan di database, bukan hanya di browser.

### Dashboard
- Tampilkan tugas aktif, tugas selesai, tugas yang tenggatnya dekat, dan daftar tugas terbaru.
- Angka ringkasan dihitung dari data milik pengguna yang masuk.

### Pengaturan
- Ubah nama tampilan.
- Pilih tema terang, gelap, atau mengikuti sistem.
- Simpan preferensi tema di profil.

## 5. Rute utama

- `/`: arahkan ke `/dashboard` jika masuk, selain itu ke `/login`.
- `/signup`, `/login`, `/forgot-password`
- `/reset-password`: halaman kata sandi baru setelah tautan pemulihan.
- `/dashboard`
- `/tasks`
- `/projects`
- `/settings`

## 6. Model data awal

- `profiles`: `id` terkait pengguna Auth, `display_name`, `theme` (`system`, `light`, `dark`), `created_at`, `updated_at`.
- `projects`: `id`, `user_id`, `name`, `color`, `description` opsional, `created_at`, `updated_at`.
- `tasks`: `id`, `user_id`, `project_id` opsional, `title`, `description`, `status`, `priority`, `due_at` opsional, `completed_at` opsional, `created_at`, `updated_at`.

Nilai enum:

- `task_status`: `todo`, `in_progress`, `done`.
- `task_priority`: `low`, `normal`, `high`.
- `project_color`: `clay`, `olive`, `ink`, `sand`.
- `theme_preference`: `system`, `light`, `dark`.

Catatan pemetaan implementasi:

- `due_at` pada v1 hanya menyimpan tanggal tenggat tanpa jam, sehingga migrasi memakai `due_date date`. Pemetaan ini dicatat di `docs/ARCHITECTURE.md`.
- `completed_at` diisi otomatis saat status menjadi `done` dan dikosongkan saat status lain.
- `updated_at` diisi trigger pada setiap perubahan baris.

Semua tabel milik pengguna harus memiliki RLS. Pengguna hanya boleh membaca, membuat, mengubah, dan menghapus baris yang terkait dengan ID autentikasinya. Validasi server tetap diperlukan; RLS menjadi lapisan perlindungan database.

## 7. Kebutuhan nonfungsional

- TypeScript ketat dan komponen yang memiliki tanggung jawab jelas.
- Validasi input di server; pesan galat mudah dimengerti.
- Jangan menaruh secret atau service key di kode browser atau commit `.env.local`.
- Navigasi keyboard, label kontrol, indikator fokus terlihat, kontras terbaca, dan layout responsif.
- Tidak ada tombol mati, data contoh yang tampak seperti data nyata, atau layar yang hanya bekerja pada kondisi sukses.
- Migrasi database dan kebijakan RLS tersimpan sebagai berkas agar dapat ditinjau dan diterapkan ulang.

## 8. Rujukan visual

Token warna, tipografi, layout, komponen, tema, dan gerak mengikuti `docs/DESIGN_SYSTEM.md`. Dokumen tersebut menetapkan Fraunces Variable, Instrument Sans Variable, palet kertas, tinta, dan bata, serta aturan kontras. Palet indigo dan font Geist tidak dipakai di proyek ini.
