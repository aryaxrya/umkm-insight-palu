"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Angka counting naik saat terlihat. Nilai akhir tetap terbaca screen reader
 * lewat aria-label; menghormati prefers-reduced-motion.
 */
export default function AngkaNaik({
  nilai,
  awalan = "",
  akhiran = "",
}: {
  nilai: number;
  awalan?: string;
  akhiran?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [tampil, setTampil] = useState(0);
  const sudahJalan = useRef(false);

  useEffect(() => {
    const elemen = ref.current;
    if (!elemen) return;
    const kurangiGerak = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (kurangiGerak) {
      const id = requestAnimationFrame(() => setTampil(nilai));
      return () => cancelAnimationFrame(id);
    }
    const pengamat = new IntersectionObserver(
      (entri) => {
        if (!entri[0].isIntersecting || sudahJalan.current) return;
        sudahJalan.current = true;
        const mulai = performance.now();
        const durasi = 1200;
        const langkah = (sekarang: number) => {
          const progres = Math.min((sekarang - mulai) / durasi, 1);
          const easing = 1 - Math.pow(1 - progres, 3);
          setTampil(Math.round(nilai * easing));
          if (progres < 1) requestAnimationFrame(langkah);
        };
        requestAnimationFrame(langkah);
        pengamat.disconnect();
      },
      { threshold: 0.4 },
    );
    pengamat.observe(elemen);
    return () => pengamat.disconnect();
  }, [nilai]);

  const format = (n: number) => `${awalan}${n.toLocaleString("id-ID")}${akhiran}`;
  return (
    <span ref={ref} aria-label={format(nilai)}>
      <span aria-hidden="true">{format(tampil)}</span>
    </span>
  );
}
