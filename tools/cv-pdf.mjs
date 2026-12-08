// Özgeçmiş PDF'leri: yerel geliştirme sunucusundaki Özgeçmiş sayfasını (?pdf=1&foto=1: telefon ve fotoğraf yalnız burada görünür)
// Chromium'la A4 PDF'e basar. Metin gerçek metin olarak kalır (ATS'ler okur), Inter gömülür.
// Çalıştırma: önce `npm run dev` (:4600), sonra `node tools/cv-pdf.mjs`.
// Playwright bu projede bağımlılık değil; PW_PAKET ile playwright kurulu bir projenin package.json yolu verilir.
import { createRequire } from "module";
const require = createRequire(process.env.PW_PAKET || "C:/Projeler/Perabayt/tourpigo/package.json");
const { chromium } = require("playwright");
const KOK = process.env.KOK || "http://localhost:4600";
const isler = [["/en/resume?pdf=1&foto=1", "public/cv/emirhan-erdal-cv.pdf"], ["/resume?pdf=1&foto=1", "public/cv/emirhan-erdal-ozgecmis.pdf"]];
const b = await chromium.launch({ channel: process.env.PW_KANAL || "msedge" });
const p = await b.newPage();
for (const [yol, cikti] of isler) {
  await p.goto(KOK + yol, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(600);
  await p.pdf({ path: cikti, format: "A4", printBackground: true, preferCSSPageSize: true });
  const sayfa = await p.evaluate(() => Math.ceil(document.querySelector(".cv").getBoundingClientRect().height));
  console.log(cikti, "· kâğıt yüksekliği (ekran px):", sayfa);
}
await b.close();
