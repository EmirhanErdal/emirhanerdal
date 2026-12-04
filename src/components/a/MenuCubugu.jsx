import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useDil, useSayfa, dilYolu, otekiDil } from "@/dil";
import { ILETISIM } from "@/content/site";
import { useKopyala } from "@/components/Ortak";
import { useIstemci } from "@/hooks/useIstemci";
import { kaydir } from "@/components/a/parcalar";
import { temaYap } from "@/components/a/efektler";
import Kartvizit from "@/components/a/Kartvizit";
import { KARTVIZIT_OLAYI } from "@/components/a/kartvizitAc";
import "@/styles/a-menu.css";

// Menü: macOS menü çubuğu. Solda e_ logosu (Mac'teki elma menüsünün yeri: dijital kartvizit,
// özgeçmiş, e-posta, bağlantılar, koyu görünüm), kalın ad, sayfalar (Projeler doğrudan /work sayfasına gider; açılır proje menüsü yok).
// Sağda dil ve İstanbul saati. Gerçek macOS gibi altındaki zemine göre açık ya da koyu olur. Bir menü açıkken
// başka bir başlığın üstüne gelmek o menüyü açar; ok tuşları, Esc ve Tab çalışır. Dar ekranda sağda bir menü düğmesi
// bütün sayfaları açar.
const M = motion;

const METIN = {
  en: { hakkinda: "Business card", kopyala: "Copy email", kopyalandi: "Copied", koyu: "Dark appearance", ana: "Home", menu: "Menu",
    konum: "Location", alanlar: "Focus", projeler: "Projects", durum: "Status", ozgecmis: "Résumé…", iletisim: "Get in touch", kapat: "Close", ozgecmisPdf: "Résumé (PDF)" },
  tr: { hakkinda: "Kartvizit", kopyala: "E-postayı kopyala", kopyalandi: "Kopyalandı", koyu: "Koyu görünüm", ana: "Ana sayfa", menu: "Menü",
    konum: "Konum", alanlar: "Alanlar", projeler: "Projeler", durum: "Durum", ozgecmis: "Özgeçmiş…", iletisim: "İletişime geç", kapat: "Kapat", ozgecmisPdf: "Özgeçmiş (PDF)" },
};

// e_ logosu: açılışta imleç iki kez yanıp söner, sonra "e" yazılır (bir anlık sinyal bozulmasıyla) ve imleç sağa geçer
export const Logo = ({ className = "" }) => (
  <svg className={`a-mc-logo ${className}`} viewBox="0 0 26 18" aria-hidden="true">
    <path className="e" d="M2.6 9.2H13.8A5.6 5.6 0 1 0 12.5 12.8" />
    <rect className="imlec" x="17" y="12.9" width="7.4" height="2.5" rx="0.7" />
  </svg>
);

const useSaat = (dil) => {
  // empty on the prerendered page and during hydration (build time ≠ visit time), real time right after mount
  const istemci = useIstemci();
  const [t, setT] = useState(() => new Date());
  useEffect(() => { const z = setInterval(() => setT(new Date()), 10000); return () => clearInterval(z); }, []);
  if (!istemci) return { tam: "", kisa: "" };
  const p =Object.fromEntries(new Intl.DateTimeFormat(dil === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(t).map((x) => [x.type, x.value]));
  return { tam: `${p.weekday} ${p.day} ${p.month}  ${p.hour}:${p.minute}`, kisa: `${p.hour}:${p.minute}` };
};

// altındaki zemin koyu mu (çubuğun hemen altındaki ilk opak arka plan)
const zeminKoyuMu = (cubuk) => {
  const y = cubuk.getBoundingClientRect().height + 2;
  for (const el of document.elementsFromPoint(window.innerWidth / 2, y)) {
    if (cubuk.contains(el)) continue;
    let e = el;
    while (e && e !== document.documentElement) {
      const c = getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
      if (c && (c[3] === undefined || Number(c[3]) > 0.5)) {
        const [r, g, b] = c.map(Number);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b < 110;
      }
      e = e.parentElement;
    }
    break;
  }
  return document.documentElement.dataset.tema === "koyu";
};

const Liste = ({ id, children, onKapat, sag }) => {
  const ref = useRef(null);
  useLayoutEffect(() => { ref.current?.querySelector("[role=menuitem]")?.focus({ preventScroll: true }); }, []);
  const tus = (e) => {
    const ogeler = [...ref.current.querySelectorAll("[role=menuitem]")];
    const i = ogeler.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); ogeler[(i + 1) % ogeler.length]?.focus(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); ogeler[(i - 1 + ogeler.length) % ogeler.length]?.focus(); }
    else if (e.key === "Tab") onKapat(false);
  };
  return (
    <M.div ref={ref} id={id} role="menu" className={`a-mc-liste${sag ? " sag" : ""}`} onKeyDown={tus}
      initial={{ opacity: 0, y: -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.12 }}>
      {children}
    </M.div>
  );
};

