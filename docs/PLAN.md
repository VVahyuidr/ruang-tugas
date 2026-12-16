# Rencana Kerja RuangTugas

## 1. Tujuan dokumen

Dokumen ini adalah urutan kerja yang dipakai untuk membangun RuangTugas. Spesifikasi produk ada di `docs/PRD.md`, arah visual ada di `docs/DESIGN_SYSTEM.md`, dan keputusan teknis ada di `docs/ARCHITECTURE.md`.

Aturan kerja:

- Setiap tahap ditutup dengan `npm run lint`, `npm run typecheck`, dan `npm run build`.
- Tidak ada data contoh yang tampil sebagai data nyata.
- Tidak ada secret di repositori. `.env.local` tetap diabaikan Git.
- Perubahan yang membutuhkan konfigurasi Supabase dijelaskan lebih dulu, bukan ditebak.

## 2. Tahapan

### Tahap 1: Dokumen

Keluaran: PRD, Design System, Arsitektur, dan rencana kerja.

Status: selesai.

### Tahap 2: Fondasi

Keluaran:

- Token warna, tipografi, jarak, radius, dan state interaksi.
- Font Fraunces dan Instrument Sans.
- Komponen dasar: tombol, input, select, textarea, dialog, toast, empty state, label status.
- Kerangka aplikasi: sidebar desktop, header, menu ponsel, pengalih tema.
- Layout akar, metadata, dan pengalihan halaman awal.
- Skema database, RLS, dan tipe TypeScript.

Status: selesai. Pemeriksaan akhir dicatat pada laporan tahap.

### Tahap 3: Autentikasi

Keluaran:

- Halaman masuk, daftar, lupa kata sandi, dan kata sandi baru.
- Route konfirmasi email.
- Pemeriksaan sesi di server dan proxy.
- Sinkronisasi tema dari profil ke cookie.

Prasyarat: proyek Supabase nyata, kunci publishable, migrasi sudah dijalankan, dan redirect URL sudah didaftarkan.

Status: menunggu konfigurasi eksternal dan persetujuan pemilik proyek.

### Tahap 4: Proyek dan tugas

Keluaran:

- CRUD proyek.
- CRUD tugas, tandai selesai, dan hapus.
- Filter status, prioritas, proyek, dan tenggat.
- Pencarian judul dan urutan yang konsisten.
- Unit test untuk validasi, filter, dan fungsi tanggal.

Prasyarat: tahap 3 berjalan dengan dua akun uji.

### Tahap 5: Dashboard dan pengaturan

Keluaran:

- Angka ringkasan dari data nyata.
- Daftar fokus dan pembaruan terbaru.
- Nama tampilan dan tema tersimpan di profil.

### Tahap 6: Audit UI dan aksesibilitas

Keluaran:

- Pemeriksaan kontras, fokus, keyboard, label, dan state.
- Pemeriksaan 320 px, 768 px, 1024 px, dan 1280 px.
- Anti-Slop Delivery Gate dengan bukti PASS atau FAIL.

### Tahap 7: Pengujian

Keluaran:

- Unit test berjalan tanpa Supabase.
- Tes RLS dengan dua akun nyata.
- Playwright untuk alur masuk, proyek, tugas, filter, status, hapus, dan keluar.

### Tahap 8: Rilis

Keluaran:

- README berisi cara menjalankan, menerapkan migrasi, dan deploy.
- `.env.example` berisi nama variabel saja.
- Daftar periksa deploy manual. Tidak ada deploy otomatis dari agen.

## 3. Konfigurasi Supabase manual

Dibutuhkan sebelum tahap 3:

1. Buat proyek Supabase.
2. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` di `.env.local`.
3. Jalankan `supabase/migrations/20261216090000_init.sql` di SQL Editor atau lewat Supabase CLI.
4. Aktifkan provider email dan konfirmasi email.
5. Daftarkan redirect URL `http://localhost:3000/auth/confirm` dan URL produksi.
6. Buat dua akun uji untuk tes RLS dan Playwright, lalu isi kredensialnya di `.env.local`.
7. Jangan mengirim service role key, JWT secret, atau kata sandi database ke chat.

## 4. Perintah pemeriksaan

```bash
npm run lint
npm run typecheck
npm run build
```

Build tidak membutuhkan kredensial nyata karena halaman yang membaca sesi dirender dinamis. Bila kelak build memerlukan variabel lingkungan, gunakan nilai placeholder yang jelas, misalnya `http://localhost:54321` dan `placeholder-key`, dan simpan hanya di `.env.local`.
