// Membuat dan membaca file Excel (.xlsx) terformat untuk UMKM Insight Palu.
//
// Unduhan CSV terlihat berantakan saat dibuka di Excel (kolom sempit, teks
// terpotong, tanggal menjadi #######) karena CSV tidak bisa membawa format.
// Modul ini memakai ExcelJS (MIT) yang dimuat dinamis (dynamic import)
// supaya bundle awal halaman tetap ringan: library hanya diunduh saat
// pengguna benar-benar mengunduh atau mengunggah file Excel.

import {
  formatTanggal,
  type KelompokMenu,
  type RingkasanAnalisis,
} from "./analisis";

const WARNA = {
  hijau: "FF1E4D3B",
  hijauTerang: "FF2E7D5B",
  krem: "FFFFF8EE",
  kremGelap: "FFF7ECD9",
  kartu: "FFFFFDF8",
  tinta: "FF2B2118",
  tintaLembut: "FF6F5D4C",
  garis: "FFEADBC8",
  putih: "FFFFFFFF",
};

const WARNA_KELOMPOK: Record<KelompokMenu, { isi: string; teks: string }> = {
  Bintang: { isi: "FF1E4D3B", teks: "FFFFF8EE" },
  Andalan: { isi: "FFE3A72F", teks: "FF2B2118" },
  "Teka-teki": { isi: "FFC4502B", teks: "FFFFFFFF" },
  Beban: { isi: "FF776855", teks: "FFFFFFFF" },
};

const FORMAT_RUPIAH = '"Rp"#,##0';
const FORMAT_ANGKA = "#,##0";
const FORMAT_PERSEN = "0.0%";

type ExcelJSModule = typeof import("exceljs");
type Workbook = InstanceType<ExcelJSModule["Workbook"]>;
type Worksheet = ReturnType<Workbook["addWorksheet"]>;

async function muatExcelJS(): Promise<ExcelJSModule> {
  const modul = await import("exceljs");
  return modul.default ?? modul;
}

function buatWorkbook(ExcelJS: ExcelJSModule): Workbook {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "UMKM Insight Palu";
  workbook.lastModifiedBy = "UMKM Insight Palu";
  workbook.created = new Date();
  workbook.modified = new Date();
  return workbook;
}

interface KolomSheet {
  judul: string;
  lebar: number;
}

/**
 * Menyiapkan sheet laporan: baris judul, baris keterangan, lalu header tabel
 * di baris 4. Mengembalikan nomor baris header.
 */
function siapkanSheet(
  sheet: Worksheet,
  judul: string,
  keterangan: string,
  kolom: KolomSheet[],
  bekukanKolomPertama = false,
): number {
  const barisHeader = 4;
  sheet.columns = kolom.map((k) => ({ width: k.lebar }));

  sheet.mergeCells(1, 1, 1, kolom.length);
  const selJudul = sheet.getCell(1, 1);
  selJudul.value = judul;
  selJudul.font = { name: "Georgia", size: 16, bold: true, color: { argb: WARNA.hijau } };
  selJudul.alignment = { vertical: "middle" };
  sheet.getRow(1).height = 26;

  sheet.mergeCells(2, 1, 2, kolom.length);
  const selKeterangan = sheet.getCell(2, 1);
  selKeterangan.value = keterangan;
  selKeterangan.font = { size: 10, italic: true, color: { argb: WARNA.tintaLembut } };
  selKeterangan.alignment = { vertical: "middle", wrapText: true };
  sheet.getRow(2).height = 30;

  sheet.getRow(3).height = 6;

  kolom.forEach((k, i) => {
    const sel = sheet.getCell(barisHeader, i + 1);
    sel.value = k.judul;
    sel.font = { size: 11, bold: true, color: { argb: WARNA.putih } };
    sel.fill = { type: "pattern", pattern: "solid", fgColor: { argb: WARNA.hijau } };
    sel.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    sel.border = borderHalus();
  });
  sheet.getRow(barisHeader).height = 32;

  sheet.views = [
    {
      state: "frozen",
      ySplit: barisHeader,
      ...(bekukanKolomPertama ? { xSplit: 1 } : {}),
    },
  ];
  sheet.autoFilter = {
    from: { row: barisHeader, column: 1 },
    to: { row: barisHeader, column: kolom.length },
  };
  sheet.pageSetup = {
    orientation: "landscape",
    paperSize: 9, // A4
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    printTitlesRow: `1:${barisHeader}`,
    margins: {
      left: 0.4,
      right: 0.4,
      top: 0.5,
      bottom: 0.5,
      header: 0.3,
      footer: 0.3,
    },
  };
  return barisHeader;
}

