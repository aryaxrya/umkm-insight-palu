"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import {
  formatAngka,
  formatRupiah,
  formatTanggal,
  type RingkasanAnalisis,
} from "@/lib/analisis";

const WARNA = {
  terracotta: "#c4502b",
  hijau: "#1e4d3b",
  hijauTerang: "#2e7d5b",
  kunyit: "#e3a72f",
  abu: "#8a7a68",
};

const WARNA_KELOMPOK: Record<string, string> = {
  Bintang: WARNA.hijauTerang,
  Andalan: WARNA.kunyit,
  "Teka-teki": WARNA.terracotta,
  Beban: WARNA.abu,
};

function KartuGrafik({
  judul,
  keterangan,
  children,
}: {
  judul: string;
  keterangan: string;
  children: React.ReactNode;
}) {
  return (
    <section className="kartu-cetak rounded-3xl border border-garis bg-kartu p-4 shadow-sm sm:p-5">
      <h3 className="font-display text-lg font-bold text-hijau">{judul}</h3>
      <p className="mt-0.5 text-sm text-tinta-lembut">{keterangan}</p>
      <div className="mt-3 h-64 w-full">{children}</div>
    </section>
  );
}

const gayaTooltip = {
  backgroundColor: "#fffdf8",
  border: "1px solid #eadbc8",
  borderRadius: 12,
  color: "#2b2118",
  fontSize: 13,
};

