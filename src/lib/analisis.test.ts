import { describe, expect, it } from "vitest";
import {
  analisisPenjualan,
  buatRekomendasi,
  normalisasiBaris,
  parseAngka,
  parseJam,
  parseTanggal,
  perkiraan7Hari,
  ringkasanMenuCsv,
  type BarisPenjualan,
} from "./analisis";
import { buatDataContoh } from "./dataContoh";

describe("parseAngka", () => {
  it("membaca angka polos dan format rupiah Indonesia", () => {
    expect(parseAngka("18000")).toBe(18000);
    expect(parseAngka("Rp18.000")).toBe(18000);
    expect(parseAngka("Rp 1.250.000")).toBe(1250000);
    expect(parseAngka("18.000,50")).toBe(18000.5);
    expect(parseAngka("18,5")).toBe(18.5);
    expect(parseAngka(12000)).toBe(12000);
  });

  it("menolak teks yang bukan angka", () => {
    expect(parseAngka("")).toBeNull();
    expect(parseAngka("abc")).toBeNull();
    expect(parseAngka(null)).toBeNull();
    expect(parseAngka(undefined)).toBeNull();
  });
});

describe("parseTanggal", () => {
  it("menerima ISO dan format lokal DD/MM/YYYY", () => {
    expect(parseTanggal("2026-12-01")).toBe("2026-12-01");
    expect(parseTanggal("01/12/2026")).toBe("2026-12-01");
    expect(parseTanggal("1-12-2026")).toBe("2026-12-01");
  });

  it("menolak tanggal mustahil", () => {
    expect(parseTanggal("31/02/2026")).toBeNull();
    expect(parseTanggal("2026-13-01")).toBeNull();
    expect(parseTanggal("besok")).toBeNull();
    expect(parseTanggal("")).toBeNull();
  });
});

describe("parseJam", () => {
  it("menormalisasi jam", () => {
    expect(parseJam("12:30")).toBe("12:30");
    expect(parseJam("9.05")).toBe("09:05");
    expect(parseJam("19")).toBe("19:00");
    expect(parseJam("")).toBeNull();
    expect(parseJam("25:00")).toBeNull();
  });
});

describe("normalisasiBaris", () => {
  it("membersihkan baris valid dan menghitung baris bermasalah", () => {
    const hasil = normalisasiBaris([
      {
        tanggal: "01/12/2026",
        jam: "12:30",
        menu: "Ayam Geprek",
        kategori: "Makanan",
        jumlah: "2",
        harga_jual: "Rp18.000",
        harga_modal: "10.500",
        transaksi_id: "TRX-001",
      },
      {
        tanggal: "bukan tanggal",
        menu: "Es Teh",
        jumlah: "1",
        harga_jual: "5000",
        harga_modal: "1800",
      },
      {
        tanggal: "2026-12-01",
        menu: "",
        jumlah: "0",
        harga_jual: "5000",
        harga_modal: "",
      },
      { tanggal: "", menu: "", jumlah: "", harga_jual: "", harga_modal: "" },
    ]);
    expect(hasil.baris).toHaveLength(1);
    expect(hasil.baris[0]).toMatchObject({
      tanggal: "2026-12-01",
      menu: "Ayam Geprek",
      jumlah: 2,
      hargaJual: 18000,
      hargaModal: 10500,
    });
    expect(hasil.totalBarisData).toBe(3);
    expect(hasil.barisBermasalah).toBe(2);
    expect(hasil.contohMasalah.length).toBeGreaterThan(0);
    expect(hasil.kolomHilang).toEqual([]);
  });

  it("mengizinkan harga_modal kosong", () => {
    const hasil = normalisasiBaris([
      {
        tanggal: "2026-12-01",
        menu: "Nasi Kuning",
        jumlah: "3",
        harga_jual: "15000",
        harga_modal: "",
      },
    ]);
    expect(hasil.baris).toHaveLength(1);
    expect(hasil.baris[0].hargaModal).toBeNull();
    expect(hasil.adaHargaModal).toBe(false);
  });

  it("melaporkan kolom wajib yang hilang", () => {
    const hasil = normalisasiBaris([{ tanggal: "2026-12-01", menu: "X" }]);
    expect(hasil.kolomHilang).toContain("jumlah");
    expect(hasil.kolomHilang).toContain("harga_jual");
  });
});

function barisUji(
  menu: string,
  jumlah: number,
  hargaJual: number,
  hargaModal: number | null,
  tanggal = "2026-12-01",
): BarisPenjualan {
  return {
    tanggal,
    jam: "12:00",
    menu,
    kategori: "Makanan",
    jumlah,
    hargaJual,
    hargaModal,
    transaksiId: null,
  };
}