function borderHalus() {
  const sisi = { style: "thin" as const, color: { argb: WARNA.garis } };
  return { top: sisi, left: sisi, bottom: sisi, right: sisi };
}

/** Gaya baris data: selang-seling krem/kartu, border halus, tinggi nyaman. */
function gayaBarisData(sheet: Worksheet, nomorBaris: number, jumlahKolom: number) {
  const genap = nomorBaris % 2 === 0;
  sheet.getRow(nomorBaris).height = 20;
  for (let c = 1; c <= jumlahKolom; c++) {
    const sel = sheet.getCell(nomorBaris, c);
    sel.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: genap ? WARNA.kremGelap : WARNA.kartu },
    };
    sel.border = borderHalus();
    sel.font = { size: 11, color: { argb: WARNA.tinta } };
    sel.alignment = { vertical: "middle", wrapText: true };
  }
}

async function workbookKeBlob(workbook: Workbook): Promise<Blob> {
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

const KOLOM_TEMPLATE: KolomSheet[] = [
  { judul: "tanggal", lebar: 15 },
  { judul: "jam", lebar: 10 },
  { judul: "menu", lebar: 26 },
  { judul: "kategori", lebar: 16 },
  { judul: "jumlah", lebar: 12 },
  { judul: "harga_jual", lebar: 17 },
  { judul: "harga_modal", lebar: 17 },
  { judul: "transaksi_id", lebar: 17 },
];

/** Template penjualan .xlsx terformat, siap diisi lalu diunggah kembali. */
export async function buatTemplateExcel(): Promise<Blob> {
  const ExcelJS = await muatExcelJS();
  const workbook = buatWorkbook(ExcelJS);
  const sheet = workbook.addWorksheet("Penjualan", {
    properties: { tabColor: { argb: WARNA.hijauTerang } },
  });
  const barisHeader = siapkanSheet(
    sheet,
    "Template Penjualan — UMKM Insight Palu",
    "Isi catatan penjualanmu mulai baris di bawah header. Tiga baris pertama adalah contoh — ganti atau hapus. Setelah selesai, unggah file ini (.xlsx) di halaman Analisis, atau simpan sebagai CSV lalu unggah. Petunjuk lengkap ada di sheet Cara Mengisi.",
    KOLOM_TEMPLATE,
  );

  const contoh: (string | number | Date)[][] = [
    [new Date(2026, 11, 1), new Date(2026, 11, 1, 12, 30), "Ayam Geprek", "Makanan", 2, 18000, 10500, "TRX-001"],
    [new Date(2026, 11, 1), new Date(2026, 11, 1, 12, 30), "Es Teh", "Minuman", 2, 5000, 1800, "TRX-001"],
    [new Date(2026, 11, 1), new Date(2026, 11, 1, 19, 15), "Nasi Kuning", "Makanan", 1, 15000, 8500, "TRX-002"],
  ];
  contoh.forEach((baris, i) => {
    const nomor = barisHeader + 1 + i;
    baris.forEach((nilai, c) => {
      sheet.getCell(nomor, c + 1).value = nilai;
    });
    gayaBarisData(sheet, nomor, KOLOM_TEMPLATE.length);
    terapkanFormatTemplate(sheet, nomor);
  });

  // Baris kosong siap isi dengan format yang sama, supaya pengguna tinggal
  // mengetik tanpa mengatur format tanggal/rupiah sendiri.
  for (let nomor = barisHeader + 1 + contoh.length; nomor <= barisHeader + 60; nomor++) {
    gayaBarisData(sheet, nomor, KOLOM_TEMPLATE.length);
    terapkanFormatTemplate(sheet, nomor);
  }

  // Validasi ringan: jumlah minimal 1, harga tidak negatif, kategori pilihan.
  for (let nomor = barisHeader + 1; nomor <= barisHeader + 200; nomor++) {
    sheet.getCell(nomor, 5).dataValidation = {
      type: "whole",
      operator: "greaterThanOrEqual",
      formulae: [1],
      showErrorMessage: true,
      errorTitle: "Jumlah tidak valid",
      error: "Jumlah porsi minimal 1.",
    };
    for (const kolomHarga of [6, 7]) {
      sheet.getCell(nomor, kolomHarga).dataValidation = {
        type: "decimal",
        operator: "greaterThanOrEqual",
        formulae: [0],
        showErrorMessage: true,
        errorTitle: "Harga tidak valid",
        error: "Harga tidak boleh negatif.",
      };
    }
    sheet.getCell(nomor, 4).dataValidation = {
      type: "list",
      formulae: ['"Makanan,Minuman,Camilan,Lainnya"'],
      allowBlank: true,
    };
  }

  buatSheetCaraMengisi(workbook);
  return workbookKeBlob(workbook);
}

function terapkanFormatTemplate(sheet: Worksheet, nomorBaris: number) {
  sheet.getCell(nomorBaris, 1).numFmt = "yyyy-mm-dd";
  sheet.getCell(nomorBaris, 1).alignment = { vertical: "middle", horizontal: "center" };
  sheet.getCell(nomorBaris, 2).numFmt = "hh:mm";
  sheet.getCell(nomorBaris, 2).alignment = { vertical: "middle", horizontal: "center" };
  sheet.getCell(nomorBaris, 5).numFmt = FORMAT_ANGKA;
  sheet.getCell(nomorBaris, 5).alignment = { vertical: "middle", horizontal: "right" };
  for (const kolomHarga of [6, 7]) {
    sheet.getCell(nomorBaris, kolomHarga).numFmt = FORMAT_RUPIAH;
    sheet.getCell(nomorBaris, kolomHarga).alignment = {
      vertical: "middle",
      horizontal: "right",
    };
  }
}

function buatSheetCaraMengisi(workbook: Workbook) {
  const sheet = workbook.addWorksheet("Cara Mengisi", {
    properties: { tabColor: { argb: "FFE3A72F" } },
  });
  const kolom: KolomSheet[] = [
    { judul: "Kolom", lebar: 18 },
    { judul: "Wajib?", lebar: 12 },
    { judul: "Arti", lebar: 52 },
    { judul: "Contoh", lebar: 22 },
  ];
  const barisHeader = siapkanSheet(
    sheet,
    "Cara Mengisi Template Penjualan",
    "Satu baris = satu menu dalam satu transaksi. Jika satu nota berisi dua menu, buat dua baris dengan transaksi_id yang sama.",
    kolom,
  );

  const petunjuk: string[][] = [
    ["tanggal", "Wajib", "Tanggal penjualan. Format tanggal Excel biasa; tampil sebagai tahun-bulan-tanggal.", "2026-12-01"],
    ["jam", "Pilihan", "Jam transaksi format 24 jam. Dipakai untuk melihat jam teramai.", "12:30"],
    ["menu", "Wajib", "Nama menu, tulis konsisten (\"Ayam Geprek\" dan \"ayam geprek\" dianggap menu yang sama hanya jika ejaannya sama).", "Ayam Geprek"],
    ["kategori", "Pilihan", "Kelompok menu: Makanan, Minuman, Camilan, atau Lainnya.", "Makanan"],
    ["jumlah", "Wajib", "Jumlah porsi menu ini yang terjual pada baris tersebut.", "2"],
    ["harga_jual", "Wajib", "Harga jual per porsi dalam rupiah, tanpa titik ribuan.", "18000"],
    ["harga_modal", "Wajib*", "Modal bahan per porsi dalam rupiah. *Boleh dikosongkan, tetapi margin dan klasifikasi menu tidak akan ditampilkan.", "10500"],
    ["transaksi_id", "Pilihan", "Kode nota/transaksi. Dipakai untuk menghitung jumlah transaksi dan rata-rata belanja.", "TRX-001"],
  ];
  petunjuk.forEach((baris, i) => {
    const nomor = barisHeader + 1 + i;
    baris.forEach((nilai, c) => {
      sheet.getCell(nomor, c + 1).value = nilai;
    });
    gayaBarisData(sheet, nomor, kolom.length);
    sheet.getRow(nomor).height = 36;
    sheet.getCell(nomor, 1).font = {
      size: 11,
      bold: true,
      color: { argb: WARNA.hijau },
    };
    sheet.getCell(nomor, 2).alignment = { vertical: "middle", horizontal: "center" };
  });

  const catatan = [
    "Setelah selesai mengisi sheet Penjualan, unggah file .xlsx ini di halaman Analisis UMKM Insight Palu. File juga boleh disimpan sebagai CSV lalu diunggah.",
    "File diproses langsung di browser kamu dan tidak dikirim ke server.",
    "Baris contoh di sheet Penjualan silakan diganti atau dihapus sebelum diunggah.",
  ];
  let nomor = barisHeader + 1 + petunjuk.length + 1;
  for (const teks of catatan) {
    sheet.mergeCells(nomor, 1, nomor, kolom.length);
    const sel = sheet.getCell(nomor, 1);
    sel.value = `• ${teks}`;
    sel.font = { size: 11, color: { argb: WARNA.tintaLembut } };
    sel.alignment = { vertical: "middle", wrapText: true };
    sheet.getRow(nomor).height = 30;
    nomor += 1;
  }
}

const KOLOM_RINGKASAN: KolomSheet[] = [
  { judul: "Menu", lebar: 28 },
  { judul: "Kategori", lebar: 15 },
  { judul: "Jumlah Porsi", lebar: 15 },
  { judul: "Pangsa Penjualan", lebar: 18 },
  { judul: "Omzet", lebar: 19 },
  { judul: "Harga Jual Rata-rata", lebar: 21 },
  { judul: "Margin per Porsi", lebar: 18 },
  { judul: "Laba Kotor", lebar: 19 },
  { judul: "Kelompok", lebar: 15 },
];

/** Ringkasan menu .xlsx terformat profesional, lengkap dengan baris total. */
export async function buatRingkasanExcel(
  ringkasan: RingkasanAnalisis,
): Promise<Blob> {
  const ExcelJS = await muatExcelJS();
  const workbook = buatWorkbook(ExcelJS);
  const sheet = workbook.addWorksheet("Ringkasan Menu", {
    properties: { tabColor: { argb: WARNA.hijauTerang } },
  });
  const hariIni = formatTanggal(
    new Date().toISOString().slice(0, 10),
  );
  const barisHeader = siapkanSheet(
    sheet,
    "Ringkasan Menu — UMKM Insight Palu",
    `Periode ${formatTanggal(ringkasan.tanggalAwal)} – ${formatTanggal(ringkasan.tanggalAkhir)} • ${ringkasan.menu.length} menu • dibuat ${hariIni}. Laba kotor hanya mengurangi modal bahan, belum termasuk biaya operasional lain.`,
    KOLOM_RINGKASAN,
    true,
  );

  ringkasan.menu.forEach((m, i) => {
    const nomor = barisHeader + 1 + i;
    const nilai: (string | number | null)[] = [
      m.menu,
      m.kategori ?? "",
      m.jumlah,
      m.pangsaJumlah,
      Math.round(m.omzet),
      Math.round(m.hargaJualRataRata),
      m.marginPerPorsi === null ? null : Math.round(m.marginPerPorsi),
      m.labaKotor === null ? null : Math.round(m.labaKotor),
      m.kelompok ?? "",
    ];
    nilai.forEach((v, c) => {
      if (v !== null) sheet.getCell(nomor, c + 1).value = v;
    });
    gayaBarisData(sheet, nomor, KOLOM_RINGKASAN.length);
    sheet.getCell(nomor, 1).font = {
      size: 11,
      bold: true,
      color: { argb: WARNA.tinta },
    };
    terapkanFormatRingkasan(sheet, nomor);
    if (m.kelompok) {
      const warna = WARNA_KELOMPOK[m.kelompok];
      const selKelompok = sheet.getCell(nomor, 9);
      selKelompok.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: warna.isi },
      };
      selKelompok.font = { size: 11, bold: true, color: { argb: warna.teks } };
      selKelompok.alignment = { vertical: "middle", horizontal: "center" };
    }
  });

  const nomorTotal = barisHeader + 1 + ringkasan.menu.length;
  sheet.getCell(nomorTotal, 1).value = "TOTAL";
  sheet.getCell(nomorTotal, 3).value = ringkasan.totalPorsi;
  sheet.getCell(nomorTotal, 4).value = 1;
  sheet.getCell(nomorTotal, 5).value = Math.round(ringkasan.totalOmzet);
  if (ringkasan.labaKotor !== null) {
    sheet.getCell(nomorTotal, 8).value = Math.round(ringkasan.labaKotor);
  }
  sheet.getRow(nomorTotal).height = 24;
  for (let c = 1; c <= KOLOM_RINGKASAN.length; c++) {
    const sel = sheet.getCell(nomorTotal, c);
    sel.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: WARNA.kremGelap },
    };
    sel.font = { size: 11, bold: true, color: { argb: WARNA.hijau } };
    sel.border = {
      top: { style: "medium", color: { argb: WARNA.hijau } },
      left: { style: "thin", color: { argb: WARNA.garis } },
      right: { style: "thin", color: { argb: WARNA.garis } },
      bottom: { style: "double", color: { argb: WARNA.hijau } },
    };
    sel.alignment = { vertical: "middle", wrapText: true };
  }
  terapkanFormatRingkasan(sheet, nomorTotal);

  return workbookKeBlob(workbook);
}

