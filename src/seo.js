import { ISLER } from "@/content/site";
import { MANSET, ONE_CIKAN } from "@/content/vakalar";

// Title and description of every page, in both languages. Used at build time (entry-server.jsx -> prerender.mjs)
// to write each route's static HTML, and in the browser to update the head on client-side navigation.
export const SITE = "https://emirhanerdal.com";
const AD = "Emirhan Erdal";
const SAYFALAR = {
  "": {
    en: [`${AD} — Mobile & full-stack engineer`, "Mobile and full-stack engineer in Istanbul. Mobile apps, interface, backend and database: products from the first sketch to release."],
    tr: [`${AD} — Mobil & full-stack yazılım mühendisi`, "İstanbul'da mobil ve full-stack yazılım mühendisi. Mobil uygulama, arayüz, sunucu ve veritabanı: ürünleri ilk çizimden yayına kadar geliştiriyorum."],
  },
  work: {
    en: [`Work — ${AD}`, "Case studies and every project: ERP, CRM, booking platform, retail and delivery apps, desktop software and films."],
    tr: [`Projeler — ${AD}`, "Vaka çalışmaları ve tüm projeler: ERP, CRM, tur satış platformu, market ve teslimat uygulamaları, masaüstü yazılımlar ve filmler."],
  },
  about: {
    en: [`About — ${AD}`, "Mobile and full-stack engineer in Istanbul, open to relocation and remote work. Experience, skills and how I work."],
    tr: [`Hakkımda — ${AD}`, "İstanbul'da mobil ve full-stack yazılım mühendisi; taşınmaya ve uzaktan çalışmaya açık. Deneyim, yetkinlikler ve çalışma şekli."],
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
    const on = dil === "en" ? "/en" : "";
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

// Head data for a pathname ("/en/work/karbon"); unknown paths fall back to the home page of that language.
export function sayfaBilgisi(pathname) {
  const yol = pathname.replace(/\/+$/, "") || "/";
  const hepsi = routes();
  return hepsi.find((r) => r.url === yol) || hepsi.find((r) => r.url === (/^\/en(\/|$)/.test(yol) ? "/en" : "/"));
}
