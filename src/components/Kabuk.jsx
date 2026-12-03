import React, { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useDil, useSayfa, dilYolu } from "@/dil";
import { ILETISIM, ISLER } from "@/content/site";
import { IstanbulSaati, OkCapraz, OkSag, useKopyala } from "@/components/Ortak";
import { useImlec, useGorun } from "@/components/a/parcalar";
import MenuCubugu, { Logo } from "@/components/a/MenuCubugu";
import { siGithub, siInstagram } from "simple-icons";
import { kartvizitAc } from "@/components/a/kartvizitAc";

const M = motion;

// Menü: macOS menü çubuğu (components/a/MenuCubugu.jsx).
export const Ust = MenuCubugu;

// Her sayfanın sonu. Önce iletişim: koyu, büyük bir kart. İmleç gezindikçe altındaki ızgara ve ışık aydınlanır,
// başlık kelime kelime yükselir, "fazlasını" kelimesinin üstünden gümüş bir ışık geçer. E-posta düğmesi imlece doğru
// hafifçe çekilir (mıknatıs); adres tek dokunuşla kopyalanır. Altında üç bağlantı kartı. Sonra alt bilgi: logo,
// kısa tanım, sütunlar, canlı durum ve en altta imleçle aydınlanan, harfleri tam görünen dev bir imza.
const BASLIK = {
  tr: [["Birlikte"], ["çok"], ["daha"], ["fazlasını", 1], ["yapalım."]],
  en: [["Let's"], ["do"], ["much"], ["more", 1], ["together."]],
};
// iletişim kartındaki uygulama ikonları (LinkedIn simple-icons'ta yok, elle çizildi)
const LINKEDIN = "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45z";
const KART = "M4.5 5.5h15A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V7a1.5 1.5 0 0 1 1.5-1.5zM6.5 14.5h6M6.5 11.5h3.5M15.5 9v.01";
const UygIkon = ({ yol, renk, cizgi }) => (
  <span className="a-cta-uyg" style={{ "--u": renk }} aria-hidden="true">
    <svg viewBox="0 0 24 24">{cizgi ? <path d={yol} className="cizgi" /> : <path d={yol} />}</svg>
  </span>
);
const Miknatis = ({ className, children, ...ek }) => {
  const ref = useRef(null);
  const hareket = (e) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--tx", `${((e.clientX - (r.left + r.width / 2)) * 0.28).toFixed(1)}px`);
    el.style.setProperty("--ty", `${((e.clientY - (r.top + r.height / 2)) * 0.36).toFixed(1)}px`);
  };
  const birak = () => { ref.current?.style.setProperty("--tx", "0px"); ref.current?.style.setProperty("--ty", "0px"); };
  return <a ref={ref} className={`a-mik ${className}`} onPointerMove={hareket} onPointerLeave={birak} {...ek}><span>{children}</span></a>;
};

