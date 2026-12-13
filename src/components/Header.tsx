"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const MENU = [
  { href: "/", label: "Beranda" },
  { href: "/analisis", label: "Analisis" },
  { href: "/metode", label: "Metode" },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      {/* Tiga batang porsi menu: kunyit, krem, terracotta di atas hijau. */}
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="12" fill="#1e4d3b" />
        <rect x="14" y="36" width="8" height="14" rx="2" fill="#e3a72f" />
        <rect x="28" y="26" width="8" height="24" rx="2" fill="#fff8ee" />
        <rect x="42" y="14" width="8" height="36" rx="2" fill="#c4502b" />
      </svg>
      <span className="leading-tight">
        <span className="font-display block text-lg font-semibold text-hijau">
          UMKM Insight Palu
        </span>
        <span className="block text-xs text-tinta-lembut">
          Analisis menu kuliner
        </span>
      </span>
    </span>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  return (
    <header className="no-print sticky top-0 z-50 border-b border-garis bg-krem">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" aria-label="UMKM Insight Palu — Beranda">
          <Logo />
        </Link>

        <nav aria-label="Menu utama" className="hidden items-center gap-1 md:flex">
          {MENU.map((item) => {
            const aktif = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={aktif ? "page" : undefined}
                className={`rounded-lg px-3.5 py-2 text-sm transition-colors ${
                  aktif
                    ? "font-semibold text-hijau underline decoration-kunyit decoration-[3px] underline-offset-8"
                    : "font-medium text-tinta-lembut hover:text-tinta"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/analisis"
            className="tombol ml-3 rounded-lg bg-terracotta px-4 py-2 text-sm font-semibold text-white hover:bg-terracotta-gelap"
          >
            Coba data contoh
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMenuTerbuka((v) => !v)}
          aria-expanded={menuTerbuka}
          aria-controls="menu-mobile"
          aria-label={menuTerbuka ? "Tutup menu" : "Buka menu"}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-garis bg-kartu text-hijau md:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {menuTerbuka ? (
              <>
                <path d="M5 5 L19 19" />
                <path d="M19 5 L5 19" />
              </>
            ) : (
              <>
                <path d="M4 7 H20" />
                <path d="M4 12 H20" />
                <path d="M4 17 H20" />
              </>
            )}
          </svg>
        </button>
      </div>

      {menuTerbuka && (
        <nav
          id="menu-mobile"
          aria-label="Menu utama (mobile)"
          className="border-t border-garis bg-krem px-4 pt-2 pb-4 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {MENU.map((item) => {
              const aktif = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={aktif ? "page" : undefined}
                    onClick={() => setMenuTerbuka(false)}
                    className={`block rounded-lg px-4 py-3 text-base ${
                      aktif
                        ? "bg-krem-gelap font-semibold text-hijau"
                        : "font-medium text-tinta hover:bg-krem-gelap"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/analisis"
                onClick={() => setMenuTerbuka(false)}
                className="block rounded-lg bg-terracotta px-4 py-3 text-center text-base font-semibold text-white"
              >
                Coba data contoh
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
