// Data contoh DUMMY untuk demo UMKM Insight Palu.
// Ini BUKAN data UMKM asli: satu warung fiktif di Palu, dibangkitkan secara
// deterministik (seed tetap) supaya hasil demo selalu sama dan bisa diuji.

import type { BarisPenjualan } from "./analisis";

interface MenuContoh {
  menu: string;
  kategori: string;
  hargaJual: number;
  hargaModal: number;
  bobot: number; // peluang dipilih pelanggan; makin besar makin laris
}

// Bobot dan margin dirancang agar keempat kelompok menu muncul:
// Bintang (laris + margin baik), Andalan (laris + margin tipis),
// Teka-teki (jarang + margin baik), Beban (jarang + margin tipis).
export const MENU_CONTOH: MenuContoh[] = [
  { menu: "Ayam Geprek", kategori: "Makanan", hargaJual: 18000, hargaModal: 10500, bobot: 10 },
  { menu: "Nasi Kuning", kategori: "Makanan", hargaJual: 15000, hargaModal: 8500, bobot: 9 },
  { menu: "Mie Cakalang", kategori: "Makanan", hargaJual: 16000, hargaModal: 9500, bobot: 7 },
  { menu: "Ayam Bakar", kategori: "Makanan", hargaJual: 25000, hargaModal: 16000, bobot: 5 },
  { menu: "Kaledo", kategori: "Makanan", hargaJual: 35000, hargaModal: 21000, bobot: 2 },
  { menu: "Ikan Bakar Rica", kategori: "Makanan", hargaJual: 30000, hargaModal: 19500, bobot: 3 },
  { menu: "Lalampa", kategori: "Camilan", hargaJual: 5000, hargaModal: 3500, bobot: 6 },
  { menu: "Pisang Goreng", kategori: "Camilan", hargaJual: 10000, hargaModal: 6500, bobot: 6 },
  { menu: "Es Teh", kategori: "Minuman", hargaJual: 5000, hargaModal: 1800, bobot: 11 },
  { menu: "Kopi Susu Gula Aren", kategori: "Minuman", hargaJual: 15000, hargaModal: 8000, bobot: 5 },
  { menu: "Jus Alpukat", kategori: "Minuman", hargaJual: 15000, hargaModal: 11000, bobot: 2 },
  { menu: "Sayur Uta Dada", kategori: "Makanan", hargaJual: 12000, hargaModal: 9000, bobot: 1.5 },
];

export const TANGGAL_AWAL_CONTOH = "2026-09-14";
export const JUMLAH_HARI_CONTOH = 90;

