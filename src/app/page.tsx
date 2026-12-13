import Link from "next/link";
import AngkaNaik from "@/components/AngkaNaik";
import { analisisPenjualan, formatAngka, formatRupiah } from "@/lib/analisis";
import { buatDataContoh } from "@/lib/dataContoh";

// Satu palet kelompok menu untuk seluruh situs (chip, grafik, Excel, OG).
const KELOMPOK = [
  {
    nama: "Bintang",
    chip: "bg-hijau text-krem",
    batang: "bg-hijau",
    arti: "Laris dan marginnya bagus.",
    aksi: "Pertahankan kualitasnya, jadikan menu unggulan.",
    // Posisi di peta 2×2: kanan (laris) + atas (margin tinggi).
    posisi: "sm:col-start-2 sm:row-start-1",
    sel: "bg-hijau text-krem",
    teksLembut: "text-krem/80",
  },
  {
    nama: "Andalan",
    chip: "bg-kunyit text-tinta",
    batang: "bg-kunyit",
    arti: "Laris, tetapi marginnya tipis.",
    aksi: "Evaluasi modal atau harga, atau buat paket bundling.",
    posisi: "sm:col-start-2 sm:row-start-2",
    sel: "bg-kartu",
    teksLembut: "text-tinta-lembut",
  },
  {
    nama: "Teka-teki",
    chip: "bg-terracotta text-white",
    batang: "bg-terracotta",
    arti: "Marginnya bagus, tetapi jarang dibeli.",
    aksi: "Promosikan saat jam ramai, ubah posisi di daftar menu.",
    posisi: "sm:col-start-1 sm:row-start-1",
    sel: "bg-kartu",
    teksLembut: "text-tinta-lembut",
  },
  {
    nama: "Beban",
    chip: "bg-abu text-white",
    batang: "bg-abu",
    arti: "Jarang dibeli dan marginnya tipis.",
    aksi: "Evaluasi resep dan harga, atau pertimbangkan diganti.",
    posisi: "sm:col-start-1 sm:row-start-2",
    sel: "bg-kartu",
    teksLembut: "text-tinta-lembut",
  },
];

