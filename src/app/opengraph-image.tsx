import { ImageResponse } from "next/og";

// Thumbnail pratinjau tautan (chat/sosial) 1200×630, digenerate dari kode
// supaya tidak perlu menyimpan file gambar biner di repo.
export const alt =
  "UMKM Insight Palu — Lihat menu mana yang benar-benar menghasilkan";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const KELOMPOK = [
  { nama: "Bintang", arti: "Laris + margin tinggi", latar: "#1e4d3b", teks: "#fff8ee", lebar: 300 },
  { nama: "Andalan", arti: "Laris, margin tipis", latar: "#e3a72f", teks: "#2b2118", lebar: 252 },
  { nama: "Teka-teki", arti: "Margin tinggi, kurang laris", latar: "#e07b39", teks: "#ffffff", lebar: 186 },
  { nama: "Beban", arti: "Kurang laris, margin rendah", latar: "#f3c6c6", teks: "#7a1f1f", lebar: 126 },
];

export default function GambarOg() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#fff8ee",
          color: "#2b2118",
          padding: "56px 64px",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Kiri: logo, nama, tagline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 620,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 7,
                width: 84,
                height: 84,
                borderRadius: 20,
                backgroundColor: "#1e4d3b",
                padding: "16px 14px",
              }}
            >
              <div style={{ width: 12, height: 22, borderRadius: 4, backgroundColor: "#e3a72f" }} />
              <div style={{ width: 12, height: 36, borderRadius: 4, backgroundColor: "#fff8ee" }} />
              <div style={{ width: 12, height: 52, borderRadius: 4, backgroundColor: "#e07b39" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 52, fontWeight: 700, color: "#1e4d3b", lineHeight: 1.05 }}>
                UMKM Insight Palu
              </div>
              <div style={{ fontSize: 25, color: "#6f5d4c", marginTop: 6, fontFamily: "Arial, sans-serif" }}>
                Analisis menu kuliner
              </div>
            </div>
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              color: "#1e4d3b",
              lineHeight: 1.15,
              marginTop: 44,
            }}
          >
            Lihat menu mana yang benar-benar menghasilkan.
          </div>
          <div
            style={{
              fontSize: 27,
              color: "#6f5d4c",
              lineHeight: 1.4,
              marginTop: 26,
              fontFamily: "Arial, sans-serif",
            }}
          >
            Unggah catatan penjualan, lihat menu terlaris, margin, dan jam
            paling ramai. Data tetap di browser kamu.
          </div>
        </div>

        {/* Kanan: kartu empat kelompok menu */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
            marginLeft: 48,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fffdf8",
              border: "2px solid #eadbc8",
              borderRadius: 32,
              padding: "36px 38px",
              boxShadow: "0 18px 40px rgba(43,33,24,0.12)",
            }}
          >
            <div style={{ fontSize: 30, fontWeight: 700, color: "#1e4d3b" }}>
              Klasifikasi menu
            </div>
            {KELOMPOK.map((k) => (
              <div
                key={k.nama}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginTop: 24,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      flexShrink: 0,
                      whiteSpace: "nowrap",
                      backgroundColor: k.latar,
                      color: k.teks,
                      fontSize: 24,
                      fontWeight: 700,
                      fontFamily: "Arial, sans-serif",
                      borderRadius: 999,
                      padding: "6px 20px",
                    }}
                  >
                    {k.nama}
                  </div>
                  <div
                    style={{
                      fontSize: 23,
                      color: "#6f5d4c",
                      fontFamily: "Arial, sans-serif",
                    }}
                  >
                    {k.arti}
                  </div>
                </div>
                <div
                  style={{
                    width: k.lebar,
                    height: 12,
                    borderRadius: 6,
                    backgroundColor: k.latar,
                    marginTop: 10,
                    opacity: 0.85,
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