// PRNG sederhana (mulberry32) agar data contoh selalu sama di semua perangkat.
function buatAcak(seed: number): () => number {
  let keadaan = seed >>> 0;
  return () => {
    keadaan = (keadaan + 0x6d2b79f5) >>> 0;
    let t = keadaan;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Bobot jam buka warung: ramai saat makan siang (11-13) dan malam (18-20).
const BOBOT_JAM: { jam: number; bobot: number }[] = [
  { jam: 7, bobot: 2 },
  { jam: 8, bobot: 3 },
  { jam: 9, bobot: 2 },
  { jam: 10, bobot: 3 },
  { jam: 11, bobot: 8 },
  { jam: 12, bobot: 11 },
  { jam: 13, bobot: 8 },
  { jam: 14, bobot: 3 },
  { jam: 15, bobot: 3 },
  { jam: 16, bobot: 4 },
  { jam: 17, bobot: 5 },
  { jam: 18, bobot: 9 },
  { jam: 19, bobot: 10 },
  { jam: 20, bobot: 7 },
  { jam: 21, bobot: 3 },
];

function pilihBerbobot<T extends { bobot: number }>(
  acak: () => number,
  pilihan: T[],
): T {
  const total = pilihan.reduce((s, p) => s + p.bobot, 0);
  let sisa = acak() * total;
  for (const p of pilihan) {
    sisa -= p.bobot;
    if (sisa <= 0) return p;
  }
  return pilihan[pilihan.length - 1];
}

/** Membangkitkan data contoh dummy 90 hari (deterministik). */
export function buatDataContoh(): BarisPenjualan[] {
  const acak = buatAcak(20261213);
  const baris: BarisPenjualan[] = [];
  const awal = new Date(`${TANGGAL_AWAL_CONTOH}T00:00:00Z`);
  let nomorTransaksi = 0;

  for (let hariKe = 0; hariKe < JUMLAH_HARI_CONTOH; hariKe++) {
    const tanggalObj = new Date(awal.getTime() + hariKe * 86400000);
    const tanggal = tanggalObj.toISOString().slice(0, 10);
    const hariDalamSeminggu = tanggalObj.getUTCDay(); // 0 Minggu, 6 Sabtu
    const akhirPekan = hariDalamSeminggu === 0 || hariDalamSeminggu === 6;
    // Tren naik perlahan + akhir pekan lebih ramai + variasi harian.
    const tren = 1 + hariKe * 0.002;
    const dasar = akhirPekan ? 82 : 56;
    const jumlahTransaksi = Math.round(
      dasar * tren * (0.85 + acak() * 0.3),
    );

    for (let t = 0; t < jumlahTransaksi; t++) {
      nomorTransaksi += 1;
      const transaksiId = `TRX-${String(nomorTransaksi).padStart(5, "0")}`;
      const jamPilihan = pilihBerbobot(acak, BOBOT_JAM);
      const menit = Math.floor(acak() * 60);
      const jam = `${String(jamPilihan.jam).padStart(2, "0")}:${String(menit).padStart(2, "0")}`;
      // Satu transaksi berisi 1-3 menu berbeda.
      const jumlahItem = acak() < 0.45 ? 1 : acak() < 0.8 ? 2 : 3;
      const menuTerpilih = new Set<string>();
      for (let i = 0; i < jumlahItem; i++) {
        const menu = pilihBerbobot(acak, MENU_CONTOH);
        if (menuTerpilih.has(menu.menu)) continue;
        menuTerpilih.add(menu.menu);
        baris.push({
          tanggal,
          jam,
          menu: menu.menu,
          kategori: menu.kategori,
          jumlah: acak() < 0.2 ? 2 : 1,
          hargaJual: menu.hargaJual,
          hargaModal: menu.hargaModal,
          transaksiId,
        });
      }
    }
  }

  baris.sort(
    (a, b) =>
      a.tanggal.localeCompare(b.tanggal) ||
      (a.jam ?? "").localeCompare(b.jam ?? "") ||
      (a.transaksiId ?? "").localeCompare(b.transaksiId ?? ""),
  );
  return baris;
}

/** Mengubah baris penjualan menjadi teks CSV (untuk data/contoh_penjualan.csv). */
export function barisKeCsv(baris: BarisPenjualan[]): string {
  const kepala =
    "tanggal,jam,menu,kategori,jumlah,harga_jual,harga_modal,transaksi_id";
  const isi = baris.map((b) =>
    [
      b.tanggal,
      b.jam ?? "",
      b.menu,
      b.kategori ?? "",
      b.jumlah,
      b.hargaJual,
      b.hargaModal ?? "",
      b.transaksiId ?? "",
    ].join(","),
  );
  return [kepala, ...isi].join("\n") + "\n";
}

export const TEMPLATE_CSV = `tanggal,jam,menu,kategori,jumlah,harga_jual,harga_modal,transaksi_id
2026-12-01,12:30,Ayam Geprek,Makanan,2,18000,10500,TRX-001
2026-12-01,12:30,Es Teh,Minuman,2,5000,1800,TRX-001
2026-12-01,19:15,Nasi Kuning,Makanan,1,15000,8500,TRX-002
`;
