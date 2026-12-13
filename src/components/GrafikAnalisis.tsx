"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceArea,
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

// Palet sama dengan chip kelompok menu di seluruh situs.
const WARNA = {
  terracotta: "#c4502b",
  hijau: "#1e4d3b",
  kunyit: "#e3a72f",
  abu: "#776855",
  batangTenang: "#ddcdb2",
};

const WARNA_KELOMPOK: Record<string, string> = {
  Bintang: WARNA.hijau,
  Andalan: WARNA.kunyit,
  "Teka-teki": WARNA.terracotta,
  Beban: WARNA.abu,
};

const HARI_SINGKAT: Record<string, string> = {
  Senin: "Sen",
  Selasa: "Sel",
  Rabu: "Rab",
  Kamis: "Kam",
  Jumat: "Jum",
  Sabtu: "Sab",
  Minggu: "Min",
};

function KartuGrafik({
  judul,
  keterangan,
  className = "",
  tinggi = "h-64",
  footer,
  children,
}: {
  judul: string;
  keterangan: string;
  className?: string;
  tinggi?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`kartu-cetak rounded-2xl border border-garis bg-kartu p-4 sm:p-5 ${className}`}
    >
      <h3 className="font-display text-lg font-semibold text-hijau">{judul}</h3>
      <p className="mt-0.5 text-sm text-tinta-lembut">{keterangan}</p>
      <div className={`mt-3 w-full ${tinggi}`}>{children}</div>
      {footer}
    </section>
  );
}

const gayaTooltip = {
  backgroundColor: "#fffdf8",
  border: "1px solid #eadbc8",
  borderRadius: 8,
  color: "#2b2118",
  fontSize: 13,
};