export default function Beranda() {
  const ringkasan = analisisPenjualan(buatDataContoh());
  const menuTeratas = ringkasan?.menu.slice(0, 5) ?? [];
  const porsiTerbanyak = Math.max(...menuTeratas.map((m) => m.jumlah), 1);

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-14 sm:px-6 lg:pt-20 lg:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="flex items-center gap-3 text-sm font-semibold text-terracotta-gelap">
              <span aria-hidden="true" className="h-[3px] w-8 rounded bg-kunyit" />
              Untuk warung, kedai kopi, dan rumah makan kecil di Palu
            </p>
            <h1 className="font-display mt-5 text-4xl leading-[1.12] font-semibold tracking-[-0.01em] text-hijau sm:text-5xl">
              Lihat menu mana yang{" "}
              <span className="stabilo">benar-benar</span> menghasilkan
            </h1>
            <p className="mt-5 max-w-xl text-lg text-tinta-lembut">
              Total uang masuk saja tidak cukup. UMKM Insight Palu membaca
              catatan penjualanmu, lalu menunjukkan menu yang laris, menu yang
              marginnya tipis, jam paling ramai, dan langkah berikutnya yang
              masuk akal.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/analisis"
                className="tombol rounded-lg bg-terracotta px-6 py-3.5 text-center font-semibold text-white hover:bg-terracotta-gelap"
              >
                Coba data contoh
              </Link>
              <Link
                href="/analisis#unggah"
                className="tombol rounded-lg border border-hijau/40 px-6 py-3.5 text-center font-semibold text-hijau hover:bg-krem-gelap"
              >
                Analisis penjualan saya
              </Link>
            </div>
            <p className="mt-5 flex items-start gap-2 text-sm text-tinta-lembut">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-hijau-terang"
              >
                <rect x="4" y="10" width="16" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              File CSV/Excel diproses langsung di browser kamu. Tidak diunggah,
              tidak disimpan di server, tanpa login.
            </p>
          </div>

          {/* Pratinjau hasil dari data contoh dummy, disusun seperti papan menu */}
          <div className="rounded-2xl border border-garis bg-kartu p-5 shadow-[0_8px_24px_rgba(43,33,24,0.06)] sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-hijau">
                Pratinjau analisis
              </h2>
              <span className="flex items-center gap-1.5 text-xs font-medium text-tinta-lembut">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-kunyit" />
                Data contoh (dummy)
              </span>
            </div>
            <p className="mt-1 text-sm text-tinta-lembut">
              Warung fiktif di Palu, 90 hari penjualan, 12 menu.
            </p>
            <dl className="mt-5 grid grid-cols-3 divide-x divide-garis border-y border-garis py-4">
              <div className="pr-3">
                <dt className="text-xs font-medium text-tinta-lembut">Omzet</dt>
                <dd className="font-display mt-1 text-xl font-semibold text-hijau tabular-nums">
                  {ringkasan ? (
                    <AngkaNaik
                      nilai={Math.round(ringkasan.totalOmzet / 1000000)}
                      awalan="Rp"
                      akhiran=" jt"
                    />
                  ) : (
                    "-"
                  )}
                </dd>
              </div>
              <div className="px-3">
                <dt className="text-xs font-medium text-tinta-lembut">
                  Porsi terjual
                </dt>
                <dd className="font-display mt-1 text-xl font-semibold text-hijau tabular-nums">
                  {ringkasan ? <AngkaNaik nilai={ringkasan.totalPorsi} /> : "-"}
                </dd>
              </div>
              <div className="pl-3">
                <dt className="text-xs font-medium text-tinta-lembut">
                  Jam teramai
                </dt>
                <dd className="font-display mt-1 text-xl font-semibold text-hijau tabular-nums">
                  {ringkasan?.jamTeramai
                    ? `${String(ringkasan.jamTeramai.jam).padStart(2, "0")}.00`
                    : "-"}
                </dd>
              </div>
            </dl>
            <ul className="mt-2">
              {menuTeratas.map((m) => {
                const kelompok = KELOMPOK.find((k) => k.nama === m.kelompok);
                return (
                  <li key={m.menu} className="border-b border-garis/60 py-3 last:border-b-0">
                    <div className="flex items-baseline gap-3">
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">
                          {m.menu}
                        </span>
                        <span className="block text-xs text-tinta-lembut tabular-nums">
                          {formatAngka(m.jumlah)} porsi · margin{" "}
                          {m.marginPerPorsi !== null
                            ? formatRupiah(m.marginPerPorsi)
                            : "-"}{" "}
                          /porsi
                        </span>
                      </span>
                      <span aria-hidden="true" className="garis-menu" />
                      {m.kelompok && (
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold ${kelompok?.chip ?? "bg-krem-gelap"}`}
                        >
                          {m.kelompok}
                        </span>
                      )}
                    </div>
                    {/* Bar porsi relatif terhadap menu terlaris. */}
                    <div
                      aria-hidden="true"
                      className="mt-2 h-1 rounded bg-krem-gelap"
                    >
                      <div
                        className={`h-1 rounded ${kelompok?.batang ?? "bg-hijau"}`}
                        style={{
                          width: `${Math.round((m.jumlah / porsiTerbanyak) * 100)}%`,
                        }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link
              href="/analisis"
              className="mt-4 inline-block font-semibold text-terracotta-gelap underline decoration-kunyit decoration-2 underline-offset-4 hover:text-terracotta"
            >
              Buka analisis lengkapnya
            </Link>
          </div>
        </div>
      </section>

      {/* Empat kelompok menu sebagai peta 2×2 */}
      <section className="border-y border-garis bg-krem-gelap/60">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <h2 className="font-display text-3xl font-semibold text-hijau">
            Empat kelompok menu
          </h2>
          <p className="mt-2 max-w-2xl text-tinta-lembut">
            Setiap menu dinilai dari dua hal: seberapa sering dibeli dan
            seberapa besar margin per porsinya, dibandingkan dengan patokan
            dari data penjualanmu sendiri.
          </p>

          <div className="mt-10 sm:pl-8">
            <div className="relative">
              <p
                aria-hidden="true"
                className="absolute top-1/2 -left-8 hidden -translate-y-1/2 rotate-180 text-xs font-medium whitespace-nowrap text-tinta-lembut [writing-mode:vertical-rl] sm:block"
              >
                Margin per porsi →
              </p>
              <div className="grid gap-px overflow-hidden rounded-2xl border border-garis bg-garis sm:grid-cols-2">
                {KELOMPOK.map((k) => (
                  <article key={k.nama} className={`p-5 sm:p-6 ${k.posisi} ${k.sel}`}>
                    <h3 className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${k.nama === "Bintang" ? "bg-kunyit" : k.batang}`}
                      />
                      <span className="font-display text-xl font-semibold">
                        {k.nama}
                      </span>
                    </h3>
                    <p className="mt-2 font-medium">{k.arti}</p>
                    <p className={`mt-1 text-sm ${k.teksLembut}`}>{k.aksi}</p>
                  </article>
                ))}
              </div>
              <p
                aria-hidden="true"
                className="mt-3 hidden text-right text-xs font-medium text-tinta-lembut sm:block"
              >
                Porsi terjual →
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <h2 className="font-display text-3xl font-semibold text-hijau">
          Cara kerjanya
        </h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
          {[
            {
              judul: "Siapkan catatan penjualan",
              isi: "Unduh template Excel yang sudah terformat rapi, isi tanggal, menu, jumlah, harga jual, dan modal bahan per porsi, lalu unggah kembali file-nya. Belum punya data? Pakai data contoh dulu.",
            },
            {
              judul: "Unggah, data tetap di browser",
              isi: "File dibaca dan dihitung langsung di perangkatmu. Baris yang bermasalah dilaporkan jumlahnya, tidak dibuang diam-diam.",
            },
            {
              judul: "Baca hasil dan rekomendasinya",
              isi: "Lihat grafik penjualan, kelompok tiap menu, rekomendasi dengan angka pendukungnya, dan perkiraan kebutuhan 7 hari ke depan.",
            },
          ].map((langkah, i) => (
            <li key={langkah.judul} className="border-t-2 border-garis pt-5">
              <p
                aria-hidden="true"
                className="font-display text-3xl font-semibold text-terracotta"
              >
                {i + 1}
              </p>
              <h3 className="mt-2 text-lg font-semibold">{langkah.judul}</h3>
              <p className="mt-1.5 text-tinta-lembut">{langkah.isi}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex flex-col gap-6 rounded-2xl bg-hijau px-6 py-8 text-krem sm:px-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">
              Mulai dari data contoh, tanpa daftar apa pun
            </h2>
            <p className="mt-2 max-w-xl text-krem/85">
              Lihat dulu bentuk hasilnya dengan warung fiktif selama 90 hari,
              baru ganti dengan catatan penjualanmu sendiri (CSV atau Excel).
            </p>
          </div>
          <Link
            href="/analisis"
            className="tombol shrink-0 rounded-lg bg-kunyit px-7 py-3.5 text-center font-semibold text-tinta hover:bg-[#d19a26]"
          >
            Coba data contoh
          </Link>
        </div>
      </section>
    </div>
  );
}
