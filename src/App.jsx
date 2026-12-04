import React, { Suspense, lazy, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { DilBaglam } from "@/dil";
import { METIN } from "@/content/site";
import { sayfaBilgisi, SITE } from "@/seo";
import { Ust, Alt } from "@/components/Kabuk";
import Ev from "@/pages/Ev";
import "@/styles/sayfalar.css";

// Ana sayfa hemen yüklenir; iç sayfalar ilk ziyarette ayrı parça olarak gelir.
const Isler = lazy(() => import("@/pages/Isler"));
const Vaka = lazy(() => import("@/pages/Vaka"));
const Hakkimda = lazy(() => import("@/pages/Hakkimda"));
const Ozgecmis = lazy(() => import("@/pages/Ozgecmis"));
const LabSayfa = lazy(() => import("@/pages/LabSayfa"));
const Yok = lazy(() => import("@/pages/Yok"));

// Rotalar: "/" İngilizce, "/tr" Türkçe; iki dilde aynı yollar (/work, /work/:slug, /about, /resume, /lab).
const Sayfa = ({ dil }) => {
  const { pathname, hash } = useLocation();
  useEffect(() => { document.documentElement.lang = dil; }, [dil]);
  // keep the head in step with client-side navigation (the prerendered HTML already has it for the first load)
  useEffect(() => {
    if (document.documentElement.classList.contains("cv-pdf")) return; // the résumé PDF sets its own title
    const b = sayfaBilgisi(pathname);
    if (!b) return;
    document.title = b.title;
    const yaz = (secici, deger) => document.querySelector(secici)?.setAttribute("content", deger);
    yaz('meta[name="description"]', b.description);
    yaz('meta[property="og:title"]', b.title);
    yaz('meta[property="og:description"]', b.description);
    const adres = SITE + b.url;
    yaz('meta[property="og:url"]', adres);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", adres);
  }, [pathname]);
  useEffect(() => {
    if (!hash) { window.scrollTo(0, 0); return undefined; }
    // çapalı adres (#contact): sayfa çizilince o bölüme in
    const z = setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 80);
    return () => clearTimeout(z);
  }, [pathname, hash]);
  return (
    <DilBaglam.Provider value={METIN[dil]}>
      {/* bütün sayfalar Apple dilinde (03.12.2026) */}
      <div className="a">
        <a href="#icerik" className="ev-atla">{dil === "tr" ? "İçeriğe geç" : "Skip to content"}</a>
        <Ust />
        <main id="icerik">
          <Suspense fallback={<div className="sy-bekle" />}>
            <Routes>
              <Route index element={<Ev />} />
              <Route path="work" element={<Isler />} />
              <Route path="work/:slug" element={<Vaka />} />
              <Route path="about" element={<Hakkimda />} />
              <Route path="resume" element={<Ozgecmis />} />
              <Route path="lab" element={<LabSayfa />} />
              <Route path="*" element={<Yok />} />
            </Routes>
          </Suspense>
        </main>
        <Alt />
      </div>
    </DilBaglam.Provider>
  );
};

const App = () => (
  <Routes>
    <Route path="/tr/*" element={<Sayfa dil="tr" />} />
    <Route path="/*" element={<Sayfa dil="en" />} />
  </Routes>
);

export default App;
