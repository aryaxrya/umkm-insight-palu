import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan",
  description:
    "Web analisis penjualan untuk UMKM kuliner di Palu. Unggah CSV penjualan, lihat menu terlaris, margin, klasifikasi Bintang/Andalan/Teka-teki/Beban, dan rekomendasi sederhana. Data diproses di browser, tidak dikirim ke server.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-garis bg-krem-gelap">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-tinta-lembut sm:px-6">
            <p className="font-display text-base font-bold text-hijau">
              UMKM Insight Palu
            </p>
            <p className="mt-1 max-w-2xl">
              Project portofolio Aryadana Agung Karama untuk UMKM kuliner di
              Palu. File CSV yang kamu unggah diproses langsung di browser dan
              tidak dikirim ke server. Data contoh di situs ini adalah data
              dummy, bukan data UMKM asli.
            </p>
            <p className="mt-3">
              Dibangun dengan Next.js, Papa Parse, dan Recharts (open source).
              Kode berlisensi MIT.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