export default function GrafikAnalisis({
  ringkasan,
}: {
  ringkasan: RingkasanAnalisis;
}) {
  const tren = ringkasan.omzetPerHari.map((h) => ({
    ...h,
    label: formatTanggal(h.tanggal),
  }));
  const menuTerlaris = ringkasan.menu.slice(0, 8).map((m) => ({
    menu: m.menu,
    porsi: m.jumlah,
    kelompok: m.kelompok ?? "",
  }));
  const sebaran = ringkasan.menu
    .filter((m) => m.marginPerPorsi !== null)
    .map((m) => ({
      menu: m.menu,
      jumlah: m.jumlah,
      margin: Math.round(m.marginPerPorsi ?? 0),
      kelompok: m.kelompok ?? "",
    }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <KartuGrafik
        judul="Tren omzet harian"
        keterangan={`Omzet per hari dari ${formatTanggal(ringkasan.tanggalAwal)} sampai ${formatTanggal(ringkasan.tanggalAkhir)}.`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={tren} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
            <CartesianGrid stroke="#eadbc8" strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#6f5d4c" }}
              minTickGap={40}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#6f5d4c" }}
              tickFormatter={(v: number) => `${Math.round(v / 1000)}rb`}
              width={48}
            />
            <Tooltip
              contentStyle={gayaTooltip}
              formatter={(nilai) => [formatRupiah(Number(nilai)), "Omzet"]}
            />
            <Line
              type="monotone"
              dataKey="omzet"
              stroke={WARNA.terracotta}
              strokeWidth={2.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </KartuGrafik>

      <KartuGrafik
        judul="Menu terlaris"
        keterangan="Delapan menu dengan porsi terjual terbanyak. Warna menunjukkan kelompok menu."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={menuTerlaris}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 0, left: 8 }}
          >
            <CartesianGrid stroke="#eadbc8" strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "#6f5d4c" }} />
            <YAxis
              type="category"
              dataKey="menu"
              tick={{ fontSize: 11, fill: "#2b2118" }}
              width={110}
            />
            <Tooltip
              contentStyle={gayaTooltip}
              formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
            />
            <Bar dataKey="porsi" radius={[0, 6, 6, 0]}>
              {menuTerlaris.map((m) => (
                <Cell
                  key={m.menu}
                  fill={WARNA_KELOMPOK[m.kelompok] ?? WARNA.hijau}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </KartuGrafik>

      <KartuGrafik
        judul="Penjualan per hari"
        keterangan="Total porsi menurut hari dalam seminggu selama periode data."
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={ringkasan.perHariDalamSeminggu}
            margin={{ top: 8, right: 12, bottom: 0, left: 4 }}
          >
            <CartesianGrid stroke="#eadbc8" strokeDasharray="3 3" />
            <XAxis
              dataKey="hari"
              tick={{ fontSize: 11, fill: "#6f5d4c" }}
              interval={0}
              angle={-25}
              textAnchor="end"
              height={44}
            />
            <YAxis tick={{ fontSize: 11, fill: "#6f5d4c" }} width={44} />
            <Tooltip
              contentStyle={gayaTooltip}
              formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
            />
            <Bar dataKey="porsi" fill={WARNA.hijauTerang} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </KartuGrafik>

      <KartuGrafik
        judul="Penjualan per jam"
        keterangan={
          ringkasan.perJam.length > 0
            ? "Total porsi menurut jam transaksi. Puncak menunjukkan jam makan ramai."
            : "Data ini belum punya kolom jam, jadi grafik jam belum bisa ditampilkan."
        }
      >
        {ringkasan.perJam.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ringkasan.perJam}
              margin={{ top: 8, right: 12, bottom: 0, left: 4 }}
            >
              <CartesianGrid stroke="#eadbc8" strokeDasharray="3 3" />
              <XAxis
                dataKey="jam"
                tick={{ fontSize: 11, fill: "#6f5d4c" }}
                interval={1}
              />
              <YAxis tick={{ fontSize: 11, fill: "#6f5d4c" }} width={44} />
              <Tooltip
                contentStyle={gayaTooltip}
                formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
              />
              <Bar dataKey="porsi" fill={WARNA.kunyit} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl bg-krem px-6 text-center text-sm text-tinta-lembut">
            Tambahkan kolom <code className="mx-1 font-bold">jam</code> pada CSV
            untuk melihat jam paling ramai.
          </div>
        )}
      </KartuGrafik>

      {sebaran.length > 0 && ringkasan.patokanMargin !== null && (
        <div className="lg:col-span-2">
          <KartuGrafik
            judul="Peta menu: popularitas vs margin"
            keterangan={`Garis tegak = patokan popularitas (${formatAngka(ringkasan.patokanPopularitas)} porsi). Garis mendatar = patokan margin (${formatRupiah(ringkasan.patokanMargin)} per porsi). Kanan-atas Bintang, kanan-bawah Andalan, kiri-atas Teka-teki, kiri-bawah Beban.`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 12, right: 20, bottom: 4, left: 4 }}>
                <CartesianGrid stroke="#eadbc8" strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  dataKey="jumlah"
                  name="Porsi terjual"
                  tick={{ fontSize: 11, fill: "#6f5d4c" }}
                  label={{
                    value: "Porsi terjual",
                    position: "insideBottom",
                    offset: -2,
                    fontSize: 11,
                    fill: "#6f5d4c",
                  }}
                />
                <YAxis
                  type="number"
                  dataKey="margin"
                  name="Margin per porsi"
                  tick={{ fontSize: 11, fill: "#6f5d4c" }}
                  tickFormatter={(v: number) => `${Math.round(v / 1000)}rb`}
                  width={48}
                />
                <ZAxis range={[90, 90]} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const data = payload[0].payload as (typeof sebaran)[number];
                    return (
                      <div style={gayaTooltip} className="px-3 py-2">
                        <p className="font-bold">
                          {data.menu}
                          {data.kelompok ? ` · ${data.kelompok}` : ""}
                        </p>
                        <p>{formatAngka(data.jumlah)} porsi terjual</p>
                        <p>Margin {formatRupiah(data.margin)} per porsi</p>
                      </div>
                    );
                  }}
                />
                <ReferenceLine
                  x={ringkasan.patokanPopularitas}
                  stroke={WARNA.abu}
                  strokeDasharray="5 5"
                />
                <ReferenceLine
                  y={ringkasan.patokanMargin}
                  stroke={WARNA.abu}
                  strokeDasharray="5 5"
                />
                <Scatter data={sebaran}>
                  {sebaran.map((m) => (
                    <Cell
                      key={m.menu}
                      fill={WARNA_KELOMPOK[m.kelompok] ?? WARNA.hijau}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </KartuGrafik>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-lembut">
            {Object.entries(WARNA_KELOMPOK).map(([nama, warna]) => (
              <li key={nama} className="flex items-center gap-1.5">
                <span
                  className="inline-block h-3 w-3 rounded-full"
                  style={{ backgroundColor: warna }}
                  aria-hidden="true"
                />
                {nama}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
