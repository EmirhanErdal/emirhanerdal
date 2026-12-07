import React, { useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { useDil } from "@/dil";
import { DENEYIM } from "@/content/site";
import { PROJELER } from "@/content/projeler";
import { Sayac, BuyukBaslik, Yuksel, useYanSira, YanIpucu } from "@/components/a/parcalar";
import Acilis from "@/components/a/Acilis";
import { Karolar } from "@/components/a/Isler";
import Yetkinlik from "@/components/a/Yetkinlik";
import "@/styles/a-ev.css";

// Ana sayfa, Apple dilinde. Sıra: açılış (canlı portre, MacBook ve iPhone) → işler (C·H·O, tourpigo, karolar) →
// hepsi (bütün projeler) → rakamlar → yetkinlik mimarisi → deneyim (kaydırdıkça akan sahne). Laboratuvar
// terminali /lab sayfasına taşındı (03.12.2026).
// İletişim ve alt bilgi her sayfada ortak (Kabuk). Rakam uydurulmaz: sayılar listeden hesaplanır ya da doğrulanmıştır
// (166 = tourpigo apps/erp+crm+agency page.tsx sayısı; 90 tablo ve 177 RLS kuralı = supabase/migrations, 02.12.2026).
const M = motion;

const FILM = PROJELER.filter((x) => x.tur === "film").length;

const METIN = {
  en: {
    rakam: {
      ust: "In numbers", baslik: "The work,\n*in* *numbers.*", alt: "Numbers from real work.",
      liste: [
        [String(PROJELER.length), "projects", "Websites, apps, desktop software and films.", "This site", "#0071e3"],
        ["166", "screens", "Across the ERP, the CRM and the agency panel, from design to code.", "Karbon · Hidrojen · Oksijen", "#4d8bff"],
        ["4", "apps, one database", "The ERP, the CRM, the agency panel and the booking site run on the same data.", "Karbon · Hidrojen · Oksijen", "#d23f66"],
        ["416", "pages in 13 languages", "Every one prerendered for speed and search.", "perabayt.com", "#5d8a00"],
        ["90", "database tables", "Guarded by 177 row-level security policies. One schema, four apps.", "tourpigo", "#ff7300"],
        [String(FILM), "films", "Brand, ad and launch films, from script to final cut.", "Films", "#8a6cff"],
      ],
    },
    dy: { ust: "Experience", baslik: "Where have I worked?\n*From* *internship* *to* *today.*", alt: "Four internships, then full-time since November 2024.", simdi: "Now", egitim: "Education", kaydir: "Swipe" },
  },
  tr: {
    rakam: {
      ust: "Rakamlarla", baslik: "Projeler,\n*rakamlarla.*", alt: "Gerçek işlerden rakamlar.",
      liste: [
        [String(PROJELER.length), "proje", "Siteler, uygulamalar, masaüstü yazılımları ve filmler.", "Bu site", "#0071e3"],
        ["166", "ekran", "ERP, CRM ve acente panelinde; tasarımdan koda.", "Karbon · Hidrojen · Oksijen", "#4d8bff"],
        ["4", "uygulama, tek veritabanı", "ERP, CRM, acente paneli ve satış sitesi aynı veriyle çalışıyor.", "Karbon · Hidrojen · Oksijen", "#d23f66"],
        ["416", "sayfa, 13 dilde", "Hız ve arama için hepsi önceden üretiliyor.", "perabayt.com", "#5d8a00"],
        ["90", "veritabanı tablosu", "177 satır düzeyi güvenlik kuralıyla korunuyor. Tek şema, dört uygulama.", "tourpigo", "#ff7300"],
        [String(FILM), "film", "Marka, reklam ve tanıtım filmleri; senaryodan son kurguya.", "Filmler", "#8a6cff"],
      ],
    },
    dy: { ust: "Deneyim", baslik: "Nerelerde çalıştım?\n*Stajdan* *bugüne.*", alt: "Dört staj, ardından Kasım 2024’ten beri tam zamanlı.", simdi: "Şimdi", egitim: "Eğitim", kaydir: "Kaydırın" },
  },
};

// ------------------------------------------------------------------ rakamlar: ferah, altı gerçek sayı
const Rakamlar = ({ d, t }) => (
  <section id="numbers" className="a-rk" aria-labelledby="a-rk-baslik">
    <BuyukBaslik id="a-rk-baslik" ust={t.ust} baslik={t.baslik} alt={t.alt} />
    <ul className="a-rk-izgara">
      {t.liste.map(([deger, birim, metin, kaynak, renk], i) => (
        <Yuksel as="li" key={birim} gecikme={(i % 3) * 0.1} className="a-rk-hucre" style={{ "--r": renk }}>
          <span className="a-rk-cizgi" aria-hidden="true" />
          <span className="a-rk-deger"><Sayac deger={deger} dil={d} /></span>
          <span className="a-rk-birim">{birim}</span>
          <span className="a-rk-metin">{metin}</span>
          <span className="a-rk-kaynak"><i aria-hidden="true" />{kaynak}</span>
        </Yuksel>
      ))}
    </ul>
  </section>
);

// ------------------------------------------------------------------ deneyim: yapışık sahne, kaydırdıkça akan yıllar
// Bölüm, durak sayısı kadar uzun; içindeki sahne ekrana yapışır. Kaydırdıkça yıl sayacı döner, şirket ve rol değişir,
// cümle kelime kelime aydınlanır (okumadan geçmek zor). Alttaki ray hem ilerlemeyi gösterir hem durağa atlatır.
const duraklar = (d, t) => {
  const eg = DENEYIM.egitim[d];
  return [
    { yil: eg.tarih.slice(0, 4), tarih: eg.tarih, yer: eg.yer, rol: t.egitim, cumle: eg.rol },
    ...[...DENEYIM[d]].reverse().map((k) => ({ yil: k.tarih.slice(0, 4), tarih: k.tarih, yer: k.yer, rol: k.rol, cumle: k.metin || k.rol, simdi: k.simdi })),
  ];
};

const Yil = ({ yil }) => (
  <span className="a-dy-yil" aria-label={yil}>
    {yil.split("").map((h, i) => (
      <span key={i} className="a-dy-hane" aria-hidden="true">
        <span className="a-dy-serit" style={{ "--d": Number(h), "--h": i }}>{"0123456789".split("").map((n) => <span key={n}>{n}</span>)}</span>
      </span>
    ))}
  </span>
);

const Cumle = ({ metin }) => {
  const k = metin.split(" ");
  return <span className="a-dy-cumle-ic" style={{ "--wn": k.length }}>{k.map((w, i) => <span key={i} style={{ "--w": i }}>{w} </span>)}</span>;
};

// telefonda deneyim: yapışık sahne yerine yana kaydırılan kartlar (sıradakinin kenarı görünür), altında "kaydırın"
// ipucu ve her durağa atlatan noktalar. İki görünüm de çizilir, CSS ekrana göre birini gizler (önceden çizimle uyumlu).
const DeneyimYan = ({ liste, t }) => {
  const ref = useRef(null);
  const { sira, kaydi, git } = useYanSira(ref);
  return (
    <div className="a-dy-yan">
      <ol ref={ref} className="a-dy-seritler">
        {liste.map((x) => (
          <li key={`${x.yer}-${x.yil}`} className="a-dy-yk">
            <span className="a-dy-yk-yil">{x.yil}</span>
            <p className="a-dy-tarih">{x.tarih}{x.simdi ? <b>{t.simdi}</b> : null}</p>
            <p className="a-dy-yer">{x.yer}</p>
            <h3 className="a-dy-rol">{x.rol}</h3>
            <p className="a-dy-yk-cumle">{x.cumle}</p>
          </li>
        ))}
      </ol>
      <YanIpucu className="a-dy-yan-ipucu" n={liste.length} sira={sira} kaydi={kaydi} git={git} yazi={t.kaydir} etiketler={liste.map((x) => `${x.yil} · ${x.yer}`)} />
    </div>
  );
};

const Deneyim = ({ d, t }) => {
  const azalt = useReducedMotion();
  const liste = duraklar(d, t);
  const n = liste.length;
  const kap = useRef(null);
  const sag = useRef(null);
  const dolgu = useRef([]);
  const [i, setI] = useState(0);
  const { scrollYProgress } = useScroll({ target: kap, offset: ["start start", "end end"] });
  // kaydırmaya bağlı her şey doğrudan yazılır (geçiş animasyonu yok): raydaki dolgular yalnız transform alır, cümlenin
  // aydınlanması için --yp yalnız sağ sütuna yazılır; böylece her karede sahnenin tamamı yeniden hesaplanmaz.
  const konum = (p) => Math.min(n - 0.0001, Math.max(0, p * n));
  const boya = (x) => {
    sag.current?.style.setProperty("--yp", Math.min(1, (x - Math.floor(x)) * 1.35).toFixed(3));
    dolgu.current.forEach((el, k) => { if (el) el.style.transform = `scaleX(${Math.min(1, Math.max(0, x - k)).toFixed(4)})`; });
  };
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const x = konum(p);
    const j = Math.floor(x);
    if (j !== i) setI(j);
    boya(x);
  });
  useLayoutEffect(() => { boya(konum(scrollYProgress.get())); }); // her çizimden sonra (yeni kart da doğru --yp ile başlar)
  const git = (j) => {
    const el = kap.current;
    if (!el) return;
    const ust = el.getBoundingClientRect().top + window.scrollY;
    const boy = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: ust + boy * ((j + 0.04) / n), behavior: azalt ? "auto" : "smooth" });
  };

  if (azalt) {
    return (
      <section id="experience" className="a-dy sakin" aria-labelledby="a-dy-baslik">
        <BuyukBaslik id="a-dy-baslik" ust={t.ust} baslik={t.baslik} />
        <ol className="a-dy-liste">
          {liste.map((x) => (
            <li key={`${x.yer}-${x.yil}`}><b>{x.tarih}</b><span>{x.yer} · {x.rol}</span><p>{x.cumle}</p></li>
          ))}
        </ol>
      </section>
    );
  }

  const x = liste[i];
  return (
    <section id="experience" className="a-dy" aria-labelledby="a-dy-baslik">
      <BuyukBaslik id="a-dy-baslik" ust={t.ust} baslik={t.baslik} alt={t.alt} />
      <DeneyimYan liste={liste} t={t} />
      <div ref={kap} className="a-dy-kap" style={{ "--n": n }}>
        <div className="a-dy-sahne">
          <div className="a-dy-sol">
            <Yil yil={x.yil} />
            <p className="a-dy-tarih">{x.tarih}{x.simdi ? <b>{t.simdi}</b> : null}</p>
          </div>
          <div ref={sag} className="a-dy-sag" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <M.div key={i} className="a-dy-kart"
                initial={{ opacity: 0, y: 34, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -26, filter: "blur(8px)" }}
                transition={{ duration: 0.5, ease: [0.28, 0.11, 0.32, 1] }}>
                <p className="a-dy-yer">{x.yer}</p>
                <h3 className="a-dy-rol">{x.rol}</h3>
                <p className="a-dy-cumle"><Cumle metin={x.cumle} /></p>
              </M.div>
            </AnimatePresence>
          </div>
          <ol className="a-dy-ray">
            {liste.map((y, j) => (
              <li key={`${y.yer}-${j}`} className={j < i ? "gecti" : j === i ? "simdi" : ""}>
                <button type="button" onClick={() => git(j)} aria-label={`${y.yil} · ${y.yer}`} aria-current={j === i ? "step" : undefined}>
                  <i aria-hidden="true"><b ref={(el) => { dolgu.current[j] = el; }} /></i><span>{y.yer}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

const Ev = () => {
  const m = useDil();
  const d = m.dil;
  const t = METIN[d] || METIN.en;
  return (
    <div className="a-ev">
      <Acilis />
      <Karolar />
      <Rakamlar d={d} t={t.rakam} />
      <Yetkinlik />
      <Deneyim d={d} t={t.dy} />
    </div>
  );
};

export default Ev;
