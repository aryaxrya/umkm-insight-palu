import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://umkm-insight-palu.vercel.app"),
  title: "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan",
  description:
    "Web analisis penjualan untuk UMKM kuliner di Palu. Unggah CSV atau Excel penjualan, lihat menu terlaris, margin, klasifikasi Bintang/Andalan/Teka-teki/Beban, dan rekomendasi sederhana. Data diproses di browser, tidak dikirim ke server.",
  openGraph: {
    title: "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan",
    description:
      "Analisis penjualan UMKM kuliner Palu: menu terlaris, margin, klasifikasi menu, dan perkiraan 7 hari. Unggah CSV/Excel, data tetap di browser kamu.",
    url: "https://umkm-insight-palu.vercel.app",
    siteName: "UMKM Insight Palu",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/og-image.jpg?v=2",
        width: 1200,
        height: 630,
        alt: "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan",
    description:
      "Analisis penjualan UMKM kuliner Palu: menu terlaris, margin, klasifikasi menu, dan perkiraan 7 hari. Unggah CSV/Excel, data tetap di browser kamu.",
    images: ["/og-image.jpg?v=2"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <footer className="no-print border-t border-garis bg-krem-gelap">
          <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-tinta-lembut sm:px-6">
            <p className="font-display text-base font-semibold text-hijau">
              UMKM Insight Palu
            </p>
            <p className="mt-1 max-w-2xl">
              Web analisis penjualan untuk UMKM kuliner di Palu. File yang
              kamu unggah diproses langsung di browser dan tidak dikirim ke
              server. Data contoh di situs ini adalah data dummy, bukan data
              UMKM asli.
            </p>
            <p className="mt-3">
              Dibangun dengan Next.js, Papa Parse, ExcelJS, dan Recharts.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
