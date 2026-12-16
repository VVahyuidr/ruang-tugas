# RuangTugas — PRD v1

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
- Simpan preferensi tema.

## 5. Rute utama

- `/` — arahkan ke `/dashboard` jika masuk, selain itu ke `/login`.
- `/signup`, `/login`, `/forgot-password`
- `/dashboard`
- `/tasks`
- `/projects`
- `/settings`

## 6. Model data awal

- `profiles`: `id` terkait pengguna Auth, `display_name`, `created_at`.
- `projects`: `id`, `user_id`, `name`, `color`, `created_at`, `updated_at`.
- `tasks`: `id`, `user_id`, `project_id` opsional, `title`, `description`, `status`, `priority`, `due_at` opsional, `created_at`, `updated_at`.

Semua tabel milik pengguna harus memiliki RLS. Pengguna hanya boleh membaca, membuat, mengubah, dan menghapus baris yang terkait dengan ID autentikasinya. Validasi server tetap diperlukan; RLS menjadi lapisan perlindungan database.

## 7. Kebutuhan nonfungsional

- TypeScript ketat dan komponen yang memiliki tanggung jawab jelas.
- Validasi input di server; pesan galat mudah dimengerti.
- Jangan menaruh secret/service key di kode browser atau commit `.env.local`.
- Navigasi keyboard, label kontrol, indikator fokus terlihat, kontras terbaca, dan layout responsif.
- Tidak ada tombol mati, data contoh yang tampak seperti data nyata, atau layar yang hanya bekerja pada kondisi sukses.
- Migrasi database dan kebijakan RLS tersimpan sebagai berkas agar dapat ditinjau dan diterapkan ulang.

# RuangTugas — Design System v1

## Arah visual

Aplikasi produktivitas modern yang tenang, jelas, dan praktis. Gunakan satu aksen indigo untuk tindakan utama. Hindari gradien, glow, ilustrasi dekoratif, dan kartu seragam yang tidak menambah informasi.

## Token dasar

- **Latar terang:** `#F7F8FA`
- **Permukaan:** `#FFFFFF`
- **Teks utama:** `#182230`
- **Teks sekunder:** `#667085`
- **Garis/border:** `#E4E7EC`
- **Aksen utama:** `#4F46E5`
- **Aksen hover:** `#4338CA`
- **Sukses:** `#067647`
- **Peringatan:** `#B54708`
- **Bahaya:** `#B42318`

Tema gelap memakai latar `#101318`, permukaan `#181D26`, teks `#F2F4F7`, teks sekunder `#98A2B3`, border `#2B3441`, dan aksen indigo yang cukup terang untuk dibaca.

Kontras semua pasangan warna penting harus diperiksa sebelum rilis; jangan menyatakan lolos standar aksesibilitas tanpa mengukurnya.

## Tipografi, ukuran, dan bentuk

- Gunakan Geist dari scaffold Next.js jika tersedia; jika tidak, gunakan system sans-serif.
- Skala teks: 12, 14, 16, 20, 24, 32, 40 px.
- Spasi berbasis kelipatan 4 px: 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 6 px untuk kontrol kecil, 10 px untuk input dan tombol, 14 px untuk panel. Jangan membuat semua kontrol berbentuk kapsul.
- Tinggi kontrol utama minimal 44 px pada layar sentuh.

## Tata letak

- Desktop: sidebar navigasi tetap dan area konten utama dengan lebar baca terjaga.
- Tablet: sidebar dapat diringkas.
- Ponsel: navigasi menjadi menu yang dapat diakses; konten satu kolom tanpa scroll horizontal.
- Gunakan ruang kosong untuk mengelompokkan dashboard, filter, daftar tugas, dan detail.

## Komponen

- Tombol: primary, secondary, ghost, destructive; ukuran sedang dan kecil.
- Input, textarea, select, checkbox, date input.
- Badge status dan prioritas dengan teks; warna bukan satu-satunya penanda.
- Sidebar, header, task row, filter bar, dialog konfirmasi, toast.
- Skeleton loading, empty state, inline validation, error banner.
- Semua komponen interaktif memiliki hover, active, disabled, dan focus-visible state.

## Interaksi dan aksesibilitas

- Fokus keyboard terlihat jelas.
- Dialog dapat ditutup dengan Escape dan mengembalikan fokus ke pemicu.
- Form menampilkan label, validasi, dan pesan galat yang terhubung dengan input.
- Hormati `prefers-reduced-motion`; animasi hanya untuk membantu memahami perubahan.
- Pastikan layout tidak overflow pada lebar 320 px.
