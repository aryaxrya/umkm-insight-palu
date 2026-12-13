import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { analisisPenjualan, normalisasiBaris } from "./analisis";
import { buatDataContoh } from "./dataContoh";
import { bacaFileExcel, buatRingkasanExcel, buatTemplateExcel } from "./excel";

async function bacaWorkbook(blob: Blob) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(await blob.arrayBuffer());
  return workbook;
}

describe("template Excel", () => {
  it("terformat rapi: sheet, header berwarna, lebar kolom, freeze, filter", async () => {
    const workbook = await bacaWorkbook(await buatTemplateExcel());
    expect(workbook.worksheets.map((s) => s.name)).toEqual([
      "Penjualan",
      "Cara Mengisi",
    ]);

    const sheet = workbook.getWorksheet("Penjualan")!;
    expect(sheet.getCell(1, 1).value).toContain("Template Penjualan");
    expect(sheet.getCell(4, 1).value).toBe("tanggal");
    expect(sheet.getCell(4, 3).value).toBe("menu");
    const isiHeader = sheet.getCell(4, 1).fill as ExcelJS.FillPattern;
    expect(isiHeader.fgColor?.argb).toBe("FF1E4D3B");
    expect(sheet.getColumn(3).width).toBe(26);
    expect(sheet.getColumn(1).width).toBe(15);
    expect(sheet.views[0]).toMatchObject({ state: "frozen", ySplit: 4 });
    expect(sheet.autoFilter).toBeTruthy();
    expect(sheet.pageSetup.orientation).toBe("landscape");
    expect(sheet.pageSetup.fitToPage).toBe(true);

    // Contoh terisi dan berformat tanggal/rupiah.
    expect(sheet.getCell(5, 3).value).toBe("Ayam Geprek");
    expect(sheet.getCell(5, 1).value).toBeInstanceOf(Date);
    expect(sheet.getCell(5, 1).numFmt).toBe("yyyy-mm-dd");
    expect(sheet.getCell(5, 6).numFmt).toBe('"Rp"#,##0');
  });

  it("template yang diisi bisa diunggah kembali dan terbaca valid", async () => {
    const blob = await buatTemplateExcel();
    const mentah = await bacaFileExcel(await blob.arrayBuffer());
    const hasil = normalisasiBaris(mentah);
    expect(hasil.kolomHilang).toEqual([]);
    expect(hasil.baris).toHaveLength(3);
    expect(hasil.barisBermasalah).toBe(0);
    expect(hasil.baris[0]).toMatchObject({
      tanggal: "2026-12-01",
      jam: "12:30",
      menu: "Ayam Geprek",
      jumlah: 2,
      hargaJual: 18000,
      hargaModal: 10500,
      transaksiId: "TRX-001",
    });
  });
});

describe("ringkasan menu Excel", () => {
  it("berisi semua menu, label kelompok berwarna, dan baris total benar", async () => {
    const ringkasan = analisisPenjualan(buatDataContoh())!;
    const workbook = await bacaWorkbook(await buatRingkasanExcel(ringkasan));
    const sheet = workbook.getWorksheet("Ringkasan Menu")!;

    expect(sheet.getCell(1, 1).value).toContain("Ringkasan Menu");
    expect(String(sheet.getCell(2, 1).value)).toContain("Periode");
    expect(sheet.getCell(4, 1).value).toBe("Menu");
    expect(sheet.getCell(4, 9).value).toBe("Kelompok");
    expect(sheet.views[0]).toMatchObject({
      state: "frozen",
      ySplit: 4,
      xSplit: 1,
    });

    // Baris menu pertama (Es Teh, Andalan) dengan format angka & persen.
    expect(sheet.getCell(5, 1).value).toBe("Es Teh");
    expect(sheet.getCell(5, 3).value).toBe(1865);
    expect(sheet.getCell(5, 4).numFmt).toBe("0.0%");
    expect(sheet.getCell(5, 5).numFmt).toBe('"Rp"#,##0');
    expect(sheet.getCell(5, 9).value).toBe("Andalan");
    const isiKelompok = sheet.getCell(5, 9).fill as ExcelJS.FillPattern;
    expect(isiKelompok.fgColor?.argb).toBe("FFE3A72F");

    // Baris total setelah 12 menu.
    const barisTotal = 4 + 12 + 1;
    expect(sheet.getCell(barisTotal, 1).value).toBe("TOTAL");
    expect(sheet.getCell(barisTotal, 3).value).toBe(11814);
    expect(sheet.getCell(barisTotal, 4).value).toBe(1);
    expect(sheet.getCell(barisTotal, 5).value).toBe(172145000);
    expect(sheet.getCell(barisTotal, 8).value).toBe(69460000);
  });
});
