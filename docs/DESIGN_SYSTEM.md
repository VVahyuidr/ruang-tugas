# Design System RuangTugas

## 0. Status dokumen

Dokumen ini adalah acuan visual utama untuk v1. `docs/PRD.md` merujuk ke sini untuk warna, tipografi, layout, komponen, dan tema. Bila dokumen resmi menyusul, revisi dicatat di sini agar tidak ada dua palet yang berjalan bersamaan.

## 1. Arah visual

RuangTugas terasa seperti meja kerja yang sudah ditata sebelum orang lain datang: kertas hangat, tinta gelap, satu aksen bata, dan ruang kosong yang disengaja. Bukan dashboard korporat biru, bukan pula tiruan produk populer.

Design Read: ruang kerja tugas pribadi untuk pekerja mandiri, dengan bahasa visual editorial yang tenang, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

Alasan satu baris:

- ENERGY 1: aplikasi dipakai berulang setiap hari, jadi sorotan keras akan melelahkan.
- RHYTHM 2: halaman berbagi kerangka yang sama, tetapi dashboard memakai komposisi asimetris agar tidak terasa seperti template.
- MOTION 1: hanya transisi state dan hover, karena gerakan tidak membantu menyelesaikan tugas.

Titik fokus setiap layar: judul halaman dan satu area kerja utama. Aksen bata hanya muncul pada aksi utama, penanda fokus, dan status mendesak.

Motif identitas: angka indeks bergaya serif miring (01, 02, 03) di samping label bagian, dipadukan dengan garis tipis pemisah seperti garis buku catatan. Motif ini berulang di navigasi, dashboard, dan judul bagian, tanpa menjadi latar bertekstur.

## 2. Warna

Palet inti: kertas, tinta, dan bata. Hijau lumut dipakai untuk status selesai dan salah satu penanda proyek, bukan warna merek.

### Terang

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| paper | #F5F1E8 | Latar halaman |
| surface | #FCFAF5 | Permukaan form dan panel |
| ink | #1F1D18 | Teks utama |
| muted | #5F594D | Teks sekunder |
| line | #DDD5C6 | Garis dekoratif dan pemisah |
| line-strong | #8C8272 | Border kontrol form |
| accent | #A63D17 | Aksi utama, fokus, penanda mendesak |
| accent-contrast | #FFFDF8 | Teks di atas aksen |
| success | #2F5D46 | Status selesai |
| danger | #9B2C1F | Pesan gagal dan hapus |

### Gelap

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| paper | #14130F | Latar halaman |
| surface | #1C1A15 | Permukaan form dan panel |
| ink | #F2EDE2 | Teks utama |
| muted | #A8A093 | Teks sekunder |
| line | #322F27 | Garis dekoratif dan pemisah |
| line-strong | #7A7263 | Border kontrol form |
| accent | #E8835B | Aksi utama, fokus, penanda mendesak |
| accent-contrast | #1F1D18 | Teks di atas aksen |
| success | #7FB79A | Status selesai |
| danger | #F0A093 | Pesan gagal dan hapus |

Kontras yang sudah diverifikasi dengan rumus WCAG:

| Pasangan | Rasio |
| --- | --- |
| ink di paper (terang) | 14.94:1 |
| muted di paper (terang) | 6.16:1 |
| accent di paper (terang) | 5.64:1 |
| accent-contrast di accent (terang) | 6.10:1 |
| ink di paper (gelap) | 15.92:1 |
| muted di paper (gelap) | 7.18:1 |
| accent di paper (gelap) | 6.93:1 |
| accent-contrast di accent (gelap) | 6.93:1 |

Aturan:

1. Tidak ada gradien dekoratif. Warna membawa hierarki, bukan suasana.
2. Merah bata tidak dipakai untuk semua elemen. Bila semua disorot, tidak ada yang disorot.
3. Warna status selalu disertai teks atau bentuk, tidak pernah warna saja.
4. Warna proyek memakai token bata, lumut, tinta, atau pasir sebagai titik penanda kecil. Nama proyek selalu tampil, sehingga warna bukan satu-satunya penanda.