export const Alt = () => {
  const m = useDil();
  const s = useSayfa();
  const tr = m.dil === "tr";
  const [kopyalandi, kopyala] = useKopyala();
  const kart = useRef(null);
  const imza = useRef(null);
  useImlec(kart);
  useImlec(imza);
  const [bas, gorundu] = useGorun(0.3);
  const azalt = useReducedMotion();
  const yukari = () => window.scrollTo({ top: 0, behavior: azalt ? "auto" : "smooth" });
  const baglar = [
    { href: ILETISIM.linkedin, ad: "LinkedIn", alt: "in/emirhanerdal", ikon: <UygIkon yol={LINKEDIN} renk="#0a66c2" /> },
    { href: ILETISIM.github, ad: "GitHub", alt: "EmirhanErdal", ikon: <UygIkon yol={siGithub.path} renk="#24292f" /> },
    { href: ILETISIM.instagram, ad: "Instagram", alt: "@emiranerdal", ikon: <UygIkon yol={siInstagram.path} renk="#e4405f" /> },
    { tikla: kartvizitAc, ad: tr ? "Kartvizit" : "Business card", alt: tr ? "Rehbere ekle" : "Save contact", ikon: <UygIkon yol={KART} renk="#48484a" cizgi /> },
  ];
  return (
    <>
      <section id="contact" className="a-cta" aria-labelledby="a-cta-baslik">
        <div ref={kart} className={`a-cta-kart${gorundu ? " gorundu" : ""}`}>
          <span className="a-cta-izgara" aria-hidden="true" />
          <span className="a-cta-isik" aria-hidden="true" />
          <div ref={bas} className="a-cta-ic">
            <p className="a-cta-durum"><i aria-hidden="true" />{m.durum}<span aria-hidden="true">·</span>{m.saat} <IstanbulSaati /></p>
            <h2 id="a-cta-baslik" className="a-cta-baslik" aria-label={BASLIK[m.dil].map(([k]) => k).join(" ").replace(" .", ".")}>
              {BASLIK[m.dil].map(([k, vurgu], i) => (
                <span key={i} className={`a-cta-kelime${k === "." ? " nokta" : ""}`} aria-hidden="true">
                  <span className={vurgu ? "vurgu" : undefined} style={{ "--k": i }}>{k}</span>
                </span>
              ))}
            </h2>
            <p className="a-cta-metin">{m.contact.metin}</p>
            <div className="a-cta-eylem">
              <Miknatis href={`mailto:${ILETISIM.eposta}`} className="a-cta-btn">{tr ? "E-posta gönderin" : "Email me"}<OkSag /></Miknatis>
              <button type="button" className={`a-cta-kopya${kopyalandi ? " tamam" : ""}`} onClick={() => kopyala(ILETISIM.eposta)} aria-label={tr ? "E-posta adresini kopyala" : "Copy email address"}>
                <span className="a-cta-adres">{ILETISIM.eposta}</span>
                <span className="a-cta-kopya-ikon" aria-hidden="true">
                  <svg viewBox="0 0 16 16" className="kopya"><rect x="5" y="5" width="8.5" height="8.5" rx="2" /><path d="M10.5 3.2V3a1.5 1.5 0 0 0-1.5-1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.2" /></svg>
                  <svg viewBox="0 0 16 16" className="tik"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
                </span>
                <span className="a-gizli" aria-live="polite">{kopyalandi ? m.hero.kopyalandi : ""}</span>
              </button>
            </div>
          </div>
          <ul className="a-cta-baglar">
            {baglar.map((b, i) => {
              const ic = <>{b.ikon}<small>{b.ad}</small><span>{b.alt}</span><OkCapraz /></>;
              return (
                <li key={b.ad} style={{ "--k": i }}>
                  {b.tikla ? <a href="#kartvizit" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); b.tikla(); }}>{ic}</a> : <a href={b.href} target="_blank" rel="noopener">{ic}</a>}
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <footer className="a-alt">
        <div className="a-alt-ic">
          <div className="a-alt-ust">
            <Link to={dilYolu(m.dil)} className="a-alt-logo" aria-label="Emirhan Erdal">
              <Logo className="a-alt-e" />
              <span>Emirhan Erdal<small>{m.hero.etiket}</small></span>
            </Link>
            <p className="a-alt-not">{m.hero.metin}</p>
            <button type="button" className="a-alt-yukari" onClick={yukari}>
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M4 7l4-4 4 4" /></svg>{tr ? "Başa dön" : "Back to top"}
            </button>
          </div>
          <div className="a-alt-sutunlar">
            <nav aria-label={tr ? "Sayfalar" : "Pages"}>
              <h4>{tr ? "Sayfalar" : "Pages"}</h4>
              <Link to={dilYolu(m.dil)}>{tr ? "Ana sayfa" : "Home"}</Link>
              {[["/work", s.menu.work], ["/about", s.menu.about], ["/lab", s.menu.lab], ["/resume", s.menu.resume]].map(([y, ad]) => <Link key={y} to={dilYolu(m.dil, y)}>{ad}</Link>)}
            </nav>
            <nav aria-label={s.menu.work} className="a-alt-isler">
              <h4>{s.menu.work}</h4>
              <div>{ISLER.filter((x) => x.slug !== "pc-audit").map((x) => <Link key={x.slug} to={dilYolu(m.dil, `/work/${x.slug}`)}>{x.ad}</Link>)}</div>
            </nav>
            <div>
              <h4>{tr ? "İletişim" : "Contact"}</h4>
              <a href={`mailto:${ILETISIM.eposta}`}>{ILETISIM.eposta}</a>
              <a href={ILETISIM.linkedin} target="_blank" rel="noopener">LinkedIn</a>
              <a href={ILETISIM.github} target="_blank" rel="noopener">GitHub</a>
              <a href={ILETISIM.instagram} target="_blank" rel="noopener">Instagram</a>
              <a href="#kartvizit" aria-haspopup="dialog" onClick={(e) => { e.preventDefault(); kartvizitAc(); }}>{tr ? "Kartvizit" : "Business card"}</a>
              <p>{m.hero.konum}</p>
            </div>
          </div>
          <div className="a-alt-son">
            <span>© 2026 Emirhan Erdal. {m.alt.yapim}</span>
            <span className="a-alt-canli"><i aria-hidden="true" />{m.durum} · {m.saat} <IstanbulSaati /></span>
          </div>
        </div>
        <div ref={imza} className="a-alt-imza" aria-hidden="true"><span>Emirhan Erdal</span></div>
      </footer>
    </>
  );
};

// dış bağlantı (oklu)
export const DisBag = ({ href, children, className = "" }) => (
  <a href={href} target="_blank" rel="noopener" className={className}>{children} <OkCapraz /></a>
);