describe("analisisPenjualan dan klasifikasi", () => {
  it("menghitung agregasi dan empat kelompok menu", () => {
    // Patokan popularitas = 0,7 * (400/4) = 70 porsi.
    // Margin: A 8000, B 1000, C 9000, D 1000 -> rata-rata tertimbang 4750.
    const ringkasan = analisisPenjualan([
      barisUji("A", 100, 20000, 12000),
      barisUji("B", 100, 10000, 9000),
      barisUji("C", 100, 30000, 21000),
      barisUji("D", 100, 8000, 7000),
      // Tambahan agar A/B populer dan C/D tidak: geser dengan baris ekstra
      barisUji("A", 100, 20000, 12000, "2026-12-02"),
      barisUji("B", 100, 10000, 9000, "2026-12-02"),
    ]);
    expect(ringkasan).not.toBeNull();
    if (!ringkasan) return;
    expect(ringkasan.totalPorsi).toBe(600);
    expect(ringkasan.totalOmzet).toBe(
      200 * 20000 + 200 * 10000 + 100 * 30000 + 100 * 8000,
    );
    const kelompok = Object.fromEntries(
      ringkasan.menu.map((m) => [m.menu, m.kelompok]),
    );
    expect(kelompok).toEqual({
      A: "Bintang",
      B: "Andalan",
      C: "Teka-teki",
      D: "Beban",
    });
    expect(ringkasan.hariTeramai?.hari).toBe("Selasa"); // 1 Des 2026 = Selasa, 400 porsi
  });

  it("tanpa harga modal, klasifikasi margin tidak ditampilkan", () => {
    const ringkasan = analisisPenjualan([
      barisUji("A", 10, 20000, null),
      barisUji("B", 5, 10000, null),
    ]);
    expect(ringkasan?.adaHargaModal).toBe(false);
    expect(ringkasan?.labaKotor).toBeNull();
    expect(ringkasan?.menu.every((m) => m.kelompok === null)).toBe(true);
    const rekomendasi = buatRekomendasi(ringkasan!);
    expect(rekomendasi.some((r) => r.judul.includes("harga modal"))).toBe(
      true,
    );
  });

  it("menghitung transaksi unik dan rata-ratanya", () => {
    const baris: BarisPenjualan[] = [
      { ...barisUji("A", 1, 20000, 12000), transaksiId: "T1" },
      { ...barisUji("B", 1, 10000, 9000), transaksiId: "T1" },
      { ...barisUji("A", 1, 20000, 12000), transaksiId: "T2" },
    ];
    const ringkasan = analisisPenjualan(baris);
    expect(ringkasan?.totalTransaksi).toBe(2);
    expect(ringkasan?.rataRataTransaksi).toBe(25000);
  });

  it("ringkasan CSV memuat semua menu", () => {
    const ringkasan = analisisPenjualan([
      barisUji("Ayam Geprek", 10, 18000, 10500),
    ]);
    const csv = ringkasanMenuCsv(ringkasan!);
    expect(csv).toContain("menu,kategori,jumlah_porsi");
    expect(csv).toContain("Ayam Geprek");
  });
});

describe("perkiraan7Hari", () => {
  it("memakai rata-rata 7 hari terakhir dan butuh minimal 14 hari", () => {
    const baris: BarisPenjualan[] = [];
    for (let i = 0; i < 21; i++) {
      const tanggal = new Date(Date.UTC(2026, 10, 1 + i))
        .toISOString()
        .slice(0, 10);
      baris.push(barisUji("A", 10, 10000, 6000, tanggal));
    }
    const ringkasan = analisisPenjualan(baris)!;
    const perkiraan = perkiraan7Hari(baris, ringkasan);
    expect(perkiraan.cukupData).toBe(true);
    expect(perkiraan.rataRataPorsiPerHari).toBe(10);
    expect(perkiraan.perkiraanPorsi7Hari).toBe(70);
    expect(perkiraan.perkiraanOmzet7Hari).toBe(700000);
  });

  it("menandai data kurang dari 14 hari sebagai belum cukup", () => {
    const baris = [barisUji("A", 10, 10000, 6000, "2026-12-01")];
    const ringkasan = analisisPenjualan(baris)!;
    expect(perkiraan7Hari(baris, ringkasan).cukupData).toBe(false);
  });
});

describe("data contoh dummy", () => {
  it("deterministik, 90 hari, 12 menu, empat kelompok muncul", () => {
    const pertama = buatDataContoh();
    const kedua = buatDataContoh();
    expect(pertama).toEqual(kedua);

    const ringkasan = analisisPenjualan(pertama)!;
    expect(ringkasan.jumlahHariData).toBe(90);
    expect(ringkasan.menu).toHaveLength(12);
    const kelompok = new Set(ringkasan.menu.map((m) => m.kelompok));
    expect(kelompok).toEqual(
      new Set(["Bintang", "Andalan", "Teka-teki", "Beban"]),
    );
    // Pola yang dirancang: akhir pekan dan jam makan siang paling ramai.
    expect(["Sabtu", "Minggu"]).toContain(ringkasan.hariTeramai?.hari);
    expect(ringkasan.jamTeramai?.jam).toBe(12);
    const rekomendasi = buatRekomendasi(ringkasan);
    expect(rekomendasi.length).toBeGreaterThanOrEqual(4);
  });
});