const sumbu = {
  tick: { fontSize: 11, fill: "#6f5d4c" },
  axisLine: false,
  tickLine: false,
} as const;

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
  const perHari = ringkasan.perHariDalamSeminggu.map((h) => ({
    ...h,
    hariSingkat: HARI_SINGKAT[h.hari] ?? h.hari,
  }));
  const porsiHariTerbanyak = Math.max(...perHari.map((h) => h.porsi), 0);
  const porsiJamTerbanyak = Math.max(
    ...ringkasan.perJam.map((j) => j.porsi),
    0,
  );
  const sebaran = ringkasan.menu
    .filter((m) => m.marginPerPorsi !== null)
    .map((m) => ({
      menu: m.menu,
      jumlah: m.jumlah,
      margin: Math.round(m.marginPerPorsi ?? 0),
      kelompok: m.kelompok ?? "",
    }));
  const jumlahTerbanyak =
    Math.ceil(Math.max(...sebaran.map((m) => m.jumlah), 0) / 500) * 500;
  const marginTerbanyak =
    Math.ceil(Math.max(...sebaran.map((m) => m.margin), 0) / 5000) * 5000;

  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <KartuGrafik
        judul="Tren omzet harian"
        keterangan={`Omzet per hari dari ${formatTanggal(ringkasan.tanggalAwal)} sampai ${formatTanggal(ringkasan.tanggalAkhir)}.`}
        className="lg:col-span-3"
        tinggi="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={tren} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
            <CartesianGrid stroke="#eadbc8" vertical={false} />
            <XAxis dataKey="label" {...sumbu} minTickGap={40} />
            <YAxis
              {...sumbu}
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
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: WARNA.terracotta, stroke: "#fffdf8" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </KartuGrafik>

      <KartuGrafik
        judul="Menu terlaris"
        keterangan="Delapan menu dengan porsi terjual terbanyak. Warna menunjukkan kelompok menu."
        className="lg:col-span-2"
        tinggi="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={menuTerlaris}
            layout="vertical"
            margin={{ top: 4, right: 16, bottom: 0, left: 8 }}
          >
            <CartesianGrid stroke="#eadbc8" horizontal={false} />
            <XAxis type="number" {...sumbu} />
            <YAxis
              type="category"
              dataKey="menu"
              tick={{ fontSize: 11, fill: "#2b2118" }}
              axisLine={false}
              tickLine={false}
              width={122}
            />
            <Tooltip
              contentStyle={gayaTooltip}
              formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
            />
            <Bar dataKey="porsi" radius={[0, 3, 3, 0]} maxBarSize={22}>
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
        keterangan="Total porsi menurut hari dalam seminggu. Batang hijau tua adalah hari teramai."
        className="lg:col-span-2"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={perHari}
            margin={{ top: 8, right: 12, bottom: 0, left: 4 }}
          >
            <CartesianGrid stroke="#eadbc8" vertical={false} />
            <XAxis dataKey="hariSingkat" {...sumbu} interval={0} />
            <YAxis {...sumbu} width={44} />
            <Tooltip
              contentStyle={gayaTooltip}
              labelFormatter={(_, payload) =>
                (payload?.[0]?.payload as { hari?: string } | undefined)
                  ?.hari ?? ""
              }
              formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
            />
            <Bar dataKey="porsi" radius={[3, 3, 0, 0]} maxBarSize={44}>
              {perHari.map((h) => (
                <Cell
                  key={h.hari}
                  fill={
                    h.porsi === porsiHariTerbanyak
                      ? WARNA.hijau
                      : WARNA.batangTenang
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </KartuGrafik>

      <KartuGrafik
        judul="Penjualan per jam"
        keterangan={
          ringkasan.perJam.length > 0
            ? "Total porsi menurut jam transaksi. Batang terracotta adalah jam teramai."
            : "Data ini belum punya kolom jam, jadi grafik jam belum bisa ditampilkan."
        }
        className="lg:col-span-3"
      >
        {ringkasan.perJam.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ringkasan.perJam}
              margin={{ top: 8, right: 12, bottom: 0, left: 4 }}
            >
              <CartesianGrid stroke="#eadbc8" vertical={false} />
              <XAxis dataKey="jam" {...sumbu} interval={1} />
              <YAxis {...sumbu} width={44} />
              <Tooltip
                contentStyle={gayaTooltip}
                formatter={(nilai) => [`${formatAngka(Number(nilai))} porsi`, "Terjual"]}
              />
              <Bar dataKey="porsi" radius={[3, 3, 0, 0]} maxBarSize={36}>
                {ringkasan.perJam.map((j) => (
                  <Cell
                    key={j.jam}
                    fill={
                      j.porsi === porsiJamTerbanyak
                        ? WARNA.terracotta
                        : WARNA.batangTenang
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-xl bg-krem px-6 text-center text-sm text-tinta-lembut">
            Tambahkan kolom <code className="mx-1">jam</code> pada CSV
            untuk melihat jam paling ramai.
          </div>
        )}
      </KartuGrafik>

      {sebaran.length > 0 && ringkasan.patokanMargin !== null && (
        <KartuGrafik
          judul="Peta menu: popularitas vs margin"
          keterangan={`Garis tegak = patokan popularitas (${formatAngka(ringkasan.patokanPopularitas)} porsi). Garis mendatar = patokan margin (${formatRupiah(ringkasan.patokanMargin)} per porsi).`}
          className="lg:col-span-5"
          tinggi="h-80"
          footer={
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-lembut">
              {Object.entries(WARNA_KELOMPOK).map(([nama, warna]) => (
                <li key={nama} className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: warna }}
                    aria-hidden="true"
                  />
                  {nama}
                </li>
              ))}
            </ul>
          }
        >
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 12, right: 20, bottom: 4, left: 4 }}>
              <CartesianGrid stroke="#eadbc8" />
              {/* Kuadran kelompok menu, arsiran sangat tipis. */}
              <ReferenceArea
                x1={ringkasan.patokanPopularitas}
                x2={jumlahTerbanyak}
                y1={ringkasan.patokanMargin}
                y2={marginTerbanyak}
                fill={WARNA.hijau}
                fillOpacity={0.07}
                label={{
                  value: "Bintang",
                  position: "insideTopRight",
                  fontSize: 11,
                  fill: "#6f5d4c",
                }}
              />
              <ReferenceArea
                x1={ringkasan.patokanPopularitas}
                x2={jumlahTerbanyak}
                y1={0}
                y2={ringkasan.patokanMargin}
                fill={WARNA.kunyit}
                fillOpacity={0.12}
                label={{
                  value: "Andalan",
                  position: "insideBottomRight",
                  fontSize: 11,
                  fill: "#6f5d4c",
                }}
              />
              <ReferenceArea
                x1={0}
                x2={ringkasan.patokanPopularitas}
                y1={ringkasan.patokanMargin}
                y2={marginTerbanyak}
                fill={WARNA.terracotta}
                fillOpacity={0.06}
                label={{
                  value: "Teka-teki",
                  position: "insideTopLeft",
                  fontSize: 11,
                  fill: "#6f5d4c",
                }}
              />
              <ReferenceArea
                x1={0}
                x2={ringkasan.patokanPopularitas}
                y1={0}
                y2={ringkasan.patokanMargin}
                fill={WARNA.abu}
                fillOpacity={0.08}
                label={{
                  value: "Beban",
                  position: "insideBottomLeft",
                  fontSize: 11,
                  fill: "#6f5d4c",
                }}
              />
              <XAxis
                type="number"
                dataKey="jumlah"
                name="Porsi terjual"
                domain={[0, jumlahTerbanyak]}
                {...sumbu}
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
                domain={[0, marginTerbanyak]}
                {...sumbu}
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
                      <p className="font-semibold">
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
      )}
    </div>
  );
}
