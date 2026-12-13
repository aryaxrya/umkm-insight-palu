"use client";

import Papa from "papaparse";
import { useMemo, useRef, useState } from "react";
import GrafikAnalisis from "@/components/GrafikAnalisis";
import {
  analisisPenjualan,
  buatRekomendasi,
  formatAngka,
  formatRupiah,
  formatTanggal,
  normalisasiBaris,
  perkiraan7Hari,
  type BarisPenjualan,
  type HasilNormalisasi,
} from "@/lib/analisis";
import { buatDataContoh } from "@/lib/dataContoh";
import {
  bacaFileExcel,
  buatRingkasanExcel,
  buatTemplateExcel,
} from "@/lib/excel";

interface SumberData {
  jenis: "contoh" | "unggahan";
  nama: string;
  baris: BarisPenjualan[];
  normalisasi: HasilNormalisasi | null;
}

const WARNA_KELOMPOK: Record<string, string> = {
  Bintang: "bg-hijau text-krem",
  Andalan: "bg-kunyit text-tinta",
  "Teka-teki": "bg-terracotta text-white",
  Beban: "bg-abu text-white",
};

function sumberContoh(): SumberData {
  return {
    jenis: "contoh",
    nama: "Data contoh warung fiktif di Palu (dummy, 90 hari)",
    baris: buatDataContoh(),
    normalisasi: null,
  };
}

