// Logika inti UMKM Insight Palu.
// Semua fungsi di file ini murni (tanpa akses DOM/jaringan) supaya bisa diuji
// dengan unit test dan dipakai ulang oleh halaman web maupun notebook nanti.

export interface BarisPenjualan {
  tanggal: string; // YYYY-MM-DD
  jam: string | null; // HH:MM
  menu: string;
  kategori: string | null;
  jumlah: number;
  hargaJual: number;
  hargaModal: number | null;
  transaksiId: string | null;
}

export interface HasilNormalisasi {
  baris: BarisPenjualan[];
  totalBarisData: number;
  barisBermasalah: number;
  contohMasalah: string[];
  kolomHilang: string[];
  adaHargaModal: boolean;
  adaTransaksiId: boolean;
  adaJam: boolean;
}

export type KelompokMenu = "Bintang" | "Andalan" | "Teka-teki" | "Beban";

export interface RingkasanMenu {
  menu: string;
  kategori: string | null;
  jumlah: number;
  omzet: number;
  labaKotor: number | null;
  marginPerPorsi: number | null;
  hargaJualRataRata: number;
  pangsaJumlah: number; // 0..1
  populer: boolean;
  marginTinggi: boolean | null;
  kelompok: KelompokMenu | null;
}

export interface RingkasanAnalisis {
  totalOmzet: number;
  totalPorsi: number;
  totalTransaksi: number | null;
  rataRataTransaksi: number | null;
  labaKotor: number | null;
  tanggalAwal: string;
  tanggalAkhir: string;
  jumlahHariData: number;
  hariTeramai: { hari: string; porsi: number; omzet: number } | null;
  jamTeramai: { jam: number; porsi: number } | null;
  omzetPerHari: { tanggal: string; omzet: number; porsi: number }[];
  perHariDalamSeminggu: { hari: string; porsi: number; omzet: number }[];
  perJam: { jam: string; porsi: number }[];
  menu: RingkasanMenu[];
  patokanPopularitas: number; // porsi minimum agar dianggap populer
  patokanMargin: number | null; // margin per porsi rata-rata tertimbang
  adaHargaModal: boolean;
}

export interface Rekomendasi {
  judul: string;
  isi: string;
  kelompok: KelompokMenu | "Umum";
}

export interface Perkiraan {
  cukupData: boolean;
  jumlahHariData: number;
  rataRataPorsiPerHari: number;
  perkiraanPorsi7Hari: number;
  perkiraanOmzet7Hari: number;
  menuUtama: { menu: string; perkiraanPorsi7Hari: number }[];
}

export const KOLOM_WAJIB = [
  "tanggal",
  "menu",
  "jumlah",
  "harga_jual",
  "harga_modal",
] as const;

const NAMA_HARI = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

/**
 * Membersihkan angka format Indonesia: "Rp18.000", "18.000", "18.000,50",
 * "18000", "Rp 18.000,-" menjadi number. Mengembalikan null jika tidak valid.
 */
export function parseAngka(nilai: unknown): number | null {
  if (typeof nilai === "number") {
    return Number.isFinite(nilai) ? nilai : null;
  }
  if (typeof nilai !== "string") return null;
  let teks = nilai.trim().toLowerCase();
  if (!teks) return null;
  teks = teks
    .replace(/^rp\.?\s*/, "")
    .replace(/,-$/, "")
    .replace(/\s/g, "");
  if (!/^-?[\d.,]+$/.test(teks)) return null;

  const adaKoma = teks.includes(",");
  const adaTitik = teks.includes(".");
  if (adaKoma && adaTitik) {
    // 18.000,50 -> titik pemisah ribuan, koma desimal
    teks = teks.replace(/\./g, "").replace(",", ".");
  } else if (adaKoma) {
    // 18,5 -> desimal; 18,000 -> ribuan gaya Inggris, perlakukan sebagai ribuan
    const bagian = teks.split(",");
    teks =
      bagian.length === 2 && bagian[1].length === 3
        ? bagian.join("")
        : teks.replace(",", ".");
  } else if (adaTitik) {
    const bagian = teks.split(".");
    // 18.000 / 1.250.000 -> pemisah ribuan; 18.5 -> desimal
    const semuaRibuan =
      bagian.length > 1 &&
      bagian.slice(1).every((b) => b.length === 3) &&
      bagian[0].length <= 3;
    if (semuaRibuan) teks = bagian.join("");
  }
  const hasil = Number(teks);
  return Number.isFinite(hasil) ? hasil : null;
}