## 3. Tipografi

- Display: Fraunces Variable. Alasan: bentuk serif yang lembut memberi karakter editorial dan membedakan produk dari dashboard sans-serif generik.
- Teks dan antarmuka: Instrument Sans Variable. Alasan: tingkat keterbacaan tinggi pada ukuran kecil, sedikit lebih rapat dari Inter, dan tetap netral untuk tabel serta form.
- Angka: Instrument Sans dengan `font-variant-numeric: tabular-nums` agar kolom angka sejajar.

Skala:

| Peran | Ukuran | Berat | Catatan |
| --- | --- | --- | --- |
| Display halaman | 34 px / 1.15 | 500 | Fraunces, tracking -0.01em |
| Judul bagian | 22 px / 1.25 | 500 | Fraunces |
| Judul kartu | 17 px / 1.35 | 600 | Instrument Sans |
| Teks isi | 15 px / 1.6 | 400 | Instrument Sans |
| Teks kecil | 13 px / 1.5 | 400 | Instrument Sans |
| Label form | 13 px / 1.4 | 600 | Instrument Sans, sentence case |

Aturan:

1. Tidak ada heading monospace.
2. Tidak ada label huruf kapital dengan letter-spacing lebar.
3. Angka besar memakai Fraunces agar terbaca sebagai data, bukan hiasan.
4. Maksimal dua keluarga font.

## 4. Spasi, radius, border, bayangan

Skala spasi berbasis 4 px: 4, 8, 12, 16, 20, 24, 32, 40, 56, 72.

- Radius kecil 6 px untuk input dan tombol.
- Radius sedang 12 px untuk panel dan dialog.
- Radius 999 px hanya untuk penanda status kecil, bukan tombol atau kartu.
- Border 1 px memakai line, kecuali kontrol form memakai line-strong.
- Bayangan hanya untuk elemen mengambang: dialog dan menu geser. Kartu memakai border, bukan bayangan, agar halaman tidak terasa melayang.

Jarak vertikal antar bagian halaman: 32 px di ponsel, 40 px di desktop. Konten utama maksimal 1120 px.

## 5. Layout

- Desktop 1024 px ke atas: sidebar tetap 248 px, header konten di kanan, konten maksimal 1120 px.
- Tablet 768 sampai 1023 px: sidebar menjadi menu geser, header menampilkan tombol menu.
- Ponsel di bawah 768 px: satu kolom, padding halaman 16 px, tombol aksi selebar kontainer bila perlu.
- 320 px: navigasi, filter, dan dialog tetap muat tanpa overflow horizontal.
- Grid dashboard: 12 kolom. Ringkasan memakai satu baris ledger dengan pemisah vertikal. Dua panel di bawahnya memakai rasio 7/5, lalu menumpuk di bawah 900 px.

## 6. Komponen

### Tombol

- Primer: latar accent, teks accent-contrast, tinggi minimal 44 px, radius 6 px.
- Sekunder: latar transparan, border line-strong, teks ink.
- Tenang: teks ink, tanpa border, untuk aksi rendah prioritas.
- Bahaya: border danger, teks danger, latar transparan. Konfirmasi memakai dialog.
- State: hover menggeser permukaan, active menurunkan 1 px, disabled memakai opacity dan cursor not-allowed, focus-visible memakai outline 2 px accent dengan offset 2 px.
- Tidak ada ikon panah dekoratif.

### Input, select, textarea

- Label terlihat di atas field, selalu terhubung dengan `htmlFor`.
- Border line-strong, latar surface, radius 6 px, tinggi 44 px.
- Pesan bantuan 13 px muted. Pesan error memakai danger dan `aria-describedby`.
- Select memakai chevron bawaan yang diganti dengan latar SVG sederhana, bukan ikon dekoratif.

### Panel dan kartu

- Panel memakai border line, latar surface, radius 12 px, tanpa bayangan.
- Kartu proyek memakai judul, deskripsi, dan angka tugas nyata.
- Baris tugas memakai garis pemisah, bukan kartu bertumpuk.

### Status dan prioritas

