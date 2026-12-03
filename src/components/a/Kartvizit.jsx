import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ILETISIM } from "@/content/site";
import { QR } from "@/content/kartvizitQr";
import { useKopyala } from "@/components/Ortak";
import "@/styles/a-kartvizit.css";

// Dijital kartvizit: gerçek bir kartvizit oranında (85 × 55 mm) iki yüzlü TERMİNAL kartı.
// e_ logosundaki imlecin devamı: ön yüzde "whoami" yazılır, ad ve unvan belirir, alt satırda mavi imleç yanıp söner;
// altta ince çizginin altında şehir ve site. Arka yüzde "contact --list" çıktısı (e-posta, web, LinkedIn, GitHub,
// Instagram) ve siteye giden QR. Gradyan yok; tek vurgu rengi mavi. Karta dokununca döner, imleçle hafif eğilir.
// Altında "Rehbere ekle" (vCard), "Paylaş" ve "Çevir". Esc, arka plan ya da kapat düğmesi kapatır; odak geri döner.
const M = motion;
const SITE = "https://emirhanerdal.com";
const METIN = {
  en: { baslik: "Business card", cevir: "Turn over", on: "Front", rehber: "Add to contacts", paylas: "Share", kopyalandi: "Link copied",
    kapat: "Close", ipucu: "Tap the card to turn it over" },
  tr: { baslik: "Kartvizit", cevir: "Arkasını çevir", on: "Önüne çevir", rehber: "Rehbere ekle", paylas: "Paylaş", kopyalandi: "Bağlantı kopyalandı",
    kapat: "Kapat", ipucu: "Çevirmek için karta dokunun" },
};
const Ikon = ({ d }) => <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>;
const REHBER = "M8 8.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2zM3 13.5c.5-2.4 2.5-3.8 5-3.8s4.5 1.4 5 3.8";
const PAYLAS = "M8 10V2.5M5 5.2L8 2.3l3 2.9M4.5 7.5H3.8a1.3 1.3 0 0 0-1.3 1.3v4.4a1.3 1.3 0 0 0 1.3 1.3h8.4a1.3 1.3 0 0 0 1.3-1.3V8.8a1.3 1.3 0 0 0-1.3-1.3h-.7";
const DON = "M2.8 8a5.2 5.2 0 0 1 9.1-3.4M13.2 8a5.2 5.2 0 0 1-9.1 3.4M12.2 2.2v2.6H9.6M3.8 13.8v-2.6h2.6";

// durağan e_ işareti (menüdeki logonun yanıp sönmeyen hâli)
const Isaret = () => (
  <svg className="a-kv-isaret" viewBox="0 0 26 18" aria-hidden="true">
    <path className="e" d="M2.6 9.2H13.8A5.6 5.6 0 1 0 12.5 12.8" />
    <rect className="imlec" x="17" y="12.9" width="7.4" height="2.5" rx="0.7" />
  </svg>
);
const Ust = () => <div className="a-kv-ust-satir"><span>emirhan@erdal: ~</span><Isaret /></div>;
const Komut = ({ children }) => <p className="a-kv-komut"><b>~ $</b> {children}</p>;

