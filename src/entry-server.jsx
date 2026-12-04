import React from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "@/App";
import { ISLER } from "@/content/site";
import { MANSET, ONE_CIKAN } from "@/content/vakalar";

// Build-time prerender entry (scripts/prerender.mjs). Renders one route to static HTML so the first paint, search
// engines and link previews get real content; the browser then hydrates the same markup (main.jsx).
export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
  );
  let html = "";
  for await (const parca of prelude) html += parca;
  return html;
}

const AD = "Emirhan Erdal";
const SAYFALAR = {
  "": {
    en: [`${AD} — Full-stack software engineer`, "Full-stack software engineer in Istanbul. Interface, backend, database and mobile: products from the first sketch to release."],
    tr: [`${AD} — Full-stack yazılım mühendisi`, "İstanbul'da full-stack yazılım mühendisi. Arayüz, sunucu, veritabanı ve mobil: ürünleri ilk çizimden yayına kadar geliştiriyorum."],
  },
  work: {
    en: [`Work — ${AD}`, "Case studies and every project: ERP, CRM, booking platform, retail and delivery apps, desktop software and films."],
    tr: [`Projeler — ${AD}`, "Vaka çalışmaları ve tüm projeler: ERP, CRM, tur satış platformu, market ve teslimat uygulamaları, masaüstü yazılımlar ve filmler."],
  },
  about: {
    en: [`About — ${AD}`, "Full-stack software engineer in Istanbul, open to relocation and remote work. Experience, skills and how I work."],
    tr: [`Hakkımda — ${AD}`, "İstanbul'da full-stack yazılım mühendisi; taşınmaya ve uzaktan çalışmaya açık. Deneyim, yetkinlikler ve çalışma şekli."],
  },
  resume: {
    en: [`Résumé — ${AD}`, "One-page résumé: experience, selected projects, skills and education. Read online or download the PDF."],
    tr: [`Özgeçmiş — ${AD}`, "Tek sayfalık özgeçmiş: deneyim, seçili projeler, yetkinlikler ve eğitim. Çevrimiçi okuyun ya da PDF indirin."],
  },
  lab: {
    en: [`Lab — ${AD}`, "A real terminal and small experiments that run in your browser: algorithms, physics, graphics and sound."],
    tr: [`Laboratuvar — ${AD}`, "Gerçek bir terminal ve tarayıcıda çalışan küçük deneyler: algoritmalar, fizik, grafik ve ses."],
  },
};

// Every route that gets its own HTML file, with title / description for that language.
export function routes() {
  const list = [];
  for (const dil of ["en", "tr"]) {
    const on = dil === "tr" ? "/tr" : "";
    for (const [yol, m] of Object.entries(SAYFALAR)) {
      list.push({ url: (on + (yol ? `/${yol}` : "")) || "/", yol: yol ? `/${yol}` : "", dil, title: m[dil][0], description: m[dil][1] });
    }
    for (const slug of ONE_CIKAN) {
      const is = ISLER.find((x) => x.slug === slug);
      if (!is) continue;
      const manset = MANSET[slug][dil].replace(/\*/g, "").replace("\n", " ");
      list.push({ url: `${on}/work/${slug}`, yol: `/work/${slug}`, dil, title: `${is.ad} — ${AD}`, description: `${manset} ${is.tur[dil]}.` });
    }
  }
  return list;
}
