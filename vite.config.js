import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { imagetools } from "vite-imagetools";
import { tuzakEklentisi } from "./tools/tuzak.js";
import { olcumEklentisi, sriEklentisi } from "./tools/guvenlik.js";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";

// Portre dosyaları aynı adla güncellenir ama tarayıcıda 7 gün önbellekte kalır (vercel.json): eski gövde yeni başla
// karışmasın diye adreslerine içeriklerinin özeti eklenir (?v=…). Kodda import.meta.env.VITE_PORTRE_SURUM,
// index.html'de %VITE_PORTRE_SURUM%.
const portreSurumu = () => {
  const kok = fileURLToPath(new URL("./public/portre", import.meta.url));
  const h = createHash("sha1");
  const gez = (d) => {
    for (const ad of readdirSync(d).sort()) {
      const yol = join(d, ad);
      if (statSync(yol).isDirectory()) gez(yol);
      // yol ayracı her sistemde "/": Windows'ta ve Vercel'de (Linux) aynı özet, yani aynı derleme çıksın
      else h.update(yol.slice(kok.length).split(sep).join("/")).update(readFileSync(yol));
    }
  };
  gez(kok);
  return h.digest("hex").slice(0, 10);
};
process.env.VITE_PORTRE_SURUM = portreSurumu();

// emirhanerdal.com — Vite + React. "@" kaynak klasörü; görseller imagetools ile webp ve srcset'e çevrilir.
// olcumEklentisi ve sriEklentisi: yayın derlemesinde ölçüm etiketi ve betik bütünlük özetleri (tools/guvenlik.js).
// tuzakEklentisi: /wp-admin, /.env gibi saldırı yollarını geliştirmede de "İyi deneme" sayfasına düşürür (yayında vercel.json).
export default defineConfig({
  plugins: [react(), imagetools(), olcumEklentisi(), sriEklentisi(), tuzakEklentisi(fileURLToPath(new URL("./public/yakalandin.html", import.meta.url)))],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 4600, strictPort: true },
  preview: { port: 4601, strictPort: true },
});
