// Build step 3/3: writes one static HTML file per route into dist/ (dist/index.html, dist/en.html,
// dist/work/karbon.html ...). Each file carries the rendered page plus its own <title>, description, canonical,
// hreflang pair and Open Graph tags; Vercel serves them through cleanUrls before the SPA rewrite.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const KOK = path.resolve(import.meta.dirname, "..");
const DIST = path.join(KOK, "dist");
const SSR = path.join(KOK, "dist-ssr");
const SITE = "https://emirhanerdal.com"; // same as SITE in src/seo.js

const giris = fs.readdirSync(SSR).find((f) => /^entry-server\.m?js$/.test(f));
const { render, routes } = await import(pathToFileURL(path.join(SSR, giris)).href);
const sablon = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const metaDegistir = (html, ad, deger, attr = "name") =>
  html.replace(new RegExp(`(<meta ${attr}="${ad}" content=")[^"]*(")`), (_, a, b) => a + esc(deger) + b);

let sayi = 0;
for (const r of routes()) {
  const govde = await render(r.url);
  const trUrl = SITE + (r.yol || "/");
  const enUrl = SITE + "/en" + r.yol;
  const kendi = r.dil === "tr" ? trUrl : enUrl;
  let html = sablon
    .replace(/<html lang="[^"]*">/, `<html lang="${r.dil}">`)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${esc(r.title)}</title>`)
    .replace(/<link rel="alternate" hreflang="en" href="[^"]*" \/>/, `<link rel="alternate" hreflang="en" href="${enUrl}" />`)
    .replace(/<link rel="alternate" hreflang="tr" href="[^"]*" \/>/, `<link rel="alternate" hreflang="tr" href="${trUrl}" />`)
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/, `<link rel="alternate" hreflang="x-default" href="${trUrl}" />\n    <link rel="canonical" href="${kendi}" />`)
    // function replacers: the markup may contain "$$" (SQL in a code excerpt), which a string replacement would eat
    .replace('<div id="root"></div>', () => `<div id="root" data-yol="${r.url}">${govde}</div>`);
  html = metaDegistir(html, "description", r.description);
  html = metaDegistir(html, "og:title", r.title, "property");
  html = metaDegistir(html, "og:description", r.description, "property");
  html = metaDegistir(html, "og:url", kendi, "property");
  // share image per page and language (WhatsApp, LinkedIn previews):
  // home -> og-tr.png / og-en.png, other pages -> og/<page or case slug>-<lang>.png
  const ogAd = r.yol ? r.yol.replace(/^\/(work\/)?/, "") : "";
  html = metaDegistir(html, "og:image", ogAd ? `${SITE}/og/${ogAd}-${r.dil}.png` : `${SITE}/og-${r.dil}.png`, "property");
  html = metaDegistir(html, "og:image:alt", ogAd ? r.title : r.dil === "tr" ? "Emirhan Erdal, mobil ve full-stack yazılım mühendisi" : "Emirhan Erdal, mobile and full-stack engineer", "property");
  html = html.replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${r.yol ? "website" : "profile"}$2`);
  html = html.replace(/<meta property="og:type"[^>]*>/, (m) => `${m}\n    <meta property="og:locale" content="${r.dil === "tr" ? "tr_TR" : "en_US"}" />`);
  const dosya = r.url === "/" ? path.join(DIST, "index.html") : path.join(DIST, `${r.url.slice(1)}.html`);
  fs.mkdirSync(path.dirname(dosya), { recursive: true });
  fs.writeFileSync(dosya, html);
  sayi++;
}
fs.rmSync(SSR, { recursive: true, force: true });
console.log(`prerender: ${sayi} pages`);
