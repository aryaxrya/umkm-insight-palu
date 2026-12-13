# UMKM Insight Palu

**Lihat menu mana yang benar-benar menghasilkan.**

Web analisis penjualan untuk UMKM kuliner di Palu — warung makan, kedai kopi,
dan rumah makan kecil. Unggah catatan penjualan dalam bentuk CSV atau Excel, lalu lihat
menu terlaris, margin tiap menu, jam paling ramai, klasifikasi menu
(Bintang / Andalan / Teka-teki / Beban), rekomendasi sederhana, dan perkiraan
kebutuhan 7 hari ke depan.

Project portofolio Aryadana Agung Karama, mahasiswa S1 Sistem Informasi
Universitas Tadulako, sebagai persiapan mata kuliah semester 4: Data Sains,
Pemrograman Web, Kewirausahaan, dan Sistem Pendukung Cerdas.

## Cara pakai

1. Buka halaman **Analisis**. Data contoh (dummy) langsung ditampilkan supaya
   kamu bisa melihat bentuk hasilnya.
2. Untuk memakai data sendiri, unduh **template Excel** dari halaman
   Analisis — sudah terformat rapi (header berwarna, lebar kolom pas, kolom
   dibekukan, ada sheet *Cara Mengisi*). Isi dengan catatan penjualanmu,
   lalu unggah kembali file `.xlsx`-nya. File CSV juga tetap diterima.
3. Baca ringkasan, grafik, klasifikasi menu, dan rekomendasinya.
4. Unduh ringkasan menu sebagai Excel (`.xlsx`) terformat atau cetak laporannya.

Tidak perlu daftar atau login.

## Privasi

File CSV dibaca dengan Papa Parse dan file Excel dengan ExcelJS, semuanya
dihitung **langsung di browser**.
Tidak ada file yang dikirim ke server, tidak ada database, dan tidak ada
backend. Menutup tab berarti data hilang dari halaman.

## Format file penjualan (CSV / Excel)

Kolom wajib:

| Kolom | Arti | Contoh |
|---|---|---|
| `tanggal` | Tanggal penjualan | `2026-12-01` atau `01/12/2026` |
| `menu` | Nama menu | `Ayam Geprek` |
| `jumlah` | Jumlah porsi terjual | `2` |
| `harga_jual` | Harga jual per porsi | `18000` atau `Rp18.000` |
| `harga_modal` | Modal bahan per porsi | `10500` |

Kolom pilihan: `jam` (mis. `12:30`), `kategori` (mis. `Makanan`), dan
`transaksi_id` (kode nota, untuk menghitung jumlah dan rata-rata transaksi).

Catatan pembacaan data:

- Pemisah koma `,` dan titik koma `;` sama-sama diterima.
- Tanggal boleh `YYYY-MM-DD` atau `DD/MM/YYYY`.
- Harga boleh ditulis `18000`, `18.000`, atau `Rp18.000`.
- Baris yang bermasalah dihitung dan dicontohkan pesannya, tidak dibuang
  diam-diam.
- Jika `harga_modal` kosong, analisis penjualan tetap berjalan, tetapi
  margin dan klasifikasi menu tidak ditampilkan.

Template dan data contoh ada di folder [`data/`](data/):

- `data/template_penjualan.csv` — versi CSV dari template, berisi 3 baris contoh format. Tombol unduh di web menghasilkan versi Excel terformat.
- `data/contoh_penjualan.csv` — data contoh **dummy** 90 hari dari warung
  fiktif di Palu (bukan data UMKM asli), dibangkitkan deterministik oleh
  `src/lib/dataContoh.ts`. Jalankan `npm run generate-data` untuk membuat
  ulang file ini.

## Metode ringkas

- **Popularitas:** menu dianggap populer jika porsi terjualnya ≥ 70% dari
  rata-rata porsi per menu (cara klasik menu engineering Kasavana & Smith).
- **Margin:** menu dianggap marginnya tinggi jika margin per porsinya ≥
  margin rata-rata tertimbang seluruh menu.