- Status ditampilkan sebagai teks dengan titik kecil: Belum dikerjakan, Sedang dikerjakan, Selesai.
- Prioritas tinggi memakai teks danger, prioritas `normal` memakai ink dan ditampilkan sebagai "Sedang", prioritas rendah memakai muted. Tidak ada tiga warna berbeda.
- Penanda tenggat lewat memakai danger dan teks "Lewat tenggat".
- Kartu proyek memakai titik warna dari `project_color` di samping nama. Warna adalah pelengkap, bukan pengganti label nama.

### Dialog

- Native dialog dengan backdrop gelap 40 persen.
- Escape menutup, fokus masuk ke field pertama, fokus kembali ke pemicu setelah tutup.
- Di ponsel, dialog menjadi panel bawah dengan lebar penuh dan sudut atas membulat.

### Navigasi

- Sidebar memuat nama produk, empat tujuan nyata (Dashboard, Tugas, Proyek, Pengaturan), dan menu akun di bawah.
- Item aktif memakai latar tint accent 8 persen dan garis kiri 2 px accent. Bukan pill.
- Di layar kecil, tombol menu membuka dialog navigasi dengan label aksesibel.

### Umpan balik

- Toast sukses di kanan bawah, `role="status"`, hilang otomatis setelah 4 detik, dapat ditutup.
- Error form tampil di atas field dan di ringkasan form dengan `role="alert"`.
- Loading memakai teks dan indikator garis, bukan skeleton dekoratif.

### Kondisi kosong

- Judul singkat, satu kalimat penjelas, dan satu aksi yang relevan.
- Membedakan "belum ada data" dari "tidak ada hasil filter".

## 7. Gerak

- Durasi 120 sampai 180 ms, easing `cubic-bezier(0.2, 0, 0, 1)`.
- Hanya transisi warna, border, opacity, dan transform kecil.
- Tidak ada fade-up massal, parallax, atau animasi berulang.
- `prefers-reduced-motion: reduce` mematikan transisi dan animasi non-esensial.

## 8. Tema

- Tiga pilihan: sistem, terang, gelap.
- Preferensi disimpan di profil dan cookie, sehingga server merender tema yang benar sejak HTML pertama.
- Tanpa cookie, tema mengikuti `prefers-color-scheme`.
- Toggle di header mengubah terang dan gelap; pilihan "sistem" tersedia di Pengaturan.

## 9. Aksesibilitas

- Kontras teks minimal 4.5:1, teks besar 3:1, border kontrol 3:1.
- Fokus terlihat, tidak pernah `outline: none` tanpa pengganti.
- Urutan Tab mengikuti urutan visual.
- Setiap tombol ikon memiliki `aria-label`, ikon dekoratif `aria-hidden`.
- Setiap input memiliki label terlihat.
- Dialog memakai `aria-modal`, judul terhubung dengan `aria-labelledby`.
- Status loading dan sukses diumumkan lewat live region.
- Tidak menonaktifkan zoom.

## 10. Suara copy

- Bahasa Indonesia, kalimat pendek, kata kerja konkret.
- Sebut tindakan yang terjadi: "Tugas disimpan", bukan "Berhasil".
- Hindari kata "seamless", "powerful", "revolusioner", "AI powered", dan seruan kosong.
- Tidak memakai em dash. Gunakan koma, titik, titik dua, atau tanda kurung.
- Tidak menampilkan pujian, statistik, atau jaminan yang tidak dapat dibuktikan.

## 11. Larangan spesifik untuk proyek ini

1. Tidak ada gradien biru ke ungu, orb, atau glow.
2. Tidak ada glassmorphism pada sidebar, kartu, dan dialog sekaligus.
3. Tidak ada ikon Lucide atau ikon sparkle, bintang, petir, dan robot.
4. Tidak ada angka statistik contoh di dashboard, termasuk saat kosong.
5. Tidak ada testimoni atau logo perusahaan fiktif.
6. Tidak ada tombol atau tautan tanpa tujuan nyata.
7. Tidak ada tema yang setengah jadi. Terang dan gelap sama-sama diuji.
