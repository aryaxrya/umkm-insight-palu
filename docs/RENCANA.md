# Rencana UMKM Insight Palu

Project portofolio Aryadana Agung Karama setelah SultengSiaga, dipilih dan
disetujui untuk mulai dibangun pada 13 Desember 2026. Fokus: analisis
penjualan dan menu UMKM kuliner di Palu, sebagai persiapan semester 4
(Data Sains, Pemrograman Web, Kewirausahaan, Sistem Pendukung Cerdas).

## MVP (tahap pertama)

- [x] Halaman Beranda, Analisis, Metode (Bahasa Indonesia, responsif)
- [x] Data contoh dummy deterministik 90 hari, 12 menu, empat kelompok menu
      muncul (Bintang/Andalan/Teka-teki/Beban)
- [x] Analisis CSV di browser (Papa Parse), tanpa login/backend/database
- [x] Validasi baris: baris bermasalah dilaporkan, tidak dibuang diam-diam
- [x] Dashboard ringkasan + grafik (tren omzet, menu terlaris, per hari,
      per jam, scatter popularitas vs margin)
- [x] Klasifikasi menu dengan patokan transparan dari data sendiri
- [x] Rekomendasi rule-based dengan angka pendukung
- [x] Perkiraan 7 hari rata-rata bergerak (syarat data ≥ 14 hari)
- [x] Unduh template Excel terformat, unduh ringkasan menu Excel, cetak laporan
- [x] Unggah file Excel (.xlsx) selain CSV; thumbnail OG 1200×630 dari kode
- [x] Revisi cek HP arya: footer dibersihkan, angka besar muat di kartu,
      kolom Menu tabel klasifikasi dibekukan saat digeser
- [x] Unit test logika perhitungan, lint, production build
- [x] Push ke GitHub dan deploy ke Vercel
      (live di https://umkm-insight-palu.vercel.app)
- [ ] Cek tampilan di HP oleh arya, screenshot untuk README/portofolio

## Tahap berikutnya

- [x] Notebook Python EDA (`analysis/eda_umkm_insight.ipynb`) dari data contoh:
      pertanyaan bisnis, pembersihan data, tren dan pola hari/jam, klasifikasi
      menu dengan patokan yang sama seperti web, perkiraan 7 hari + backtest
      (MAPE), kesimpulan dan keterbatasan. Sudah dijalankan penuh tanpa error.
- [ ] Bandingkan dua periode penjualan
- [ ] Simpan riwayat analisis secara lokal di browser
- [ ] Kalkulator HPP dari rincian bahan
- [ ] Uji coba dengan satu UMKM kuliner nyata di Palu

## Batasan yang dikunci

- Bukan aplikasi kasir/POS, bukan stok marketplace, bukan akuntansi.
- Tanpa login dan database pada MVP; file tidak meninggalkan browser.
- Data contoh selalu dilabeli dummy, bukan data UMKM asli.
- Rekomendasi dan perkiraan tidak dijanjikan pasti benar.
- Semua library, ikon, dan font open source atau buatan sendiri; lisensi MIT.