const MenuCubugu = () => {
  const m = useDil();
  const s = useSayfa();
  const tr = m.dil === "tr";
  const t = METIN[m.dil] || METIN.en;
  const { pathname } = useLocation();
  const [acik, setAcik] = useState(null);
  const [hakkinda, setHakkinda] = useState(false);
  const [koyu, setKoyu] = useState(false);
  const [zemin, setZemin] = useState(false);
  const [kopyalandi, kopyala] = useKopyala();
  const cubuk = useRef(null);
  const logo = useRef(null);
  const saat = useSaat(m.dil);
  const [onceki, setOnceki] = useState(pathname);
  if (onceki !== pathname) { setOnceki(pathname); setAcik(null); }
  const hkKapat = useCallback(() => setHakkinda(false), []);
  // kartvizit her yerden açılabilir (iletişim kartı, alt bilgi, terminal): kartvizitAc() bu olayı yollar
  useEffect(() => {
    const ac = () => { setAcik(null); setHakkinda(true); };
    window.addEventListener(KARTVIZIT_OLAYI, ac);
    return () => window.removeEventListener(KARTVIZIT_OLAYI, ac);
  }, []);

  const linkler = [["/work", s.menu.work], ["/about", s.menu.about], ["/lab", s.menu.lab], ["/resume", s.menu.resume]];
  const dilYol = (k) => (m.dil === k ? pathname : otekiDil(m.dil, pathname));

  // kapatma: dışarı tıklama, Esc (odak başlığa döner)
  useEffect(() => {
    if (!acik) return undefined;
    const d = (e) => { if (!cubuk.current?.contains(e.target)) setAcik(null); };
    const k = (e) => { if (e.key === "Escape") { const a = acik; setAcik(null); cubuk.current?.querySelector(`[data-menu="${a}"]`)?.focus(); } };
    document.addEventListener("pointerdown", d);
    window.addEventListener("keydown", k);
    return () => { document.removeEventListener("pointerdown", d); window.removeEventListener("keydown", k); };
  }, [acik]);

  // tema (terminal de değiştirebilir) ve altındaki zemin
  useEffect(() => {
    const kok = document.documentElement;
    let kare = 0;
    const olc = () => { kare = 0; setKoyu(kok.dataset.tema === "koyu"); if (cubuk.current) setZemin(zeminKoyuMu(cubuk.current)); };
    const f = () => { if (!kare) kare = requestAnimationFrame(olc); };
    const mo = new MutationObserver(f);
    mo.observe(kok, { attributes: true, attributeFilter: ["data-tema"] });
    olc();
    const z = setTimeout(olc, 400);
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => { mo.disconnect(); clearTimeout(z); cancelAnimationFrame(kare); window.removeEventListener("scroll", f); window.removeEventListener("resize", f); };
  }, [pathname]);

  const baslik = (ad, etiket, ek = {}) => ({
    "data-menu": ad, "aria-haspopup": "menu", "aria-expanded": acik === ad, "aria-controls": `a-mc-${ad}`,
    className: `a-mc-baslik${acik === ad ? " acik" : ""}${ek.sinif ? ` ${ek.sinif}` : ""}`,
    onClick: () => setAcik((a) => (a === ad ? null : ad)),
    onPointerEnter: (e) => { if (e.pointerType === "mouse" && acik && acik !== ad) setAcik(ad); },
    onKeyDown: (e) => { if (e.key === "ArrowDown") { e.preventDefault(); setAcik(ad); } },
    "aria-label": etiket,
  });
  const oge = (icerik, ozellik) => <a role="menuitem" tabIndex={-1} {...ozellik}>{icerik}</a>;
  const sistemOgeleri = (
    <>
      <button type="button" role="menuitem" tabIndex={-1} onClick={() => { setAcik(null); setHakkinda(true); }}><span>{t.hakkinda}</span></button>
      <hr />
      {oge(<><span>{t.ozgecmisPdf}</span><small>PDF</small></>, { href: tr ? ILETISIM.cvTr : ILETISIM.cv, target: "_blank", rel: "noopener", onClick: () => setAcik(null) })}
      <button type="button" role="menuitem" tabIndex={-1} onClick={() => { kopyala(ILETISIM.eposta); setTimeout(() => setAcik(null), 700); }}>
        <span>{kopyalandi ? t.kopyalandi : t.kopyala}</span><small>{kopyalandi ? "✓" : ILETISIM.eposta}</small>
      </button>
      {oge(<><span>LinkedIn</span><small>↗</small></>, { href: ILETISIM.linkedin, target: "_blank", rel: "noopener", onClick: () => setAcik(null) })}
      {oge(<><span>GitHub</span><small>↗</small></>, { href: ILETISIM.github, target: "_blank", rel: "noopener", onClick: () => setAcik(null) })}
      {oge(<><span>Instagram</span><small>↗</small></>, { href: ILETISIM.instagram, target: "_blank", rel: "noopener", onClick: () => setAcik(null) })}
      <hr />
      <button type="button" role="menuitemcheckbox" aria-checked={koyu} tabIndex={-1} onClick={() => { temaYap(!koyu); setAcik(null); }}>
        <span>{t.koyu}</span>
        <small className="a-mc-tik" aria-hidden="true">{koyu ? "✓" : ""}</small>
      </button>
    </>
  );

  return (
    <>
      <div className="a-mc-bosluk" aria-hidden="true" />
      <header ref={cubuk} className={`a-mc${zemin ? " koyu-zemin" : ""}${acik ? " menu-acik" : ""}`}>
        <div className="a-mc-ic">
          <span className="a-mc-grup">
            <button ref={logo} type="button" {...baslik("sistem", t.hakkinda, { sinif: "a-mc-logo-btn" })}><Logo /></button>
            <AnimatePresence>
              {acik === "sistem" ? <Liste id="a-mc-sistem" onKapat={() => setAcik(null)}>{sistemOgeleri}</Liste> : null}
            </AnimatePresence>
          </span>
          <Link to={dilYolu(m.dil)} className="a-mc-ad">Emirhan Erdal</Link>
          <nav className="a-mc-nav" aria-label={tr ? "Ana menü" : "Main"}>
            {linkler.map(([y, ad]) => <NavLink key={y} to={dilYolu(m.dil, y)} className="a-mc-baslik" onPointerEnter={() => { if (acik) setAcik(null); }}>{ad}</NavLink>)}
            <a href="#contact" className="a-mc-baslik" onClick={(e) => { e.preventDefault(); kaydir("#contact"); }}>{m.nav.contact}</a>
          </nav>
          <div className="a-mc-sag">
            <span className="a-mc-dil">
              {["en", "tr"].map((k) => <Link key={k} to={dilYol(k)} className={m.dil === k ? "secili" : ""} hrefLang={k} aria-current={m.dil === k ? "true" : undefined}>{k.toUpperCase()}</Link>)}
            </span>
            <time className="a-mc-saat" aria-label={`${m.saat} ${saat.kisa}`}><span className="uzun">{m.saat}&nbsp;&nbsp;{saat.tam}</span><span className="kisa">{saat.kisa}</span></time>
            <span className="a-mc-grup a-mc-mobil">
              <button type="button" {...baslik("mobil", t.menu, { sinif: "a-mc-hamburger" })}><i aria-hidden="true" /></button>
              <AnimatePresence>
                {acik === "mobil" ? (
                  <Liste id="a-mc-mobil" sag onKapat={() => setAcik(null)}>
                    {[["/", t.ana], ...linkler].map(([y, ad]) => <Link key={y} role="menuitem" tabIndex={-1} to={dilYolu(m.dil, y)} className="buyuk"><span>{ad}</span></Link>)}
                    <a role="menuitem" tabIndex={-1} href="#contact" className="buyuk" onClick={(e) => { e.preventDefault(); setAcik(null); kaydir("#contact"); }}><span>{m.nav.contact}</span></a>
                    <hr />
                    <Link role="menuitem" tabIndex={-1} to={dilYol(tr ? "en" : "tr")} hrefLang={tr ? "en" : "tr"}><span>{tr ? "English" : "Türkçe"}</span><small>{tr ? "EN" : "TR"}</small></Link>
                  </Liste>
                ) : null}
              </AnimatePresence>
            </span>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {hakkinda ? <Kartvizit key="kv" m={m} onKapat={hkKapat} /> : null}
      </AnimatePresence>
    </>
  );
};

export default MenuCubugu;
