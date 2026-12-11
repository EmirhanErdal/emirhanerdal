// Yayın derlemesine iki küçük ek (vite.config.js):
// 1) olcumEklentisi: Vercel Web Analytics betiği HTML'de düz bir <script> etiketi olarak durur. Eskiden main.jsx onu
//    document.createElement("script") ile ekliyordu; Trusted Types açıkken (vercel.json CSP) script.src'ye dizge
//    atamak engellenir, düz etiket ise engellenmez.
// 2) sriEklentisi: dist/index.html'deki kendi betiklerimize ve modulepreload bağlantılarına integrity (sha384) ekler;
//    dosya yolda değişirse tarayıcı çalıştırmaz. prerender.mjs bu dosyayı şablon aldığı için bütün sayfalara geçer.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const olcumEklentisi = () => ({
  name: "olcum",
  apply: "build",
  transformIndexHtml: () => [{ tag: "script", attrs: { defer: true, src: "/_vercel/insights/script.js" }, injectTo: "head" }],
});

export const sriEklentisi = () => {
  let dist;
  return {
    name: "sri",
    apply: "build",
    configResolved: (c) => { dist = c.build.ssr ? null : join(c.root, c.build.outDir); },
    closeBundle() {
      const sayfa = dist && join(dist, "index.html");
      if (!sayfa || !existsSync(sayfa)) return;
      const ozet = (yol) => "sha384-" + createHash("sha384").update(readFileSync(join(dist, yol))).digest("base64");
      const html = readFileSync(sayfa, "utf8").replace(
        /<(script|link)\b([^>]*?)\s(src|href)="(\/assets\/[^"]+\.js)"([^>]*)>/g,
        (tam, etiket, once, attr, yol, sonra) => (/\sintegrity=/.test(tam) ? tam : `<${etiket}${once} ${attr}="${yol}" integrity="${ozet(yol)}"${sonra}>`),
      );
      writeFileSync(sayfa, html);
    },
  };
};
