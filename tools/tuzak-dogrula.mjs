// vercel.json tuzak kuralları ile tools/tuzak.js aynı yolları mı yakalıyor? (path-to-regexp 6, Vercel ile aynı sürüm)
// Kullanım: node tools/tuzak-dogrula.mjs   (Vercel CLI global kurulu olmalı)
import fs from "node:fs"; import { createRequire } from "node:module"; import { execSync } from "node:child_process";
import { TUZAK } from "./tuzak.js";
const npmKok = execSync("npm root -g").toString().trim();
const { pathToRegexp } = createRequire(npmKok + "/vercel/package.json")("path-to-regexp-updated");
const V = JSON.parse(fs.readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
// "/:kelime(...)" kuralı ayrı: sitede dosyası olmayan tek kelimelik adresler de göz sayfasına düşer (Dante odaları adresle açılır),
// sitenin kendi sayfaları (/work, /about...) dosya olarak önce gelir. Yerelde karşılığı yok, burada sayılmaz.
const kurallar = V.rewrites.filter((r) => r.destination === "/yakalandin" && !r.source.startsWith("/:kelime")).map((r) => pathToRegexp(r.source, [], { strict: true }));
const yollar = ["/wp-admin", "/wp-admin/", "/wp-admin/setup.php", "/wp-login.php", "/wp-content/x", "/xmlrpc.php", "/.env", "/.env.local", "/.git", "/.git/config",
  "/.aws/credentials", "/.ssh/id_rsa", "/.htaccess", "/.DS_Store", "/admin", "/admin/login", "/administrator/index", "/phpmyadmin", "/phpmyadmin/", "/pma.php",
  "/index.php", "/a/b/shell.aspx", "/db.sql", "/backup.zip", "/site.tar.gz", "/cgi-bin/x", "/server-status", "/etc/passwd", "/config.json",
  "/", "/tr", "/about", "/tr/about", "/work/karbon", "/lab", "/resume", "/administratorx", "/adminpanel", "/robots.txt", "/sitemap.xml", "/og.png", "/cv/emirhan-erdal-cv.pdf"];
let hata = 0;
for (const y of yollar) {
  // trailingSlash: false → Vercel "/x/" adresini önce "/x"e yönlendirir, kurallar sondaki eğik çizgisiz yola bakar
  const vy = y.length > 1 && y.endsWith("/") ? y.slice(0, -1) : y;
  const v = kurallar.some((k) => k.test(vy)), t = TUZAK.test(y);
  if (v !== t) { hata++; console.log("UYUŞMUYOR", y, "vercel:", v, "yerel:", t); }
}
console.log(hata ? `${hata} uyuşmazlık` : `${yollar.length} yolda vercel.json ile yerel kural aynı`);
process.exit(hata ? 1 : 0);