const Kartvizit = ({ m, onKapat }) => {
  const t = METIN[m.dil] || METIN.en;
  const azalt = useReducedMotion();
  const [arka, setArka] = useState(false);
  const [kopyalandi, kopyala] = useKopyala();
  const kapatBtn = useRef(null);
  const egim = useRef(null);
  useEffect(() => {
    const onceki = document.activeElement;
    kapatBtn.current?.focus({ preventScroll: true });
    const f = (e) => { if (e.key === "Escape") onKapat(); };
    window.addEventListener("keydown", f);
    return () => { window.removeEventListener("keydown", f); if (onceki instanceof HTMLElement) onceki.focus({ preventScroll: true }); };
  }, [onKapat]);

  const egil = (e) => {
    const el = egim.current;
    if (!el || e.pointerType !== "mouse" || azalt) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
    el.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  };
  const birak = () => { egim.current?.style.setProperty("--ry", "0deg"); egim.current?.style.setProperty("--rx", "0deg"); };
  const cevir = (e) => { if (!e.target.closest("a")) setArka((a) => !a); };
  const paylas = async () => {
    if (navigator.share) { try { await navigator.share({ title: "Emirhan Erdal", text: m.hero.etiket, url: SITE }); } catch { /* vazgeçildi */ } return; }
    kopyala(SITE);
  };

  // [terminaldeki anahtar, görünen değer, bağlantı]
  const baglar = [
    ["email", ILETISIM.eposta, `mailto:${ILETISIM.eposta}`],
    ["web", "emirhanerdal.com", SITE],
    ["linkedin", "in/emirhanerdal", ILETISIM.linkedin],
    ["github", "EmirhanErdal", ILETISIM.github],
    ["instagram", "@emiranerdal", ILETISIM.instagram],
  ];

  return (
    <M.div className="a-kv-kap" role="dialog" aria-modal="true" aria-labelledby="a-kv-baslik"
      initial={azalt ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.18 } }}>
      <button type="button" className="a-kv-perde" tabIndex={-1} aria-hidden="true" onClick={onKapat} />
      <M.div className="a-kv-ic" initial={azalt ? false : { opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.16 } }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
        <div className="a-kv-ust">
          <h2 id="a-kv-baslik">{t.baslik}</h2>
          <button ref={kapatBtn} type="button" className="a-kv-kapat" aria-label={t.kapat} onClick={onKapat}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
          </button>
        </div>

        <div className="a-kv-sahne" onPointerMove={egil} onPointerLeave={birak}>
          <div ref={egim} className="a-kv-egim">
            <div className={`a-kv-kart${arka ? " arka" : ""}`} onClick={cevir}>
              <section className="a-kv-yuz on" aria-hidden={arka} inert={arka}>
                <Ust />
                <div>
                  <Komut><span className="yaz" style={{ "--n": 6 }}>whoami</span></Komut>
                  <p className="a-kv-ad">Emirhan Erdal</p>
                  <p className="a-kv-unvan">{m.hero.etiket}</p>
                  <p className="a-kv-komut son"><b>~ $</b> <i className="a-kv-imlec" /></p>
                </div>
                <div className="a-kv-alt"><span>{m.hero.konum}</span><span>emirhanerdal.com</span></div>
              </section>
              <section className="a-kv-yuz arka" aria-hidden={!arka} inert={!arka}>
                <Ust />
                <div className="a-kv-arka-alt">
                  <div>
                    <Komut>contact --list</Komut>
                    <ul className="a-kv-liste">
                      {baglar.map(([k, gorunen, href]) => (
                        <li key={k}><span>{k}</span>
                          <a href={href} aria-label={`${k}: ${gorunen}`} {...(href.startsWith("mailto") ? {} : { target: "_blank", rel: "noopener" })}>{gorunen}</a></li>
                      ))}
                    </ul>
                  </div>
                  <figure className="a-kv-qr">
                    <svg viewBox={`-1 -1 ${QR.n + 2} ${QR.n + 2}`} role="img" aria-label={`QR: ${SITE}`} shapeRendering="crispEdges"><path d={QR.yol} /></svg>
                  </figure>
                </div>
              </section>
            </div>
          </div>
        </div>

        <p className="a-kv-ipucu" aria-hidden="true">{t.ipucu}</p>
        <div className="a-kv-eylem">
          <a className="a-kv-btn ana" href={ILETISIM.vcf} download="emirhan-erdal.vcf"><Ikon d={REHBER} />{t.rehber}</a>
          <button type="button" className="a-kv-btn" onClick={paylas}><Ikon d={PAYLAS} />{kopyalandi ? t.kopyalandi : t.paylas}</button>
          <button type="button" className="a-kv-btn" onClick={() => setArka((a) => !a)} aria-pressed={arka}><Ikon d={DON} />{arka ? t.on : t.cevir}</button>
        </div>
        <span className="a-gizli" aria-live="polite">{kopyalandi ? t.kopyalandi : ""}</span>
      </M.div>
    </M.div>
  );
};

export default Kartvizit;
