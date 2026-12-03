import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { imagetools } from "vite-imagetools";
import { tuzakEklentisi } from "./tools/tuzak.js";

// emirhanerdal.com — Vite + React. "@" kaynak klasörü; görseller imagetools ile webp ve srcset'e çevrilir.
// tuzakEklentisi: /wp-admin, /.env gibi saldırı yollarını geliştirmede de "İyi deneme" sayfasına düşürür (yayında vercel.json).
export default defineConfig({
  plugins: [react(), imagetools(), tuzakEklentisi(fileURLToPath(new URL("./public/yakalandin.html", import.meta.url)))],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 4600, strictPort: true },
  preview: { port: 4601, strictPort: true },
});
