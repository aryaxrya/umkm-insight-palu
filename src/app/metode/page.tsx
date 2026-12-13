import Link from "next/link";

const BAGIAN = [
  {
    judul: "Rumus dasar",
    isi: [
      "Omzet = jumlah porsi × harga jual, dijumlahkan dari semua baris penjualan.",
      "Margin per porsi = harga jual − harga modal (modal bahan per porsi).",
      "Laba kotor = jumlah porsi × margin per porsi. Ini belum mengurangi sewa, gaji, listrik, gas, dan biaya operasional lain, jadi bukan laba bersih.",
      "Rata-rata transaksi = total omzet ÷ jumlah transaksi unik (dari kolom transaksi_id). Tanpa kolom itu, rata-rata transaksi tidak dihitung.",
    ],
  },
  {
    judul: "Patokan popularitas",
    isi: [
      "Menu dianggap populer jika porsi terjualnya mencapai minimal 70% dari rata-rata porsi per menu.",
      "Contoh: total penjualan 1.200 porsi dari 12 menu, rata-ratanya 100 porsi per menu. Patokan popularitasnya 70 porsi. Menu yang terjual 70 porsi atau lebih dianggap populer.",
      "Patokan ini mengikuti cara klasik menu engineering (Kasavana & Smith), supaya menu yang sedikit di bawah rata-rata tidak langsung dicap tidak laku.",
    ],
  },
  {
    judul: "Patokan margin",
    isi: [
      "Menu dianggap marginnya tinggi jika margin per porsinya mencapai atau melebihi margin rata-rata tertimbang seluruh menu.",
      "Rata-rata tertimbang artinya menu yang terjual lebih banyak memberi pengaruh lebih besar. Rumusnya: total laba kotor ÷ total porsi yang punya harga modal.",
      "Jika harga_modal kosong, margin dan klasifikasi menu tidak ditampilkan. Analisis penjualan tetap berjalan.",
    ],
  },
  {
    judul: "Empat kelompok menu",
    isi: [
      "Bintang: populer dan margin tinggi. Pertahankan kualitas dan stoknya, jadikan menu unggulan.",
      "Andalan: populer tetapi margin rendah. Menu ini membawa pelanggan datang, tetapi keuntungannya tipis. Evaluasi modal, porsi, atau harga; atau bundel dengan menu bermargin baik.",
      "Teka-teki: kurang populer tetapi margin tinggi. Promosikan saat jam ramai atau ubah posisinya di daftar menu.",
      "Beban: kurang populer dan margin rendah. Evaluasi resep dan harga, atau pertimbangkan menggantinya setelah diuji.",
    ],
  },
  {
    judul: "Rekomendasi",
    isi: [
      "Rekomendasi dibuat dengan aturan tetap (rule-based), bukan AI. Contoh aturannya: menu Bintang teratas disarankan jadi unggulan; menu Andalan teratas disarankan dievaluasi marginnya; menu Teka-teki teratas disarankan dipromosikan pada jam teramai.",
      "Setiap rekomendasi menampilkan angka pendukungnya, misalnya jumlah porsi dan margin menu tersebut, supaya pemilik usaha bisa menilai sendiri masuk akal atau tidak.",
    ],
  },
  {
    judul: "Perkiraan 7 hari",
    isi: [
      "Perkiraan memakai rata-rata bergerak: rata-rata porsi dan omzet per hari selama 7 hari terakhir dalam data, lalu dikalikan 7.",
      "Perkiraan hanya ditampilkan jika rentang data minimal 14 hari.",
      "Ini perkiraan sederhana untuk membantu menyiapkan bahan, bukan prediksi pasti. Cuaca, acara di sekitar lokasi, hari libur, dan promosi dapat membuat penjualan nyata berbeda jauh.",
    ],
  },
  {
    judul: "Pembacaan file dan privasi",
    isi: [
      "File CSV dibaca dengan Papa Parse dan file Excel (.xlsx) dibaca dengan ExcelJS, semuanya langsung di browser. Tidak ada file yang dikirim ke server, tidak ada database, dan tidak ada login.",
      "Template Excel dari halaman Analisis sudah terformat dan bisa langsung diunggah kembali setelah diisi. Untuk CSV, pemisah koma dan titik koma diterima. Tanggal boleh YYYY-MM-DD atau DD/MM/YYYY. Harga boleh ditulis 18000, 18.000, atau Rp18.000.",
      "Baris yang tidak terbaca dihitung dan dicontohkan pesannya, lalu tidak ikut dihitung. Baris kosong penuh diabaikan.",
    ],
  },
  {
    judul: "Keterbatasan",
    isi: [
      "Hasil hanya sebaik data yang dimasukkan. Jika catatan penjualan tidak lengkap, kesimpulannya ikut meleset.",
      "Margin di sini hanya memperhitungkan modal bahan per porsi, bukan seluruh biaya usaha.",
      "Data contoh di situs ini adalah data dummy dari warung fiktif, bukan data UMKM asli di Palu.",
      "Klasifikasi menu adalah alat bantu berpikir, bukan perintah. Menu Beban yang menjadi ciri khas warung mungkin tetap layak dipertahankan.",
    ],
  },
];

export default function HalamanMetode() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-hijau sm:text-4xl">
        Metode
      </h1>
      <p className="mt-2 text-lg text-tinta-lembut">
        Semua angka di halaman Analisis dihitung dengan rumus sederhana yang
        dijelaskan di sini, supaya bisa kamu periksa dan jelaskan ulang.
      </p>

      <div className="mt-6 divide-y divide-garis border-y border-garis">
        {BAGIAN.map((bagian) => (
          <section key={bagian.judul} className="kartu-cetak py-6">
            <h2 className="font-display text-xl font-semibold text-hijau">
              {bagian.judul}
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-tinta-lembut marker:text-kunyit">
              {bagian.isi.map((kalimat) => (
                <li key={kalimat}>{kalimat}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="no-print mt-10 flex flex-col gap-5 rounded-2xl bg-hijau px-6 py-7 text-krem sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-2xl font-semibold">
          Sudah paham caranya? Coba datanya
        </h2>
        <Link
          href="/analisis"
          className="tombol shrink-0 rounded-lg bg-kunyit px-7 py-3.5 text-center font-semibold text-tinta hover:bg-[#d19a26]"
        >
          Buka halaman Analisis
        </Link>
      </div>
    </div>
  );
}
