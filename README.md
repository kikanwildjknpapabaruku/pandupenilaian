# Pandu Penilaian

Situs belajar mandiri tentang Penilaian Properti berdasarkan Peraturan Menteri Keuangan Nomor 99 Tahun 2024 tentang Penilaian oleh Penilai Pemerintah di Lingkungan Direktorat Jenderal Kekayaan Negara.

## Isi

- **Pahami**: alur Penilaian, Kelas Penilaian (11 modul dengan kuis), situasi lapangan, kamus istilah, peta pasal, angka penting, ujian campuran.
- **Kerjakan**: penentu jenis nilai, kalkulator pendekatan pasar, biaya, dan pendapatan, rekonsiliasi dan pembulatan, masa berlaku laporan, cek kelengkapan berkas, pemilih teknik survei, kantor yang berwenang, analisis HBU sederhana.

## Struktur

```
index.html
assets/app.css    tampilan
assets/app.js     routing, tampilan, dan alat
assets/modul.js   materi kelas dan soal kuis
assets/data.js    istilah, peta pasal, jenis nilai, situasi, angka penting, daftar berkas
```

Situs statis tanpa proses build. Untuk menjalankan secara lokal:

```
python -m http.server 8765
```

lalu buka http://localhost:8765. Untuk Vercel, impor repo ini tanpa pengaturan build (Framework Preset: Other).

## Catatan

Bukan produk resmi DJKN. Materi ini tidak menggantikan bunyi peraturan, keputusan Direktur Jenderal, petunjuk teknis Penilaian, maupun pertimbangan profesional Penilai. Angka dalam contoh dan kalkulator adalah ilustrasi.
