import React, { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useDil, useSayfa, dilYolu } from "@/dil";
import { ARACLAR } from "@/content/araclar";
import FizikKutu from "@/components/FizikKutu";
import KinetikAd from "@/components/ev/KinetikAd";
import "@/styles/a-sayfalar.css";

// 404 (Apple dili): dev "404" imleçten kaçar, arkada teknoloji logoları yağmaya devam eder (tutulup fırlatılır).
// Altında kısa başlık, açıklama ve iki yol: ana sayfa, işler.
const Yok = () => {
  const m = useDil();
  const s = useSayfa().yok;
  const tr = m.dil === "tr";
  useEffect(() => {
    // arama motorları bu sayfayı dizine eklemesin
    const meta = document.createElement("meta");
    meta.name = "robots"; meta.content = "noindex";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  const ogeler = useMemo(() => ARACLAR.filter((a) => a.yol && !a.cizgi).slice(0, 18).map((a) => ({
    anahtar: a.ad, sinif: "fk-kare",
    icerik: <svg viewBox={a.kutu} aria-hidden="true"><path d={a.yol} fill={a.renk} /></svg>,
  })), []);
  return (
    <section className="yk a-yk" aria-labelledby="yk-baslik">
      <FizikKutu ogeler={ogeler} className="yk-kutu" tavan={false} gecikme={400} />
      <div className="yk-ic">
        <p className="a-yk-ust">{tr ? "Hata 404" : "Error 404"}</p>
        <KinetikAd metin="404" className="yk-dev" />
        <h1 id="yk-baslik">{s.baslik}</h1>
        <p className="a-yk-metin">{s.metin}</p>
        <div className="a-yk-eylem">
          <Link to={dilYolu(m.dil)} className="a-btn">{s.ana}</Link>
          <Link to={dilYolu(m.dil, "/work")} className="a-bag">{tr ? "Projelere bakın" : "See the work"} <span className="ok" aria-hidden="true">›</span></Link>
        </div>
      </div>
    </section>
  );
};

export default Yok;
