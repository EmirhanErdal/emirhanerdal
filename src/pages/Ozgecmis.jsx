import React, { useEffect, useRef } from "react";
import { useDil, useSayfa } from "@/dil";
import { ILETISIM } from "@/content/site";
import { CV, CV_ILETISIM } from "@/content/ozgecmis";
import { BuyukBaslik } from "@/components/a/parcalar";
import "@/styles/a-sayfalar.css";
import "@/styles/a-ozgecmis.css";

// Özgeçmiş: büyük başlık, PDF indir ve yazdır; altında gri sahnede A4 kâğıt. Kâğıt yurt dışı başvurularına göre
// kuruldu: tek sütun okuma sırası (ATS'ler doğru okur), gerçek metin, standart başlıklar, tek vurgu rengi. Solda dar
// başlık sütunu, sağda içerik; sayfa yazdırılınca ya da tools/cv-pdf.mjs ile PDF'e basılınca A4'e tam oturur.
// Telefon yalnız PDF üretiminde (?pdf=1) görünür; sitede gösterilmez.
const METIN = {
  en: { baslik: "My résumé.\n*On* *one* *page.*", alt: "Read it here, print it, or take the PDF with you." },
  tr: { baslik: "Özgeçmişim.\n*Tek* *sayfada.*", alt: "Burada okuyun, yazdırın ya da PDF olarak yanınıza alın." },
};
const IndirOk = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10" /></svg>;
// *kalın* işaretli metni <b> ile basar
const K = ({ m }) => m.split(/(\*[^*]+\*)/g).map((p, i) => (p.startsWith("*") && p.endsWith("*") ? <b key={i}>{p.slice(1, -1)}</b> : p));
const pdfModu = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("pdf");
// Fotoğraflı PDF (LinkedIn ve başvurular için): ?pdf=1&foto=1; sitede gösterilmez.
const fotoModu = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("foto");

const Ozgecmis = () => {
  const m = useDil();
  const s = useSayfa().ozgecmis;
  const d = m.dil;
  const c = CV[d] || CV.en;
  const pdf = pdfModu();
  const kagit = useRef(null);
  useEffect(() => {
    if (!pdf) return undefined;
    const onceki = document.title;
    document.title = d === "tr" ? "Emirhan Erdal – Özgeçmiş" : "Emirhan Erdal – Résumé";
    document.documentElement.classList.add("cv-pdf");
    return () => { document.title = onceki; document.documentElement.classList.remove("cv-pdf"); };
  }, [pdf, d]);
  const egil = (e) => {
    const el = kagit.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 2}deg`);
    el.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 1.4}deg`);
  };
  const birak = () => { kagit.current?.style.setProperty("--ry", "0deg"); kagit.current?.style.setProperty("--rx", "0deg"); };
  const pdfYolu = d === "tr" ? ILETISIM.cvTr : ILETISIM.cv;

  return (
    <div className="a-sy oz a-oz">
      <BuyukBaslik as="h1" id="a-oz-baslik" ust={s.etiket} baslik={METIN[d].baslik} alt={METIN[d].alt} className="a-sy-bas a-oz-bb">
        <div className="a-oz-dugmeler">
          <a href={pdfYolu} download className="a-btn">{s.indir} <IndirOk /></a>
          <button type="button" className="a-btn cizgi" onClick={() => window.print()}>{s.yazdir}</button>
        </div>
      </BuyukBaslik>

      <div className="cv-sahne" onPointerMove={egil} onPointerLeave={birak}>
        <article ref={kagit} className="cv" lang={d} aria-label={d === "tr" ? "Özgeçmiş" : "Résumé"}>
          {pdf && fotoModu() ? (
            // fotoğraflı PDF: solda büyük portre, sağda üst bilgi + özet; portre ikisinin toplam yüksekliğini kaplar
            <div className="cv-ust">
              <div className="cv-foto-kap"><img className="cv-foto" src="/cv/foto.jpg" alt="Emirhan Erdal" /></div>
              <div className="cv-ust-sag">
                <CvBas c={c} pdf={pdf} />
                <section className="cv-ozet-blok">
                  <h3 className="cv-etiket">{c.basliklar.ozet}</h3>
                  <p className="cv-ozet"><K m={c.ozet} /></p>
                </section>
              </div>
            </div>
          ) : (
            <>
              <CvBas c={c} pdf={pdf} />
              <section className="cv-blok">
                <h3 className="cv-etiket">{c.basliklar.ozet}</h3>
                <p className="cv-ozet"><K m={c.ozet} /></p>
              </section>
            </>
          )}

          <section className="cv-blok">
            <h3 className="cv-etiket">{c.basliklar.deneyim}</h3>
            <div className="cv-liste">
              {c.deneyim.map((x) => (
                <div key={x.yer + x.tarih} className={`cv-oge${x.kisa ? " kisa" : ""}`}>
                  <div className="cv-satir">
                    <h4><b>{x.rol}</b><span className="cv-ayrac"> · </span><span className="cv-yer">{x.yer}</span>{x.not ? <span className="cv-not"> — {x.not}</span> : null}</h4>
                    <span className="cv-tarih">{x.tarih}</span>
                  </div>
                  {x.maddeler ? <ul className="cv-madde">{x.maddeler.map((t) => <li key={t}><K m={t} /></li>)}</ul> : null}
                </div>
              ))}
            </div>
          </section>

          <section className="cv-blok">
            <h3 className="cv-etiket">{c.basliklar.projeler}</h3>
            <div className="cv-liste">
              {c.projeler.map((x) => (
                <div key={x.ad} className="cv-oge">
                  <div className="cv-satir">
                    <h4><b>{x.ad}</b><span className="cv-tanim"> — {x.tanim}</span></h4>
                    <a className="cv-bag" href={x.bag[1]}>{x.bag[0]}</a>
                  </div>
                  <p className="cv-yigin">{x.yigin}</p>
                  <ul className="cv-madde">{x.maddeler.map((t) => <li key={t}><K m={t} /></li>)}</ul>
                </div>
              ))}
            </div>
          </section>

          <section className="cv-blok">
            <h3 className="cv-etiket">{c.basliklar.beceriler}</h3>
            <dl className="cv-beceri">
              {c.beceriler.map(([g, l]) => <div key={g}><dt>{g}</dt><dd>{l}</dd></div>)}
            </dl>
          </section>

          <section className="cv-blok">
            <h3 className="cv-etiket">{c.basliklar.egitim}</h3>
            <div className="cv-satir">
              <h4><b>{c.egitim.ad}</b><span className="cv-ayrac"> · </span><span className="cv-yer">{c.egitim.yer}</span><span className="cv-not"> — {c.egitim.not}</span></h4>
              <span className="cv-tarih">{c.egitim.tarih}</span>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};

export default Ozgecmis;

function CvBas({ c, pdf }) {
  return (
    <header className="cv-bas">
      <div className="cv-kim">
        <h2 className="cv-ad">Emirhan Erdal</h2>
        <p className="cv-unvan">{c.unvan}</p>
        <p className="cv-konum">{c.konum}</p>
      </div>
      <ul className="cv-iletisim">
        <li><a href={`mailto:${CV_ILETISIM.eposta}`}>{CV_ILETISIM.eposta}</a></li>
        {pdf ? <li><a href={CV_ILETISIM.telefonHref}>{CV_ILETISIM.telefon}</a></li> : null}
        {[CV_ILETISIM.site, CV_ILETISIM.linkedin, CV_ILETISIM.github].map(([g, h]) => <li key={h}><a href={h}>{g}</a></li>)}
      </ul>
    </header>
  );
}
