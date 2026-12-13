// Membangkitkan data/contoh_penjualan.csv, data/template_penjualan.csv,
// dan public/template_penjualan.csv dari generator yang sama dengan web,
// supaya file contoh dan demo web tidak pernah berbeda.
// Jalankan: npm run generate-data (butuh Node >= 22 untuk type stripping).
import { writeFileSync } from "node:fs";
import { buatDataContoh, barisKeCsv, TEMPLATE_CSV } from "../src/lib/dataContoh.ts";

const baris = buatDataContoh();
writeFileSync(new URL("../data/contoh_penjualan.csv", import.meta.url), barisKeCsv(baris));
writeFileSync(new URL("../data/template_penjualan.csv", import.meta.url), TEMPLATE_CSV);
writeFileSync(new URL("../public/template_penjualan.csv", import.meta.url), TEMPLATE_CSV);
console.log(`Data contoh dummy: ${baris.length} baris ditulis ke data/contoh_penjualan.csv`);