/**
 * Menerima tanggal "YYYY-MM-DD" atau "DD/MM/YYYY" (juga DD-MM-YYYY),
 * mengembalikan format baku YYYY-MM-DD atau null jika tidak valid.
 */
export function parseTanggal(nilai: unknown): string | null {
  if (typeof nilai !== "string") return null;
  const teks = nilai.trim();
  let tahun: number, bulan: number, hari: number;
  const iso = teks.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const lokal = teks.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (iso) {
    tahun = Number(iso[1]);
    bulan = Number(iso[2]);
    hari = Number(iso[3]);
  } else if (lokal) {
    hari = Number(lokal[1]);
    bulan = Number(lokal[2]);
    tahun = Number(lokal[3]);
  } else {
    return null;
  }
  if (bulan < 1 || bulan > 12 || hari < 1 || hari > 31) return null;
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari));
  if (
    tanggal.getUTCFullYear() !== tahun ||
    tanggal.getUTCMonth() !== bulan - 1 ||
    tanggal.getUTCDate() !== hari
  ) {
    return null;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${tahun}-${pad(bulan)}-${pad(hari)}`;
}

/** Menerima "12:30", "12.30", "12" -> "12:30"; null jika tidak valid/kosong. */
export function parseJam(nilai: unknown): string | null {
  if (typeof nilai !== "string" && typeof nilai !== "number") return null;
  const teks = String(nilai).trim();
  if (!teks) return null;
  const cocok = teks.match(/^(\d{1,2})(?:[:.](\d{1,2}))?/);
  if (!cocok) return null;
  const jam = Number(cocok[1]);
  const menit = cocok[2] ? Number(cocok[2]) : 0;
  if (jam > 23 || menit > 59) return null;
  return `${String(jam).padStart(2, "0")}:${String(menit).padStart(2, "0")}`;
}

function normalisasiNamaKolom(nama: string): string {
  return nama
    .trim()
    .toLowerCase()
    .replace(/^\ufeff/, "")
    .replace(/[\s-]+/g, "_");
}

/**
 * Mengubah baris mentah hasil Papa Parse (objek per baris) menjadi
 * BarisPenjualan yang bersih. Baris bermasalah dihitung dan dicontohkan,
 * tidak dibuang diam-diam.
 */
export function normalisasiBaris(
  mentah: Record<string, unknown>[],
): HasilNormalisasi {
  const baris: BarisPenjualan[] = [];
  const contohMasalah: string[] = [];
  let barisBermasalah = 0;
  let totalBarisData = 0;

  // Petakan nama kolom asli -> nama baku, dari baris pertama yang punya kunci.
  const petaKolom = new Map<string, string>();
  for (const item of mentah) {
    for (const kunci of Object.keys(item)) {
      const baku = normalisasiNamaKolom(kunci);
      if (!petaKolom.has(baku)) petaKolom.set(baku, kunci);
    }
    if (petaKolom.size > 0) break;
  }
  const kolomHilang = KOLOM_WAJIB.filter((k) => !petaKolom.has(k));

  const ambil = (item: Record<string, unknown>, baku: string): unknown => {
    const kunci = petaKolom.get(baku);
    return kunci ? item[kunci] : undefined;
  };

  mentah.forEach((item, indeks) => {
    const nilai = Object.values(item).map((v) =>
      v === null || v === undefined ? "" : String(v).trim(),
    );
    if (nilai.every((v) => v === "")) return; // baris kosong penuh, abaikan
    totalBarisData += 1;
    const nomorBaris = indeks + 2; // +1 header, +1 karena mulai dari 1

    const tanggal = parseTanggal(ambil(item, "tanggal"));
    const menuMentah = ambil(item, "menu");
    const menu =
      typeof menuMentah === "string" ? menuMentah.trim() : "";
    const jumlah = parseAngka(ambil(item, "jumlah"));
    const hargaJual = parseAngka(ambil(item, "harga_jual"));
    const modalMentah = ambil(item, "harga_modal");
    const modalKosong =
      modalMentah === undefined ||
      modalMentah === null ||
      String(modalMentah).trim() === "";
    const hargaModal = modalKosong ? null : parseAngka(modalMentah);

    const masalah: string[] = [];
    if (!tanggal) masalah.push("tanggal tidak terbaca");
    if (!menu) masalah.push("menu kosong");
    if (jumlah === null || jumlah <= 0)
      masalah.push("jumlah harus angka lebih dari 0");
    if (hargaJual === null || hargaJual < 0)
      masalah.push("harga_jual tidak terbaca");
    if (!modalKosong && (hargaModal === null || hargaModal < 0))
      masalah.push("harga_modal tidak terbaca");

    if (masalah.length > 0) {
      barisBermasalah += 1;
      if (contohMasalah.length < 5) {
        contohMasalah.push(`Baris ${nomorBaris}: ${masalah.join(", ")}.`);
      }
      return;
    }

    const kategoriMentah = ambil(item, "kategori");
    const transaksiMentah = ambil(item, "transaksi_id");
    baris.push({
      tanggal: tanggal as string,
      jam: parseJam(ambil(item, "jam")),
      menu,
      kategori:
        typeof kategoriMentah === "string" && kategoriMentah.trim()
          ? kategoriMentah.trim()
          : null,
      jumlah: jumlah as number,
      hargaJual: hargaJual as number,
      hargaModal,
      transaksiId:
        transaksiMentah !== undefined &&
        transaksiMentah !== null &&
        String(transaksiMentah).trim()
          ? String(transaksiMentah).trim()
          : null,
    });
  });

  return {
    baris,
    totalBarisData,
    barisBermasalah,
    contohMasalah,
    kolomHilang: [...kolomHilang],
    adaHargaModal: baris.some((b) => b.hargaModal !== null),
    adaTransaksiId: baris.some((b) => b.transaksiId !== null),
    adaJam: baris.some((b) => b.jam !== null),
  };
}

export function namaHari(tanggalIso: string): string {
  const [tahun, bulan, hari] = tanggalIso.split("-").map(Number);
  return NAMA_HARI[new Date(Date.UTC(tahun, bulan - 1, hari)).getUTCDay()];
}

/**
 * Menghitung ringkasan dashboard + klasifikasi menu.
 * Patokan popularitas (Kasavana & Smith): 70% dari rata-rata porsi per menu.
 * Patokan margin: margin per porsi rata-rata tertimbang seluruh menu.
 */
export function analisisPenjualan(
  baris: BarisPenjualan[],
): RingkasanAnalisis | null {
  if (baris.length === 0) return null;

  const totalOmzet = baris.reduce((s, b) => s + b.jumlah * b.hargaJual, 0);
  const totalPorsi = baris.reduce((s, b) => s + b.jumlah, 0);
  const adaHargaModal = baris.some((b) => b.hargaModal !== null);
  const labaKotor = adaHargaModal
    ? baris.reduce(
        (s, b) =>
          b.hargaModal === null
            ? s
            : s + b.jumlah * (b.hargaJual - b.hargaModal),
        0,
      )
    : null;

  const transaksiUnik = new Set(
    baris.map((b) => b.transaksiId).filter((id): id is string => id !== null),
  );
  const totalTransaksi = transaksiUnik.size > 0 ? transaksiUnik.size : null;

  const tanggalTerurut = [...new Set(baris.map((b) => b.tanggal))].sort();
  const tanggalAwal = tanggalTerurut[0];
  const tanggalAkhir = tanggalTerurut[tanggalTerurut.length - 1];

  // Omzet per hari kalender (hari tanpa penjualan tetap ditampilkan 0
  // di dalam rentang data, supaya tren tidak menyesatkan).
  const perTanggal = new Map<string, { omzet: number; porsi: number }>();
  for (const b of baris) {
    const kini = perTanggal.get(b.tanggal) ?? { omzet: 0, porsi: 0 };
    kini.omzet += b.jumlah * b.hargaJual;
    kini.porsi += b.jumlah;
    perTanggal.set(b.tanggal, kini);
  }
  const omzetPerHari: RingkasanAnalisis["omzetPerHari"] = [];
  const mulai = new Date(`${tanggalAwal}T00:00:00Z`);
  const selesai = new Date(`${tanggalAkhir}T00:00:00Z`);
  for (
    let t = mulai.getTime();
    t <= selesai.getTime();
    t += 24 * 60 * 60 * 1000
  ) {
    const iso = new Date(t).toISOString().slice(0, 10);
    const data = perTanggal.get(iso) ?? { omzet: 0, porsi: 0 };
    omzetPerHari.push({ tanggal: iso, omzet: data.omzet, porsi: data.porsi });
  }

  const urutanHari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];
  const petaHari = new Map(urutanHari.map((h) => [h, { porsi: 0, omzet: 0 }]));
  for (const b of baris) {
    const data = petaHari.get(namaHari(b.tanggal));
    if (data) {
      data.porsi += b.jumlah;
      data.omzet += b.jumlah * b.hargaJual;
    }
  }
  const perHariDalamSeminggu = urutanHari.map((hari) => ({
    hari,
    porsi: petaHari.get(hari)?.porsi ?? 0,
    omzet: petaHari.get(hari)?.omzet ?? 0,
  }));
  const hariTeramai =
    [...perHariDalamSeminggu].sort((a, b) => b.porsi - a.porsi)[0] ?? null;

  const petaJam = new Map<number, number>();
  for (const b of baris) {
    if (!b.jam) continue;
    const jam = Number(b.jam.slice(0, 2));
    petaJam.set(jam, (petaJam.get(jam) ?? 0) + b.jumlah);
  }
  const perJam = [...petaJam.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([jam, porsi]) => ({
      jam: `${String(jam).padStart(2, "0")}.00`,
      porsi,
    }));
  const jamTeramaiEntri = [...petaJam.entries()].sort(
    (a, b) => b[1] - a[1],
  )[0];
  const jamTeramai = jamTeramaiEntri
    ? { jam: jamTeramaiEntri[0], porsi: jamTeramaiEntri[1] }
    : null;

  // Agregasi per menu
  const petaMenu = new Map<
    string,
    {
      kategori: string | null;
      jumlah: number;
      omzet: number;
      labaKotor: number;
      jumlahDenganModal: number;
    }
  >();
  for (const b of baris) {
    const kini =
      petaMenu.get(b.menu) ??
      {
        kategori: b.kategori,
        jumlah: 0,
        omzet: 0,
        labaKotor: 0,
        jumlahDenganModal: 0,
      };
    kini.jumlah += b.jumlah;
    kini.omzet += b.jumlah * b.hargaJual;
    if (b.hargaModal !== null) {
      kini.labaKotor += b.jumlah * (b.hargaJual - b.hargaModal);
      kini.jumlahDenganModal += b.jumlah;
    }
    if (!kini.kategori && b.kategori) kini.kategori = b.kategori;
    petaMenu.set(b.menu, kini);
  }

  const jumlahMenu = petaMenu.size;
  const patokanPopularitas =
    jumlahMenu > 0 ? 0.7 * (totalPorsi / jumlahMenu) : 0;
  const totalPorsiDenganModal = [...petaMenu.values()].reduce(
    (s, m) => s + m.jumlahDenganModal,
    0,
  );
  const patokanMargin =
    adaHargaModal && totalPorsiDenganModal > 0 && labaKotor !== null
      ? labaKotor / totalPorsiDenganModal
      : null;

  const menu: RingkasanMenu[] = [...petaMenu.entries()]
    .map(([nama, data]) => {
      const marginPerPorsi =
        data.jumlahDenganModal > 0
          ? data.labaKotor / data.jumlahDenganModal
          : null;
      const populer = data.jumlah >= patokanPopularitas;
      const marginTinggi =
        marginPerPorsi !== null && patokanMargin !== null
          ? marginPerPorsi >= patokanMargin
          : null;
      let kelompok: KelompokMenu | null = null;
      if (marginTinggi !== null) {
        kelompok = populer
          ? marginTinggi
            ? "Bintang"
            : "Andalan"
          : marginTinggi
            ? "Teka-teki"
            : "Beban";
      }
      return {
        menu: nama,
        kategori: data.kategori,
        jumlah: data.jumlah,
        omzet: data.omzet,
        labaKotor: data.jumlahDenganModal > 0 ? data.labaKotor : null,
        marginPerPorsi,
        hargaJualRataRata: data.jumlah > 0 ? data.omzet / data.jumlah : 0,
        pangsaJumlah: totalPorsi > 0 ? data.jumlah / totalPorsi : 0,
        populer,
        marginTinggi,
        kelompok,
      };
    })
    .sort((a, b) => b.jumlah - a.jumlah);

  return {
    totalOmzet,
    totalPorsi,
    totalTransaksi,
    rataRataTransaksi:
      totalTransaksi && totalTransaksi > 0
        ? totalOmzet / totalTransaksi
        : null,
    labaKotor,
    tanggalAwal,
    tanggalAkhir,
    jumlahHariData: omzetPerHari.length,
    hariTeramai:
      hariTeramai && hariTeramai.porsi > 0 ? hariTeramai : null,
    jamTeramai,
    omzetPerHari,
    perHariDalamSeminggu,
    perJam,
    menu,
    patokanPopularitas,
    patokanMargin,
    adaHargaModal,
  };
}

/** Rekomendasi berbasis aturan; setiap isi menyebut angka pendukungnya. */
export function buatRekomendasi(
  ringkasan: RingkasanAnalisis,
): Rekomendasi[] {
  const hasil: Rekomendasi[] = [];
  const persen = (n: number) =>
    `${(n * 100).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%`;

  const bintang = ringkasan.menu.filter((m) => m.kelompok === "Bintang");
  if (bintang.length > 0) {
    const teratas = bintang[0];
    hasil.push({
      kelompok: "Bintang",
      judul: `Jadikan ${teratas.menu} menu unggulan`,
      isi: `${teratas.menu} terjual ${formatAngka(teratas.jumlah)} porsi (${persen(teratas.pangsaJumlah)} dari semua penjualan) dengan margin ${formatRupiah(teratas.marginPerPorsi ?? 0)} per porsi. Pertahankan kualitas dan stoknya, dan tampilkan paling menonjol di daftar menu.`,
    });
  }

  const andalan = ringkasan.menu.filter((m) => m.kelompok === "Andalan");
  if (andalan.length > 0) {
    const teratas = andalan[0];
    const pasangan = bintang.find((m) => m.kategori !== teratas.kategori);
    hasil.push({
      kelompok: "Andalan",
      judul: `Perbaiki margin ${teratas.menu}`,
      isi: `${teratas.menu} laris (${formatAngka(teratas.jumlah)} porsi) tetapi marginnya hanya ${formatRupiah(teratas.marginPerPorsi ?? 0)} per porsi, di bawah patokan ${formatRupiah(ringkasan.patokanMargin ?? 0)}. Coba evaluasi modal bahan atau porsinya, naikkan harga sedikit, ${pasangan ? `atau bundel dengan ${pasangan.menu}` : "atau buat paket bundling dengan menu bermargin baik"}.`,
    });
  }

  const tekaTeki = ringkasan.menu.filter((m) => m.kelompok === "Teka-teki");
  if (tekaTeki.length > 0) {
    const teratas = tekaTeki[0];
    hasil.push({
      kelompok: "Teka-teki",
      judul: `Promosikan ${teratas.menu}`,
      isi: `Margin ${teratas.menu} bagus (${formatRupiah(teratas.marginPerPorsi ?? 0)} per porsi) tetapi baru terjual ${formatAngka(teratas.jumlah)} porsi. Tawarkan saat jam ramai${ringkasan.jamTeramai ? ` (sekitar pukul ${String(ringkasan.jamTeramai.jam).padStart(2, "0")}.00)` : ""}, ubah posisinya di daftar menu, atau jadikan menu rekomendasi hari ini.`,
    });
  }

  const beban = ringkasan.menu.filter((m) => m.kelompok === "Beban");
  if (beban.length > 0) {
    const nama = beban.map((m) => m.menu).join(", ");
    const totalPorsiBeban = beban.reduce((s, m) => s + m.jumlah, 0);
    hasil.push({
      kelompok: "Beban",
      judul: "Evaluasi menu kelompok Beban",
      isi: `${nama} bersama-sama hanya menyumbang ${formatAngka(totalPorsiBeban)} porsi (${persen(totalPorsiBeban / Math.max(ringkasan.totalPorsi, 1))} penjualan) dengan margin di bawah patokan. Pertimbangkan mengubah resep atau harga, atau menggantinya dengan menu baru yang diuji dalam jumlah kecil dulu.`,
    });
  }

  if (ringkasan.hariTeramai && ringkasan.jamTeramai) {
    hasil.push({
      kelompok: "Umum",
      judul: "Siapkan stok sebelum jam ramai",
      isi: `Penjualan terbanyak terjadi pada hari ${ringkasan.hariTeramai.hari} dan sekitar pukul ${String(ringkasan.jamTeramai.jam).padStart(2, "0")}.00 (${formatAngka(ringkasan.jamTeramai.porsi)} porsi pada jam tersebut selama periode data). Pastikan bahan menu Bintang dan Andalan siap sebelum jam itu, terutama pada hari ${ringkasan.hariTeramai.hari}.`,
    });
  }

  if (!ringkasan.adaHargaModal) {
    hasil.push({
      kelompok: "Umum",
      judul: "Isi harga modal untuk melihat margin",
      isi: "Data ini belum punya harga_modal, jadi klasifikasi Bintang/Andalan/Teka-teki/Beban belum bisa dihitung. Isi modal bahan per porsi pada CSV berikutnya agar menu yang laris tetapi tipis marginnya terlihat.",
    });
  }

  return hasil;
}

/**
 * Perkiraan sederhana 7 hari ke depan dari rata-rata bergerak
 * 7 hari terakhir dalam data. Butuh rentang data minimal 14 hari.
 */
export function perkiraan7Hari(
  baris: BarisPenjualan[],
  ringkasan: RingkasanAnalisis,
): Perkiraan {
  const cukupData = ringkasan.jumlahHariData >= 14;
  const tujuhHariTerakhir = ringkasan.omzetPerHari.slice(-7);
  const rataRataPorsiPerHari =
    tujuhHariTerakhir.length > 0
      ? tujuhHariTerakhir.reduce((s, h) => s + h.porsi, 0) /
        tujuhHariTerakhir.length
      : 0;
  const rataRataOmzetPerHari =
    tujuhHariTerakhir.length > 0
      ? tujuhHariTerakhir.reduce((s, h) => s + h.omzet, 0) /
        tujuhHariTerakhir.length
      : 0;

  const tanggalMulai = tujuhHariTerakhir[0]?.tanggal;
  const porsiMenuTerakhir = new Map<string, number>();
  if (tanggalMulai) {
    for (const b of baris) {
      if (b.tanggal >= tanggalMulai) {
        porsiMenuTerakhir.set(
          b.menu,
          (porsiMenuTerakhir.get(b.menu) ?? 0) + b.jumlah,
        );
      }
    }
  }
  const menuUtama = [...porsiMenuTerakhir.entries()]
    .map(([menu, porsi]) => ({ menu, perkiraanPorsi7Hari: Math.round(porsi) }))
    .sort((a, b) => b.perkiraanPorsi7Hari - a.perkiraanPorsi7Hari)
    .slice(0, 5);

  return {
    cukupData,
    jumlahHariData: ringkasan.jumlahHariData,
    rataRataPorsiPerHari,
    perkiraanPorsi7Hari: Math.round(rataRataPorsiPerHari * 7),
    perkiraanOmzet7Hari: Math.round(rataRataOmzetPerHari * 7),
    menuUtama,
  };
}

export function formatRupiah(nilai: number): string {
  return `Rp${Math.round(nilai).toLocaleString("id-ID")}`;
}

export function formatAngka(nilai: number): string {
  return Math.round(nilai).toLocaleString("id-ID");
}

export function formatTanggal(tanggalIso: string): string {
  const [tahun, bulan, hari] = tanggalIso.split("-").map(Number);
  const namaBulan = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  return `${hari} ${namaBulan[bulan - 1]} ${tahun}`;
}

/** Membuat isi CSV ringkasan menu untuk diunduh pengguna. */
export function ringkasanMenuCsv(ringkasan: RingkasanAnalisis): string {
  const kepala =
    "menu,kategori,jumlah_porsi,pangsa_penjualan_persen,omzet,harga_jual_rata_rata,margin_per_porsi,laba_kotor,kelompok";
  const barisCsv = ringkasan.menu.map((m) =>
    [
      `"${m.menu.replace(/"/g, '""')}"`,
      m.kategori ?? "",
      m.jumlah,
      (m.pangsaJumlah * 100).toFixed(1),
      Math.round(m.omzet),
      Math.round(m.hargaJualRataRata),
      m.marginPerPorsi === null ? "" : Math.round(m.marginPerPorsi),
      m.labaKotor === null ? "" : Math.round(m.labaKotor),
      m.kelompok ?? "",
    ].join(","),
  );
  return [kepala, ...barisCsv].join("\n");
}
