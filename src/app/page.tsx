import Link from "next/link";
import AngkaNaik from "@/components/AngkaNaik";
import { analisisPenjualan, formatAngka, formatRupiah } from "@/lib/analisis";
import { buatDataContoh } from "@/lib/dataContoh";

const KELOMPOK = [
  {
    nama: "Bintang",
    warna: "bg-hijau text-krem",
    arti: "Laris dan marginnya bagus.",
    aksi: "Pertahankan kualitasnya, jadikan menu unggulan.",
  },
  {
    nama: "Andalan",
    warna: "bg-kunyit text-tinta",
    arti: "Laris, tetapi marginnya tipis.",
    aksi: "Evaluasi modal atau harga, atau buat paket bundling.",
  },
  {
    nama: "Teka-teki",
    warna: "bg-terracotta text-white",
    arti: "Marginnya bagus, tetapi jarang dibeli.",
    aksi: "Promosikan saat jam ramai, ubah posisi di daftar menu.",
  },
  {
    nama: "Beban",
    warna: "bg-tinta-lembut text-white",
    arti: "Jarang dibeli dan marginnya tipis.",
    aksi: "Evaluasi resep dan harga, atau pertimbangkan diganti.",
  },
];

export default function Beranda() {
  const ringkasan = analisisPenjualan(buatDataContoh());
  const menuTeratas = ringkasan?.menu.slice(0, 5) ?? [];

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 pb-12 sm:px-6 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="inline-block rounded-full border border-garis bg-kartu px-3 py-1 text-xs font-bold tracking-wide text-terracotta uppercase">
              Untuk warung &amp; kedai kuliner di Palu
            </p>
            <h1 className="font-display mt-4 text-4xl leading-tight font-bold text-hijau sm:text-5xl">
              <span className="mask-baris">
                <span className="mask-isi">Lihat menu mana yang</span>
              </span>
              <span className="mask-baris">
                <span className="mask-isi mask-isi-2">
                  <span className="stabilo">benar-benar</span> menghasilkan.
                </span>
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-tinta-lembut">
              Total uang masuk saja tidak cukup. UMKM Insight Palu membaca
              catatan penjualanmu, lalu menunjukkan menu yang laris, menu yang
              marginnya tipis, jam paling ramai, dan langkah berikutnya yang
              masuk akal.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/analisis"
                className="tombol rounded-full bg-terracotta px-6 py-3.5 text-center font-bold text-white shadow-md hover:bg-terracotta-gelap"
              >
                Coba data contoh
              </Link>
              <Link
                href="/analisis#unggah"
                className="tombol rounded-full border-2 border-hijau bg-kartu px-6 py-3.5 text-center font-bold text-hijau hover:bg-krem-gelap"
              >
                Analisis penjualan saya
              </Link>
            </div>
            <p className="mt-4 flex items-start gap-2 text-sm text-tinta-lembut">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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

          {/* Pratinjau hasil dari data contoh dummy */}
          <div className="kartu-lift rounded-3xl border border-garis bg-kartu p-5 shadow-lg sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-hijau">
                Pratinjau analisis
              </h2>
              <span className="rounded-full bg-kunyit/25 px-2.5 py-1 text-xs font-bold text-terracotta-gelap">
                Data contoh (dummy)
              </span>
            </div>
            <p className="mt-1 text-sm text-tinta-lembut">
              Warung fiktif di Palu, 90 hari penjualan, 12 menu.
            </p>
            <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-krem px-2 py-3">
                <dt className="text-xs font-semibold text-tinta-lembut">
                  Omzet
                </dt>
                <dd className="mt-1 text-base font-bold text-hijau sm:text-lg">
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
              <div className="rounded-2xl bg-krem px-2 py-3">
                <dt className="text-xs font-semibold text-tinta-lembut">
                  Porsi terjual
                </dt>
                <dd className="mt-1 text-base font-bold text-hijau sm:text-lg">
                  {ringkasan ? <AngkaNaik nilai={ringkasan.totalPorsi} /> : "-"}
                </dd>
              </div>
              <div className="rounded-2xl bg-krem px-2 py-3">
                <dt className="text-xs font-semibold text-tinta-lembut">
                  Jam teramai
                </dt>
                <dd className="mt-1 text-base font-bold text-hijau sm:text-lg">
                  {ringkasan?.jamTeramai
                    ? `${String(ringkasan.jamTeramai.jam).padStart(2, "0")}.00`
                    : "-"}
                </dd>
              </div>
            </dl>
            <ul className="mt-4 divide-y divide-garis">
              {menuTeratas.map((m) => (
                <li
                  key={m.menu}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">
                      {m.menu}
                    </span>
                    <span className="block text-xs text-tinta-lembut">
                      {formatAngka(m.jumlah)} porsi · margin{" "}
                      {m.marginPerPorsi !== null
                        ? formatRupiah(m.marginPerPorsi)
                        : "-"}{" "}
                      /porsi
                    </span>
                  </span>
                  {m.kelompok && (
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                        KELOMPOK.find((k) => k.nama === m.kelompok)?.warna ??
                        "bg-krem-gelap"
                      }`}
                    >
                      {m.kelompok}
                    </span>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/analisis"
              className="mt-4 block text-center font-bold text-terracotta underline decoration-2 underline-offset-4 hover:text-terracotta-gelap"
            >
              Buka analisis lengkapnya
            </Link>
          </div>
        </div>
      </section>

      {/* Empat kelompok menu */}
      <section className="border-y border-garis bg-krem-gelap/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="font-display text-3xl font-bold text-hijau">
            Empat kelompok menu
          </h2>
          <p className="mt-2 max-w-2xl text-tinta-lembut">
            Setiap menu dinilai dari dua hal: seberapa sering dibeli dan
            seberapa besar margin per porsinya, dibandingkan dengan patokan
            dari data penjualanmu sendiri.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {KELOMPOK.map((k) => (
              <article
                key={k.nama}
                className="kartu-lift rounded-3xl border border-garis bg-kartu p-5"
              >
                <span
                  className={`inline-block rounded-full px-3 py-1 text-sm font-bold ${k.warna}`}
                >
                  {k.nama}
                </span>
                <p className="mt-3 font-semibold">{k.arti}</p>
                <p className="mt-1 text-sm text-tinta-lembut">{k.aksi}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-hijau">
          Cara kerjanya
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            {
              judul: "1. Siapkan catatan penjualan",
              isi: "Unduh template Excel yang sudah terformat rapi, isi tanggal, menu, jumlah, harga jual, dan modal bahan per porsi, lalu unggah kembali file-nya. Belum punya data? Pakai data contoh dulu.",
            },
            {
              judul: "2. Unggah, data tetap di browser",
              isi: "File dibaca dan dihitung langsung di perangkatmu. Baris yang bermasalah dilaporkan jumlahnya, tidak dibuang diam-diam.",
            },
            {
              judul: "3. Baca hasil dan rekomendasinya",
              isi: "Lihat grafik penjualan, kelompok tiap menu, rekomendasi dengan angka pendukungnya, dan perkiraan kebutuhan 7 hari ke depan.",
            },
          ].map((langkah) => (
            <li
              key={langkah.judul}
              className="kartu-lift rounded-3xl border border-garis bg-kartu p-5"
            >
              <h3 className="font-display text-lg font-bold text-terracotta">
                {langkah.judul}
              </h3>
              <p className="mt-2 text-tinta-lembut">{langkah.isi}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 rounded-3xl bg-hijau px-6 py-8 text-center text-krem sm:px-10">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            Mulai dari data contoh, tanpa daftar apa pun.
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-krem/85">
            Lihat dulu bentuk hasilnya dengan warung fiktif selama 90 hari,
            baru ganti dengan catatan penjualanmu sendiri (CSV atau Excel).
          </p>
          <Link
            href="/analisis"
            className="tombol mt-6 inline-block rounded-full bg-kunyit px-7 py-3.5 font-bold text-tinta shadow-md"
          >
            Coba data contoh
          </Link>
        </div>
      </section>
    </div>
  );
}
