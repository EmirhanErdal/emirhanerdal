// Fotoğraflı özgeçmiş PDF'leri (LinkedIn ve iş başvuruları için): ?pdf=1&foto=1. Site PDF'lerine dokunmaz.
// Çalıştırma: `npm run dev` (:4600) açıkken `node tools/cv-pdf-foto.mjs`. Çıktı: C:/Projeler/Perabayt/kariyer/cv
import { createRequire } from "module";
const require = createRequire(process.env.PW_PAKET || "C:/Projeler/Perabayt/tourpigo/package.json");
const { chromium } = require("playwright");
const KOK = process.env.KOK || "http://localhost:4600";
const CIKTI = process.env.CIKTI || "C:/Projeler/Perabayt/kariyer/cv";
const isler = [["/en/resume?pdf=1&foto=1", `${CIKTI}/Emirhan-Erdal-CV.pdf`], ["/resume?pdf=1&foto=1", `${CIKTI}/Emirhan-Erdal-Ozgecmis.pdf`]];
const b = await chromium.launch({ channel: process.env.PW_KANAL || "msedge" });
const p = await b.newPage();
for (const [yol, cikti] of isler) {
  await p.goto(KOK + yol, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; })))));
  await p.waitForTimeout(600);
  await p.pdf({ path: cikti, format: "A4", printBackground: true, preferCSSPageSize: true });
  const sayfa = await p.evaluate(() => Math.ceil(document.querySelector(".cv").getBoundingClientRect().height));
  console.log(cikti, "· kâğıt yüksekliği (ekran px):", sayfa);
}
await b.close();
