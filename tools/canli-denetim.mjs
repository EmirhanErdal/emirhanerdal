// Yayındaki sitenin denetimi (.github/workflows/canli-denetim.yml, 6 saatte bir): güvenlik başlıkları vercel.json'daki
// değerlerle aynı mı, sayfadaki betikler depodaki son derlemeyle (dist/) aynı mı? Biri tutmazsa iş başarısız olur ve
// GitHub e-postayla haber verir: başlıklar silinmiş, site değiştirilmiş ya da son sürüm yayına çıkmamış olabilir.
// Kullanım: npm run build && node tools/canli-denetim.mjs [adres]   (varsayılan https://emirhanerdal.com)
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const ADRES = (process.argv[2] || "https://emirhanerdal.com").replace(/\/$/, "");
const yerel = ADRES.startsWith("http://");
const cfg = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const hatalar = [];

// vercel.json'da ana sayfaya uyan kuralların başlıkları (Vercel'deki gibi sırayla, sonraki öncekini ezer)
const kalip = (s) => new RegExp("^" + s.replace(/:(\w+)\*/g, "(.*)").replace(/:(\w+)/g, "([^/]+)") + "$");
const beklenen = {};
for (const k of cfg.headers) if (kalip(k.source).test("/")) for (const h of k.headers) beklenen[h.key.toLowerCase()] = h.value;
// yerel denemede (http) tarayıcıyı bozmasın diye upgrade-insecure-requests sunulmuyor; HSTS de http'de anlamsız
const duzelt = (ad, d) => (yerel && ad === "content-security-policy" ? d.replace("; upgrade-insecure-requests", "") : d);

const yanit = await fetch(ADRES + "/", { redirect: "manual", headers: { "user-agent": "emirhanerdal-canli-denetim" } });
if (yanit.status !== 200) hatalar.push(`Ana sayfa ${yanit.status} döndü`);
for (const [ad, deger] of Object.entries(beklenen)) {
  if (yerel && ad === "strict-transport-security") continue;
  const gelen = yanit.headers.get(ad);
  if (gelen === null) hatalar.push(`Başlık yok: ${ad}`);
  else if (gelen !== duzelt(ad, deger)) hatalar.push(`Başlık farklı: ${ad}\n  beklenen: ${duzelt(ad, deger)}\n  gelen:    ${gelen}`);
}

// sayfadaki <script src> ve integrity değerleri depodaki derlemeyle aynı olmalı
const betikler = (html) => [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].map((m) => {
  const b = m[0].match(/\bintegrity="([^"]+)"/);
  return b ? `${m[1]} ${b[1]}` : m[1];
}).sort();
const canli = betikler(await yanit.text());
const depo = betikler(readFileSync(new URL("../dist/index.html", import.meta.url), "utf8"));
if (canli.join("\n") !== depo.join("\n")) hatalar.push(`Betikler depodaki derlemeyle aynı değil\n  depo:  ${depo.join(", ")}\n  canlı: ${canli.join(", ")}`);

// dosya adı aynı kalıp içeriği değiştirilmiş olabilir: yayındaki betik dosyalarının özetini integrity ile karşılaştır
for (const satir of canli) {
  const [yol, ozet] = satir.split(" ");
  if (!ozet) continue;
  const govde = Buffer.from(await (await fetch(ADRES + yol)).arrayBuffer());
  const gercek = "sha384-" + createHash("sha384").update(govde).digest("base64");
  if (gercek !== ozet) hatalar.push(`Betik içeriği değişmiş: ${yol}\n  beklenen: ${ozet}\n  gelen:    ${gercek}`);
}

const guvenlik = await fetch(ADRES + "/.well-known/security.txt");
if (!guvenlik.ok) hatalar.push(`security.txt ${guvenlik.status} döndü`);

if (hatalar.length) {
  console.error(`${ADRES}: ${hatalar.length} sorun\n\n` + hatalar.join("\n\n"));
  process.exit(1);
}
console.log(`${ADRES}: başlıklar ve ${canli.length} betik tamam`);
