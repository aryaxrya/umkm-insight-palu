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
      <svg
        width="36"
        height="36"
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="64" height="64" rx="14" fill="#1e4d3b" />
        <path
          d="M14 44 L26 30 L34 36 L50 18"
          fill="none"
          stroke="#e3a72f"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="18" r="5" fill="#c4502b" />
        <path
          d="M14 52 H50"
          stroke="#fff8ee"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <span className="leading-tight">
        <span className="font-display block text-lg font-bold text-hijau">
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
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  aktif
                    ? "bg-hijau text-krem"
                    : "text-tinta hover:bg-krem-gelap"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/analisis"
            className="tombol ml-2 rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-terracotta-gelap"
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
          className="flex h-11 w-11 items-center justify-center rounded-full border border-garis bg-kartu text-hijau md:hidden"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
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
                    className={`block rounded-xl px-4 py-3 text-base font-semibold ${
                      aktif
                        ? "bg-hijau text-krem"
                        : "bg-kartu text-tinta border border-garis"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/analisis"
                onClick={() => setMenuTerbuka(false)}
                className="block rounded-xl bg-terracotta px-4 py-3 text-center text-base font-semibold text-white"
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