export default function HalamanAnalisis() {
  const [sumber, setSumber] = useState<SumberData>(() => sumberContoh());
  const [pesanGalat, setPesanGalat] = useState<string | null>(null);
  const [sedangMembaca, setSedangMembaca] = useState(false);
  const inputFile = useRef<HTMLInputElement>(null);

  const ringkasan = useMemo(
    () => analisisPenjualan(sumber.baris),
    [sumber.baris],
  );
  const rekomendasi = useMemo(
    () => (ringkasan ? buatRekomendasi(ringkasan) : []),
    [ringkasan],
  );
  const perkiraan = useMemo(
    () => (ringkasan ? perkiraan7Hari(sumber.baris, ringkasan) : null),
    [sumber.baris, ringkasan],
  );

  function prosesBarisMentah(
    mentah: Record<string, unknown>[],
    namaFile: string,
  ) {
    setSedangMembaca(false);
    const normalisasi = normalisasiBaris(mentah);
    const kolomIntiHilang = normalisasi.kolomHilang.filter(
      (k) => k !== "harga_modal",
    );
    if (kolomIntiHilang.length > 0) {
      setPesanGalat(
        `Kolom wajib belum ada di file: ${kolomIntiHilang.join(", ")}. Unduh template Excel di bawah lalu sesuaikan nama kolomnya.`,
      );
      return;
    }
    if (normalisasi.baris.length === 0) {
      setPesanGalat(
        "Tidak ada baris penjualan yang bisa dibaca dari file ini. Periksa kembali format tanggal, jumlah, dan harga jualnya.",
      );
      return;
    }
    setSumber({
      jenis: "unggahan",
      nama: namaFile,
      baris: normalisasi.baris,
      normalisasi,
    });
  }

  async function tanganiFile(file: File) {
    setSedangMembaca(true);
    setPesanGalat(null);
    if (/\.xlsx$/i.test(file.name)) {
      try {
        prosesBarisMentah(await bacaFileExcel(file), file.name);
      } catch {
        setSedangMembaca(false);
        setPesanGalat(
          "File Excel gagal dibaca. Pastikan file-nya .xlsx yang valid, misalnya template hasil unduhan dari halaman ini.",
        );
      }
      return;
    }
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: false,
      complete: (hasil) => prosesBarisMentah(hasil.data, file.name),
      error: (galat) => {
        setSedangMembaca(false);
        setPesanGalat(`File gagal dibaca: ${galat.message}`);
      },
    });
  }

  function unduhBlob(blob: Blob, namaFile: string) {
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = namaFile;
    tautan.click();
    URL.revokeObjectURL(url);
  }

  async function unduhTemplate() {
    unduhBlob(await buatTemplateExcel(), "template-penjualan-umkm-insight-palu.xlsx");
  }

  async function unduhRingkasan() {
    if (!ringkasan) return;
    unduhBlob(
      await buatRingkasanExcel(ringkasan),
      "ringkasan-menu-umkm-insight-palu.xlsx",
    );
  }

  const kartuRingkasan = ringkasan
    ? [
        {
          label: "Total omzet",
          nilai: formatRupiah(ringkasan.totalOmzet),
          catatan: `${formatTanggal(ringkasan.tanggalAwal)} – ${formatTanggal(ringkasan.tanggalAkhir)}`,
        },
        {
          label: "Porsi terjual",
          nilai: formatAngka(ringkasan.totalPorsi),
          catatan: `${ringkasan.menu.length} menu · ${ringkasan.jumlahHariData} hari data`,
        },
        {
          label: "Transaksi",
          nilai:
            ringkasan.totalTransaksi !== null
              ? formatAngka(ringkasan.totalTransaksi)
              : "—",
          catatan:
            ringkasan.rataRataTransaksi !== null
              ? `Rata-rata ${formatRupiah(ringkasan.rataRataTransaksi)} per transaksi`
              : "Tambahkan kolom transaksi_id untuk menghitungnya",
        },
        {
          label: "Laba kotor",
          nilai:
            ringkasan.labaKotor !== null
              ? formatRupiah(ringkasan.labaKotor)
              : "—",
          catatan: ringkasan.adaHargaModal
            ? "Harga jual dikurangi modal bahan; belum termasuk sewa, gaji, dan biaya operasional lain"
            : "Isi harga_modal untuk menghitungnya",
        },
        {
          label: "Hari teramai",
          nilai: ringkasan.hariTeramai?.hari ?? "—",
          catatan: ringkasan.hariTeramai
            ? `${formatAngka(ringkasan.hariTeramai.porsi)} porsi selama periode data`
            : "",
        },
        {
          label: "Jam teramai",
          nilai: ringkasan.jamTeramai
            ? `${String(ringkasan.jamTeramai.jam).padStart(2, "0")}.00`
            : "—",
          catatan: ringkasan.jamTeramai
            ? `${formatAngka(ringkasan.jamTeramai.porsi)} porsi pada jam tersebut`
            : "Tambahkan kolom jam untuk melihatnya",
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <h1 className="font-display text-3xl font-semibold text-hijau sm:text-4xl">
        Analisis penjualan
      </h1>
      <p className="mt-2 max-w-2xl text-tinta-lembut">
        Mulai dengan data contoh, atau unggah file CSV/Excel penjualanmu sendiri. Semua
        perhitungan terjadi di browser ini; file tidak dikirim ke mana pun.
      </p>

      {/* Pilihan sumber data */}
      <section
        id="unggah"
        className="no-print mt-6 scroll-mt-24 rounded-2xl border border-garis bg-kartu p-5 sm:p-6"
      >
        <h2 className="font-display text-xl font-semibold text-hijau">
          Sumber data
        </h2>
        <p className="mt-1 text-sm text-tinta-lembut" role="status">
          Sedang menampilkan:{" "}
          <strong className="font-semibold text-tinta">{sumber.nama}</strong>
          {sumber.jenis === "contoh" &&
            " — ini data dummy untuk demo, bukan data UMKM asli."}
        </p>

        {sumber.normalisasi && (
          <div className="mt-3 rounded-xl bg-krem px-4 py-3 text-sm">
            <p>
              Terbaca{" "}
              <strong>
                {formatAngka(sumber.normalisasi.baris.length)} baris valid
              </strong>{" "}
              dari {formatAngka(sumber.normalisasi.totalBarisData)} baris data.
              {sumber.normalisasi.barisBermasalah > 0 && (
                <>
                  {" "}
                  <strong className="text-terracotta-gelap">
                    {formatAngka(sumber.normalisasi.barisBermasalah)} baris
                    bermasalah
                  </strong>{" "}
                  tidak ikut dihitung:
                </>
              )}
            </p>
            {sumber.normalisasi.contohMasalah.length > 0 && (
              <ul className="mt-1 list-disc pl-5 text-tinta-lembut">
                {sumber.normalisasi.contohMasalah.map((masalah) => (
                  <li key={masalah}>{masalah}</li>
                ))}
              </ul>
            )}
            {!sumber.normalisasi.adaHargaModal && (
              <p className="mt-1 text-tinta-lembut">
                Harga modal belum terisi, jadi margin dan klasifikasi menu
                belum ditampilkan.
              </p>
            )}
          </div>
        )}

        {pesanGalat && (
          <p
            role="alert"
            className="mt-3 rounded-xl border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-gelap"
          >
            {pesanGalat}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={() => inputFile.current?.click()}
            disabled={sedangMembaca}
            className="tombol rounded-lg bg-terracotta px-6 py-3 font-semibold text-white hover:bg-terracotta-gelap disabled:opacity-60"
          >
            {sedangMembaca ? "Membaca file…" : "Unggah CSV / Excel penjualan"}
          </button>
          <input
            ref={inputFile}
            type="file"
            accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            className="sr-only"
            aria-label="Pilih file CSV atau Excel penjualan"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) tanganiFile(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => {
              setSumber(sumberContoh());
              setPesanGalat(null);
            }}
            className="tombol rounded-lg border border-hijau/40 px-6 py-3 font-semibold text-hijau hover:bg-krem-gelap"
          >
            Pakai data contoh
          </button>
          <button
            type="button"
            onClick={unduhTemplate}
            className="tombol rounded-lg border border-garis px-6 py-3 text-center font-semibold text-tinta hover:bg-krem-gelap"
          >
            Unduh template Excel
          </button>
        </div>
        <p className="mt-3 text-sm text-tinta-lembut">
          Kolom wajib: <code>tanggal</code>, <code>menu</code>,{" "}
          <code>jumlah</code>, <code>harga_jual</code>, <code>harga_modal</code>
          . Kolom pilihan: <code>jam</code>, <code>kategori</code>,{" "}
          <code>transaksi_id</code>. Template Excel di atas sudah terformat
          rapi dan bisa langsung diunggah kembali setelah diisi. Untuk CSV,
          pemisah koma atau titik koma sama-sama diterima; tanggal boleh{" "}
          <code>2026-12-01</code> atau <code>01/12/2026</code>; harga boleh
          ditulis <code>Rp18.000</code>.
        </p>
      </section>

      {ringkasan && (
        <>
          {/* Ringkasan utama */}
          <section aria-label="Ringkasan utama" className="mt-6">
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-garis bg-garis lg:grid-cols-3">
              {kartuRingkasan.map((kartu) => (
                <article
                  key={kartu.label}
                  className="kartu-cetak min-w-0 bg-kartu p-4 sm:p-5"
                >
                  <h3 className="text-[13px] font-medium text-tinta-lembut">
                    {kartu.label}
                  </h3>
                  <p className="angka-besar font-display mt-1 font-semibold text-hijau">
                    {kartu.nilai}
                  </p>
                  <p className="mt-1 text-xs text-tinta-lembut sm:text-sm">
                    {kartu.catatan}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Grafik */}
          <section aria-label="Grafik penjualan" className="mt-6">
            <GrafikAnalisis ringkasan={ringkasan} />
          </section>

          {/* Tabel menu */}
          <section
            aria-label="Klasifikasi menu"
            className="kartu-cetak mt-6 rounded-2xl border border-garis bg-kartu p-4 sm:p-5"
          >
            <h2 className="font-display text-xl font-semibold text-hijau">
              Klasifikasi menu
            </h2>
            <p className="mt-1 text-sm text-tinta-lembut">
              Patokan popularitas: {formatAngka(ringkasan.patokanPopularitas)}{" "}
              porsi.{" "}
              {ringkasan.patokanMargin !== null
                ? `Patokan margin: ${formatRupiah(ringkasan.patokanMargin)} per porsi.`
                : "Margin belum dihitung karena harga_modal kosong."}{" "}
              Cara hitungnya dijelaskan di halaman Metode.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm tabular-nums">
                <thead>
                  <tr className="border-b border-garis text-tinta-lembut">
                    <th scope="col" className="kolom-beku py-2 pr-3 font-medium">Menu</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Porsi</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Pangsa</th>
                    <th scope="col" className="py-2 pr-3 text-right font-medium">Omzet</th>
                    <th scope="col" className="py-2 pr-6 text-right font-medium">
                      Margin/porsi
                    </th>
                    <th scope="col" className="py-2 font-medium">Kelompok</th>
                  </tr>
                </thead>
                <tbody>
                  {ringkasan.menu.map((m) => (
                    <tr key={m.menu} className="border-b border-garis/60 hover:bg-krem/70">
                      <th scope="row" className="kolom-beku py-2.5 pr-3 font-semibold">
                        {m.menu}
                        {m.kategori && (
                          <span className="block text-xs font-normal text-tinta-lembut">
                            {m.kategori}
                          </span>
                        )}
                      </th>
                      <td className="py-2.5 pr-3 text-right">{formatAngka(m.jumlah)}</td>
                      <td className="py-2.5 pr-3 text-right">
                        {(m.pangsaJumlah * 100).toLocaleString("id-ID", {
                          maximumFractionDigits: 1,
                        })}
                        %
                      </td>
                      <td className="py-2.5 pr-3 text-right">{formatRupiah(m.omzet)}</td>
                      <td className="py-2.5 pr-6 text-right">
                        {m.marginPerPorsi !== null
                          ? formatRupiah(m.marginPerPorsi)
                          : "—"}
                      </td>
                      <td className="py-2.5">
                        {m.kelompok ? (
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${WARNA_KELOMPOK[m.kelompok]}`}
                          >
                            {m.kelompok}
                          </span>
                        ) : (
                          <span className="text-tinta-lembut">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Rekomendasi + perkiraan */}
          <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
            <section
              aria-label="Rekomendasi"
              className="kartu-cetak min-w-0 rounded-2xl border border-garis bg-kartu p-4 sm:p-5"
            >
              <h2 className="font-display text-xl font-semibold text-hijau">
                Rekomendasi
              </h2>
              <p className="mt-1 text-sm text-tinta-lembut">
                Berdasarkan aturan sederhana dari angka penjualan di atas,
                bukan jaminan penjualan naik.
              </p>
              <ol className="mt-2 divide-y divide-garis/70">
                {rekomendasi.map((r, i) => (
                  <li key={r.judul} className="flex gap-4 py-4">
                    <span
                      aria-hidden="true"
                      className="font-display text-xl leading-6 font-semibold text-terracotta"
                    >
                      {i + 1}
                    </span>
                    <span>
                      <h3 className="font-semibold">{r.judul}</h3>
                      <p className="mt-0.5 text-sm text-tinta-lembut">{r.isi}</p>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section
              aria-label="Perkiraan 7 hari"
              className="kartu-cetak min-w-0 rounded-2xl border border-garis bg-kartu p-4 sm:p-5"
            >
              <h2 className="font-display text-xl font-semibold text-hijau">
                Perkiraan 7 hari ke depan
              </h2>
              {perkiraan?.cukupData ? (
                <>
                  <p className="mt-1 text-sm text-tinta-lembut">
                    Dari rata-rata penjualan 7 hari terakhir (
                    {formatAngka(perkiraan.rataRataPorsiPerHari)} porsi per
                    hari). Ini perkiraan sederhana, bukan prediksi pasti:
                    cuaca, acara, hari libur, dan promosi bisa mengubahnya.
                  </p>
                  <dl className="mt-4 grid grid-cols-2 divide-x divide-garis border-y border-garis py-4 text-center">
                    <div className="min-w-0 px-3">
                      <dt className="text-xs font-medium text-tinta-lembut">
                        Perkiraan porsi
                      </dt>
                      <dd className="angka-besar font-display mt-1 font-semibold text-hijau">
                        {formatAngka(perkiraan.perkiraanPorsi7Hari)}
                      </dd>
                    </div>
                    <div className="min-w-0 px-3">
                      <dt className="text-xs font-medium text-tinta-lembut">
                        Perkiraan omzet
                      </dt>
                      <dd className="angka-besar font-display mt-1 font-semibold text-hijau">
                        {formatRupiah(perkiraan.perkiraanOmzet7Hari)}
                      </dd>
                    </div>
                  </dl>
                  <h3 className="mt-5 font-semibold">Menu yang perlu disiapkan</h3>
                  <ul className="mt-2 divide-y divide-garis">
                    {perkiraan.menuUtama.map((m) => (
                      <li
                        key={m.menu}
                        className="flex items-baseline gap-3 py-2 text-sm tabular-nums"
                      >
                        <span className="font-semibold">{m.menu}</span>
                        <span aria-hidden="true" className="garis-menu" />
                        <span className="shrink-0">
                          ±{formatAngka(m.perkiraanPorsi7Hari)} porsi / 7 hari
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="mt-2 text-sm text-tinta-lembut">
                  Data saat ini baru {perkiraan?.jumlahHariData ?? 0} hari.
                  Perkiraan ditampilkan setelah data minimal 14 hari, supaya
                  rata-ratanya tidak menyesatkan.
                </p>
              )}
            </section>
          </div>

          {/* Unduh & cetak */}
          <section className="no-print mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={unduhRingkasan}
              className="tombol rounded-lg bg-hijau px-6 py-3 font-semibold text-krem hover:bg-hijau-terang"
            >
              Unduh ringkasan menu (Excel)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="tombol rounded-lg border border-hijau/40 px-6 py-3 font-semibold text-hijau hover:bg-krem-gelap"
            >
              Cetak laporan
            </button>
          </section>
        </>
      )}
    </div>
  );
}