- **Kelompok:** Bintang (populer + margin tinggi), Andalan (populer + margin
  rendah), Teka-teki (kurang populer + margin tinggi), Beban (kurang populer
  + margin rendah).
- **Rekomendasi:** aturan tetap (rule-based) dengan angka pendukung, bukan AI.
- **Perkiraan 7 hari:** rata-rata bergerak 7 hari terakhir, hanya jika data
  minimal 14 hari.

Penjelasan lengkap ada di halaman **Metode** pada web.

## Notebook Python (EDA)

Bagian Data Sains project ini ada di
[`analysis/eda_umkm_insight.ipynb`](analysis/eda_umkm_insight.ipynb) — notebook
Bahasa Indonesia yang sudah dijalankan penuh (output dan grafiknya tersimpan),
membaca `data/contoh_penjualan.csv` dengan patokan klasifikasi dan perkiraan
yang sama persis dengan web. Isinya:

1. Pertanyaan bisnis
2. Membaca dan membersihkan data (nilai kosong, duplikat, nilai tidak masuk akal)
3. Ringkasan omzet, porsi, transaksi, dan laba kotor
4. Tren omzet harian + rata-rata bergerak 7 hari
5. Pola hari dan jam ramai
6. Menu terlaris dan margin per menu
7. Klasifikasi Bintang/Andalan/Teka-teki/Beban + grafik sebaran popularitas vs margin
8. Perkiraan 7 hari dan uji akurasinya (*backtest* dengan MAPE)
9. Kesimpulan, rekomendasi berangka, dan keterbatasan

Menjalankan secara lokal:

```bash
pip install -r analysis/requirements.txt
jupyter notebook analysis/eda_umkm_insight.ipynb
```

Atau buka di Google Colab:
[Open In Colab](https://colab.research.google.com/github/aryaxrya/umkm-insight-palu/blob/main/analysis/eda_umkm_insight.ipynb)
— lalu unggah file `data/contoh_penjualan.csv` dan sesuaikan `DATA_PATH`
di notebook dengan lokasi file hasil unggahan.

## Batasan

- Laba kotor hanya mengurangi modal bahan, belum termasuk sewa, gaji,
  listrik, gas, dan biaya operasional lain.
- Perkiraan 7 hari adalah perkiraan sederhana, bukan prediksi pasti.
- Rekomendasi tidak menjamin penjualan naik; keputusan tetap di pemilik usaha.
- Data contoh adalah data dummy untuk demo.

## Teknologi

- [Next.js](https://nextjs.org) + TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Papa Parse](https://www.papaparse.com) untuk membaca CSV di browser
- [ExcelJS](https://github.com/exceljs/exceljs) untuk membuat dan membaca file Excel terformat di browser
- [Recharts](https://recharts.org) untuk grafik
- [Vitest](https://vitest.dev) untuk unit test logika perhitungan
- [pandas](https://pandas.pydata.org), [NumPy](https://numpy.org), dan
  [matplotlib](https://matplotlib.org) untuk notebook analisis Python

Semua library di atas open source. Ikon dan logo digambar sendiri sebagai SVG.
Font memakai font sistem perangkat, tanpa aset berbayar atau watermark.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Lalu buka http://localhost:3000.

Perintah lain:

```bash
npm test          # unit test logika perhitungan
npm run lint      # ESLint
npm run build     # production build
npm run generate-data   # buat ulang data contoh CSV
```

## Struktur

```text
src/app/            Halaman Beranda (/), Analisis (/analisis), Metode (/metode)
src/components/     Header, grafik, animasi angka
src/lib/analisis.ts Logika parsing, agregasi, klasifikasi, rekomendasi, perkiraan
src/lib/excel.ts    Template & ringkasan Excel terformat + pembaca .xlsx
src/lib/dataContoh.ts Generator data contoh dummy (deterministik)
data/               Template CSV dan data contoh CSV
analysis/           Notebook Python EDA + requirements.txt
docs/RENCANA.md     Rencana dan status pengembangan
```

## Lisensi

[MIT](LICENSE) © 2026 Aryadana Agung Karama.