function terapkanFormatRingkasan(sheet: Worksheet, nomorBaris: number) {
  const kanan = { vertical: "middle" as const, horizontal: "right" as const };
  sheet.getCell(nomorBaris, 3).numFmt = FORMAT_ANGKA;
  sheet.getCell(nomorBaris, 3).alignment = kanan;
  sheet.getCell(nomorBaris, 4).numFmt = FORMAT_PERSEN;
  sheet.getCell(nomorBaris, 4).alignment = kanan;
  for (const kolomRupiah of [5, 6, 7, 8]) {
    sheet.getCell(nomorBaris, kolomRupiah).numFmt = FORMAT_RUPIAH;
    sheet.getCell(nomorBaris, kolomRupiah).alignment = kanan;
  }
  sheet.getCell(nomorBaris, 9).alignment = {
    vertical: "middle",
    horizontal: "center",
  };
}

function normalisasiHeader(nilai: unknown): string {
  return String(nilai ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

function nilaiSelKeMentah(header: string, nilai: unknown): unknown {
  if (nilai === null || nilai === undefined) return "";
  if (nilai instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, "0");
    if (header === "jam") {
      return `${pad(nilai.getHours())}:${pad(nilai.getMinutes())}`;
    }
    return `${nilai.getFullYear()}-${pad(nilai.getMonth() + 1)}-${pad(nilai.getDate())}`;
  }
  if (typeof nilai === "object") {
    const objek = nilai as Record<string, unknown>;
    if ("result" in objek) return nilaiSelKeMentah(header, objek.result);
    if ("text" in objek) return String(objek.text ?? "");
    if (Array.isArray(objek.richText)) {
      return objek.richText
        .map((bagian) =>
          typeof bagian === "object" && bagian !== null && "text" in bagian
            ? String((bagian as Record<string, unknown>).text ?? "")
            : "",
        )
        .join("");
    }
    return "";
  }
  return nilai;
}

/**
 * Membaca file .xlsx penjualan (termasuk template hasil unduhan situs ini)
 * menjadi baris mentah yang siap dinormalisasi normalisasiBaris().
 * Baris judul di atas header dilewati; nomor baris pada pesan masalah
 * tetap sesuai nomor baris asli di Excel.
 */
export async function bacaFileExcel(
  file: File | ArrayBuffer,
): Promise<Record<string, unknown>[]> {
  const ExcelJS = await muatExcelJS();
  const workbook = new ExcelJS.Workbook();
  const buffer = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
  await workbook.xlsx.load(buffer);

  const sheet =
    workbook.getWorksheet("Penjualan") ?? workbook.worksheets[0];
  if (!sheet) return [];

  let barisHeader = 0;
  let headerPerKolom = new Map<number, string>();
  for (let r = 1; r <= Math.min(10, sheet.rowCount); r++) {
    const peta = new Map<number, string>();
    sheet.getRow(r).eachCell({ includeEmpty: false }, (sel, kolom) => {
      const header = normalisasiHeader(nilaiSelKeMentah("", sel.value));
      if (header) peta.set(kolom, header);
    });
    const headers = [...peta.values()];
    if (headers.includes("tanggal") && headers.includes("menu")) {
      barisHeader = r;
      headerPerKolom = peta;
      break;
    }
  }
  if (barisHeader === 0) return [];

  const hasil: Record<string, unknown>[] = [];
  // Baris kosong penyeimbang agar nomor baris pesan masalah = baris Excel asli.
  for (let i = 0; i < barisHeader - 1; i++) hasil.push({});

  for (let r = barisHeader + 1; r <= sheet.rowCount; r++) {
    const baris: Record<string, unknown> = {};
    let adaIsi = false;
    for (const [kolom, header] of headerPerKolom) {
      const nilai = nilaiSelKeMentah(header, sheet.getCell(r, kolom).value);
      baris[header] = nilai;
      if (String(nilai).trim() !== "") adaIsi = true;
    }
    if (adaIsi) hasil.push(baris);
  }
  return hasil;
}
