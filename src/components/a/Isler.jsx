import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from "framer-motion";
import { useDil, dilYolu } from "@/dil";
import { VAKALAR } from "@/content/vakalar";
import { IKON } from "@/content/ikonlar";
import { PROJELER, TURLER, projeAdi } from "@/content/projeler";
import { BuyukBaslik, useImlec, DisOk, Ok } from "@/components/a/parcalar";
import { Mac } from "@/components/a/Cihaz";
import karbonM from "@/assets/ekran/mac-karbon-1.jpg?format=webp&w=2000";
import hidrojenM from "@/assets/ekran/mac-hidrojen-1.jpg?format=webp&w=2000";
import oksijenM from "@/assets/ekran/mac-oksijen-1.jpg?format=webp&w=2000";
import tourpigoM from "@/assets/ekran/mac-tourpigo.jpg?format=webp&w=2000";
import perasistanG from "@/assets/projeler/perasistan.jpg?format=webp&w=1200";
import lcdG from "@/assets/projeler/les-clefs-dor.jpg?format=webp&w=1200";
import perartG from "@/assets/projeler/perart.jpg?format=webp&w=1200";
import perabaytG from "@/assets/projeler/perabayt.jpg?format=webp&w=1200";
import "@/styles/a-isler.css";

// İşler (ana sayfa). Sıra: büyük başlık → Karbon·Hidrojen·Oksijen (tek sahnede MacBook, sekmeyle değişen üç uygulama)
// → tourpigo (ortağı olduğum girişim; kendi fontu ve logo gradyanıyla bir renk şöleni) → altı karo, her biri kendi
// renginde ve kendi etkileşimiyle (imleç izleyen ışık, eğilen pencereler, açılan telefon yelpazesi, çizilen kurye
// rotası, ses dalgası, altın parıltı, dönen maket, akan selamlar) → "Hepsi" (bütün projeler; süz, ara, aç).
const TELEFON = import.meta.glob("/src/assets/galeri/*/m-*.{png,jpg}", { eager: true, query: "?format=webp&w=520", import: "default" });
const tel = (slug, adlar) => adlar.map((a) => Object.entries(TELEFON).find(([yol]) => yol.includes(`/galeri/${slug}/${a}.`))?.[1]).filter(Boolean);
const M = motion;
const KOK = "https://perabayt.github.io";

const METIN = {
  en: {
    ust: "Work",
    baslik: "Some of\n*my* *work.*",
    alt: "Projects I've built for web, mobile and desktop.",
    vaka: "Case study", canli: "Live demo", site: "Visit the site",
    uclu: {
      ust: "Karbon · Hidrojen · Oksijen",
      baslik: "A travel company's\n*ERP, CRM and agency panel.*",
      alt: "All three on one database; the booking site runs on the same data.",
      vakasi: "case study",
    },
    tp: {
      ust: "A travel start-up I'm a partner in",
      cumle: ["I develop the site, the agency panel,", "the CRM and the ERP."],
      rakam: [["300", "real tours"], ["4", "apps, one database"], ["90", "database tables"]],
    },
    hepsi: { ust: "Every project", baslik: () => "All\n*projects.*", alt: "Websites, apps, desktop software and films. Filter, search, open.", ara: "Search projects", yok: "Nothing matches that.", tumu: (n) => `Show all ${n}`, az: "Show fewer" },
    ac: "Open", film: "Film", ozel: "Private",
    durum: { canli: "In use", prototip: "Prototype", konsept: "Concept" },
  },
  tr: {
    ust: "Projeler",
    baslik: "Yaptıklarımdan\n*bazıları.*",
    alt: "Web, mobil ve masaüstünde geliştirdiğim projeler.",
    vaka: "Vaka çalışması", canli: "Canlı demo", site: "Siteyi açın",
    uclu: {
      ust: "Karbon · Hidrojen · Oksijen",
      baslik: "Bir turizm şirketi için\n*ERP, CRM ve acente paneli.*",
      alt: "Üçü tek veritabanında; satış sitesi de aynı veriden besleniyor.",
      vakasi: "vaka çalışması",
    },
    tp: {
      ust: "Ortağı olduğum seyahat girişimi",
      cumle: ["Sitesini, acente panelini, CRM'ini ve ERP'sini", "ben geliştiriyorum."],
      rakam: [["300", "gerçek tur"], ["4", "uygulama, tek veritabanı"], ["90", "veritabanı tablosu"]],
    },
    hepsi: { ust: "Tüm projeler", baslik: () => "Tüm\n*projeler.*", alt: "Siteler, uygulamalar, masaüstü yazılımları ve filmler. Süzün, arayın, açın.", ara: "Projelerde arayın", yok: "Bununla eşleşen bir proje yok.", tumu: (n) => `${n} projenin hepsini gösterin`, az: "Daha az gösterin" },
    ac: "Aç", film: "Film", ozel: "Gizli",
    durum: { canli: "Kullanımda", prototip: "Prototip", konsept: "Konsept" },
  },
};

// statik iPhone (karolarda çok sayıda telefon olduğu için WebGL'siz: görüntü + gerçek çerçeve)
export const Iphone = ({ src, style, className = "" }) => (
  <span className={`a-iph ${className}`} style={style}>
    <span className="a-iph-ekran"><img src={src} alt="" loading="lazy" decoding="async" /></span>
    <img className="a-iph-kasa" src="/cihaz/iphone-cerceve.webp" alt="" loading="lazy" decoding="async" />
  </span>
);
const Pencere = ({ src, adres, className = "", children }) => (
  <span className={`a-k-pencere ${className}`}>
    <span className="a-k-pencere-ust" aria-hidden="true"><i /><i /><i />{adres ? <b>{adres}</b> : null}</span>
    <span className="a-k-pencere-ic"><img src={src} alt="" loading="lazy" decoding="async" />{children}</span>
  </span>
);

// ekranda mı (sürekli izler; otomatik ilerleyen şeyler yalnız görünürken çalışsın)
const useEkranda = (ref, esik = 0.25) => {
  const [var_, setVar] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setVar(e.isIntersecting), { threshold: esik });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, esik]);
  return var_;
};

// ------------------------------------------------------------------ Karbon · Hidrojen · Oksijen
const UCLU = [
  { slug: "karbon", ad: "Karbon", renk: "#d23f66", g: karbonM, rol: ["ERP", "ERP"],
    cumle: ["Finance, purchasing and operations on a double-entry ledger that always balances.", "Finans, satın alma ve operasyon, her zaman denk duran çift taraflı bir defterin üzerinde."] },
  { slug: "hidrojen", ad: "Hidrojen", renk: "#4cc04a", g: hidrojenM, rol: ["CRM", "CRM"],
    cumle: ["Every enquiry becomes a deal, and every won deal a booking in one click.", "Her talep bir fırsata, kazanılan fırsat tek tıkla rezervasyona dönüşüyor."] },
  { slug: "oksijen", ad: "Oksijen", renk: "#4d8bff", g: oksijenM, rol: ["Agency panel", "Acente paneli"],
    cumle: ["A four-language panel where partner agencies request, quote, collect and book.", "İş ortağı acenteler için dört dilli bir panel: talep, teklif, tahsilat, rezervasyon."] },
];
const UCLU_G = UCLU.map((x) => x.g);
const TP_G = [tourpigoM];
const SURE = 6500;

const Uclu = ({ d, t }) => {
  const azalt = useReducedMotion();
  const [i, setI] = useState(0);
  const [dur, setDur] = useState(false);
  const sahne = useRef(null);
  const ekranda = useEkranda(sahne, 0.3);
  const [acik, setAcik] = useState(!!azalt);
  const x = UCLU[i];
  const oyna = ekranda && acik && !dur && !azalt;
  return (
    <div className="a-uclu" style={{ "--renk": x.renk }}>
      <BuyukBaslik ust={t.uclu.ust} baslik={t.uclu.baslik} alt={t.uclu.alt} className="koyu" />
      <div className="a-uclu-sekmeler" role="tablist" aria-label={t.uclu.ust} onPointerEnter={() => setDur(true)} onPointerLeave={() => setDur(false)}>
        {UCLU.map((u, j) => (
          <button key={u.slug} type="button" role="tab" id={`a-uclu-${u.slug}`} aria-selected={i === j} aria-controls="a-uclu-panel"
            className={i === j ? "secili" : ""} style={{ "--r": u.renk }} onClick={() => setI(j)}>
            <img src={IKON[u.slug]} alt="" loading="lazy" />
            <span><b>{u.ad}</b><small>{u.rol[d === "tr" ? 1 : 0]}</small></span>
            {i === j ? <i key={j} className={`a-uclu-dolum${oyna ? "" : " durdu"}`} style={{ "--sure": `${SURE}ms` }} onAnimationEnd={() => setI((k) => (k + 1) % UCLU.length)} aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
      <div ref={sahne} id="a-uclu-panel" role="tabpanel" aria-labelledby={`a-uclu-${x.slug}`} className="a-uclu-sahne"
        onPointerEnter={() => setDur(true)} onPointerLeave={() => setDur(false)}>
        <span className="a-uclu-isik" aria-hidden="true" />
        <Link to={dilYolu(d, `/work/${x.slug}`)} className="a-uclu-mac" aria-label={`${x.ad} — ${t.vaka}`}>
          <Mac gorseller={UCLU_G} indeks={i} gecikme={120} onAcik={() => setAcik(true)} />
        </Link>
      </div>
      <div className="a-uclu-alt" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <M.p key={x.slug} className="a-uclu-cumle" initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(6px)" }} transition={{ duration: 0.45, ease: [0.28, 0.11, 0.32, 1] }}>
            {x.cumle[d === "tr" ? 1 : 0]}
          </M.p>
        </AnimatePresence>
        <Link to={dilYolu(d, `/work/${x.slug}`)} className="a-bag">{x.ad} {t.uclu.vakasi} <Ok /></Link>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ tourpigo: renk şöleni
const Tourpigo = ({ d, t }) => {
  const kap = useRef(null);
  useImlec(kap);
  const ekranda = useEkranda(kap, 0.35);
  return (
    <article ref={kap} className={`a-tp${ekranda ? " ekranda" : ""}`}>
      <div className="a-tp-icerik">
        <p className="a-tp-ust">{t.tp.ust}</p>
        <h3 className="a-tp-logo a-tp-yazi">tourpigo</h3>
        <p className="a-tp-cumle">{t.tp.cumle[0]} <span className="a-tp-yazi">{t.tp.cumle[1]}</span></p>
        <ul className="a-tp-rakam">
          {t.tp.rakam.map(([r, a], j) => <li key={a} style={{ "--j": j }}><b className="a-tp-yazi">{r}</b><span>{a}</span></li>)}
        </ul>
        <div className="a-tp-bag">
          <Link to={dilYolu(d, "/work/tourpigo")} className="a-tp-btn">{t.vaka}</Link>
        </div>
      </div>
      <Link to={dilYolu(d, "/work/tourpigo")} className="a-tp-sahne" aria-label={`tourpigo — ${t.vaka}`} tabIndex={-1}>
        <Mac gorseller={TP_G} gecikme={250} renk="gumus" />
      </Link>
    </article>
  );
};

// ------------------------------------------------------------------ karolar
const Karo = ({ sinif, ad, logo, cumle, alt, baglar, children }) => {
  const ref = useRef(null);
  useImlec(ref);
  return (
    <article ref={ref} className={`a-k ${sinif}`}>
      <div className="a-k-yazi">
        <h3 className="a-k-ad">{logo ? <img src={logo} alt="" loading="lazy" /> : null}<span>{ad}</span></h3>
        <p className="a-k-cumle">{cumle}</p>
        {alt ? <p className="a-k-alt">{alt}</p> : null}
        {baglar ? <div className="a-k-bag">{baglar}</div> : null}
      </div>
      <div className="a-k-gorsel" aria-hidden="true">{children}</div>
    </article>
  );
};
const VakaBag = ({ d, slug, t }) => <Link to={dilYolu(d, `/work/${slug}`)} className="a-btn kucuk">{t.vaka}</Link>;
const DisBag = ({ href, t }) => (href ? <a href={href} target="_blank" rel="noopener" className="a-bag">{t} <DisOk /></a> : null);

const KARO = {
  en: {
    peramar: ["One store app for every role.", "Owner, aisle, warehouse, driver, auditor: each sees only their own work."],
    "pera-online": ["An ordering system from basket to doorstep.", "Four apps, one order: customer, picker, courier and store."],
    perasistan: ["A Windows assistant you talk to.", "It runs Outlook, Excel, PDFs and windows by voice. 333 commands; it asks before anything risky."],
    lcd: ["A website for a concierge association.", "Rotatable 3D golden keys, a map-based concierge finder and city guides."],
    perart: ["3D models from floor plans.", "Isometric, to scale, from plans and satellite images. They rotate in your browser."],
    perabayt: ["A studio website in 13 languages.", "416 pages, every one prerendered for speed and search."],
  },
  tr: {
    peramar: ["Her rol için tek bir mağaza uygulaması.", "Patron, reyon, depo, şoför, denetçi: her biri yalnız kendi işini görüyor."],
    "pera-online": ["Sepetten kapıya bir sipariş sistemi.", "Dört uygulama, tek sipariş: müşteri, toplayıcı, kurye ve mağaza."],
    perasistan: ["Sesle çalışan bir Windows asistanı.", "Outlook, Excel, PDF ve pencereleri yönetiyor. 333 komutu var; riskli bir işte önce soruyor."],
    lcd: ["Bir konsiyerj derneğinin sitesi.", "Döndürülebilen 3B altın anahtarlar, harita üzerinde konsiyerj rehberi ve şehir rehberleri."],
    perart: ["Plandan 3B maketler.", "Plandan ve uydu görüntüsünden ölçekli izometrik maketler; tarayıcınızda dönüyor."],
    perabayt: ["13 dilli bir stüdyo sitesi.", "416 sayfa; hız ve arama için hepsi önceden üretiliyor."],
  },
};
const SELAMLAR = ["Merhaba", "Hello", "Bonjour", "Hallo", "Hola", "你好", "नमस्ते", "مرحبا", "Olá", "Привет", "こんにちは", "Ciao", "안녕하세요"];

const Selamlar = () => {
  const ref = useRef(null);
  const ekranda = useEkranda(ref, 0.2);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!ekranda || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const z = setInterval(() => setI((x) => (x + 1) % SELAMLAR.length), 1500);
    return () => clearInterval(z);
  }, [ekranda]);
  return (
    <span ref={ref} className="a-k-selam">
      <span className="a-k-selam-ic" style={{ "--s": i }}>{SELAMLAR.map((s) => <b key={s}>{s}</b>)}</span>
    </span>
  );
};

// kurye rotası (Pera Online): imleç gelince mağazadan kapıya çizilir
const ROTA = "M30 250 C 90 200, 120 260, 180 210 S 260 120, 320 150 S 420 90, 470 40";
// onay işareti (PERAMAR): imleç gelince önce halka, sonra tik atılır; "herkes kendi işini bitirir"
const HALKA = "M100 22 A78 78 0 1 1 99.99 22";
const TIK = "M64 103 L89 128 L138 76";

export const Karolar = () => {
  const m = useDil();
  const d = m.dil;
  const t = METIN[d];
  const k = KARO[d];
  return (
    <section id="work" className="a-isler" aria-labelledby="a-isler-baslik">
      <BuyukBaslik id="a-isler-baslik" ust={t.ust} baslik={t.baslik} alt={t.alt} className="a-isler-bb" />
      <Uclu d={d} t={t} />
      <Tourpigo d={d} t={t} />
      <div className="a-izgara">
        <Karo sinif="peramar" ad="PERAMAR" logo={IKON.peramar} cumle={k.peramar[0]} alt={k.peramar[1]}
          baglar={<><VakaBag d={d} slug="peramar" t={t} /><DisBag href={VAKALAR.peramar?.canli} t={t.canli} /></>}>
          <svg className="a-k-tik" viewBox="0 0 200 200">
            <circle className="dolgu" cx="100" cy="100" r="78" />
            <path className="taban" d={HALKA} pathLength="1" /><path className="taban" d={TIK} pathLength="1" />
            <path className="halka" d={HALKA} pathLength="1" /><path className="tik" d={TIK} pathLength="1" />
          </svg>
          <span className="a-k-teller">
            {tel("peramar", ["m-reyon", "m-patron", "m-depo-toplama"]).map((s, j) => <Iphone key={s} src={s} style={{ "--i": j - 1, "--a": Math.abs(j - 1) }} />)}
          </span>
        </Karo>
        <Karo sinif="online" ad="Pera Online" logo={IKON["pera-online"]} cumle={k["pera-online"][0]} alt={k["pera-online"][1]}
          baglar={<><VakaBag d={d} slug="pera-online" t={t} /><DisBag href={VAKALAR["pera-online"]?.canli} t={t.canli} /></>}>
          <svg className="a-k-rota" viewBox="0 0 500 280" preserveAspectRatio="xMidYMid meet">
            <path d={ROTA} pathLength="1" /><path className="iz" d={ROTA} pathLength="1" />
            <circle className="bas" cx="30" cy="250" r="7" /><circle className="son" cx="470" cy="40" r="9" />
          </svg>
          <span className="a-k-teller">
            {tel("pera-online", ["m-kategori", "m-ana", "m-kurye"]).map((s, j) => <Iphone key={s} src={s} style={{ "--i": j - 1, "--a": Math.abs(j - 1) }} />)}
          </span>
        </Karo>
        <Karo sinif="perasistan" ad="Perasistan" cumle={k.perasistan[0]} alt={k.perasistan[1]}
          baglar={<DisBag href={`${KOK}/perasistan/`} t={t.site} />}>
          <span className="a-k-dalga">{Array.from({ length: 32 }, (_, j) => <i key={j} style={{ "--j": j }} />)}</span>
          <Pencere src={perasistanG} />
        </Karo>
        <Karo sinif="lcd" ad="Les Clefs d’Or Türkiye" cumle={k.lcd[0]} alt={k.lcd[1]}
          baglar={<DisBag href={`${KOK}/les-clefs-dor/`} t={t.site} />}>
          <Pencere src={lcdG}><i className="a-k-parilti" /></Pencere>
        </Karo>
        <Karo sinif="perart" ad="perArt" cumle={k.perart[0]} alt={k.perart[1]}
          baglar={<DisBag href={`${KOK}/perart/`} t={t.site} />}>
          <Pencere src={perartG} />
        </Karo>
        <Karo sinif="perabayt" ad="perabayt.com" cumle={k.perabayt[0]} alt={k.perabayt[1]}
          baglar={<DisBag href="https://perabayt-new.vercel.app/" t={t.site} />}>
          <Pencere src={perabaytG} adres="perabayt.com" />
          <Selamlar />
        </Karo>
      </div>
      <p className="a-isler-hepsi">
        <Link to={`${dilYolu(d, "/work")}#all`} className="a-btn">{t.hepsi.tumu(PROJELER.length)} <Ok /></Link>
      </p>
    </section>
  );
};

// ------------------------------------------------------------------ hepsi: bütün projeler (süz, ara, aç)
const SIRA = ["hepsi", "urun", "site", "uygulama", "masaustu", "film"];
const ILK = 12;
// "Hepsi" görünümünde sıra: önce Pera Yönetim ve perabayt siteleri, sonra Koza, Les Clefs d'Or, Ceylan, AJWA;
// ardından ürünler. PC Audit yalnız listenin sonunda durur.
const ONDE = ["pera-yonetim", "perabayt", "koza", "les-clefs-dor", "ceylan", "ajwa", "karbon", "hidrojen", "oksijen", "tourpigo", "peramar", "pera-online"];
const SONDA = ["pc-audit"];
const sira = (x) => (SONDA.includes(x.slug) ? 1000 : ONDE.includes(x.slug) ? ONDE.indexOf(x.slug) : 100);
const HEPSI = PROJELER.map((x, i) => [x, i]).sort(([a, i], [b, j]) => sira(a) - sira(b) || i - j).map(([x]) => x);
const ProjeKart = ({ x, d, t }) => {
  const ad = projeAdi(x, d);
  const ic = (
    <>
      <span className={`a-kart-gorsel${x.dikey ? " dikey" : ""}`}>
        {x.kapak ? <>{x.dikey ? <img className="arka" src={x.kapak} alt="" loading="lazy" decoding="async" /> : null}<img src={x.kapak} alt="" loading="lazy" decoding="async" /></> : <b aria-hidden="true">{ad}</b>}
        {x.sure ? <span className="a-kart-sure">▶ {x.sure}</span> : null}
      </span>
      <span className="a-kart-yazi">
        <span className="a-kart-kast"><i />{x.kast[d]}{x.durum ? <span className={`a-kart-durum ${x.durum}`}>{t.durum[x.durum]}</span> : null}</span>
        <span className="a-kart-ad">{ad}</span>
        <span className="a-kart-metin">{x.metin[d]}</span>
        <span className="a-kart-alt">
          {x.vaka ? <span className="a-bag">{t.vaka} <Ok /></span> : x.link ? <span className="a-bag">{t.ac} <DisOk /></span> : <span className="a-kart-etiket">{x.tur === "film" ? t.film : t.ozel}</span>}
        </span>
      </span>
    </>
  );
  const ortak = { className: "a-kart", style: { "--renk": x.renk } };
  if (x.vaka) return <Link to={dilYolu(d, `/work/${x.slug}`)} {...ortak}>{ic}</Link>;
  if (x.link) return <a href={x.link} target="_blank" rel="noopener" {...ortak}>{ic}</a>;
  return <div {...ortak}>{ic}</div>;
};

const kucult = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");

export const HerSey = () => {
  const m = useDil();
  const d = m.dil;
  const t = METIN[d];
  const azalt = useReducedMotion();
  const [tur, setTur] = useState("hepsi");
  const [ara, setAra] = useState("");
  const [acik, setAcik] = useState(false);
  const sayilar = useMemo(() => Object.fromEntries(SIRA.map((k) => [k, k === "hepsi" ? PROJELER.length : PROJELER.filter((x) => x.tur === k).length])), []);
  const liste = useMemo(() => {
    const q = kucult(ara.trim());
    return HEPSI.filter((x) => (tur === "hepsi" || x.tur === tur) && (!q || kucult(`${projeAdi(x, d)} ${x.kast[d]} ${x.metin[d]}`).includes(q)));
  }, [tur, ara, d]);
  const gosterilen = acik || ara ? liste : liste.slice(0, ILK);
  const yay = azalt ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30, mass: 0.8 };
  return (
    <section id="all" className="a-hs" aria-labelledby="a-hs-baslik">
      <BuyukBaslik id="a-hs-baslik" ust={t.hepsi.ust} baslik={t.hepsi.baslik(PROJELER.length)} alt={t.hepsi.alt} />
      <div className="a-hs-arac">
        <LayoutGroup id="a-hs">
          <div className="a-hs-segment" role="tablist" aria-label={t.hepsi.ust}>
            {SIRA.filter((k) => sayilar[k] > 0).map((k) => (
              <button key={k} type="button" role="tab" aria-selected={tur === k} className={tur === k ? "secili" : ""} onClick={() => { setTur(k); setAcik(false); }}>
                {tur === k ? <M.span layoutId="a-hs-secim" className="a-hs-secim" transition={yay} /> : null}
                <span className="a-hs-ad">{TURLER[d][k]} <small>{sayilar[k]}</small></span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <label className="a-hs-ara">
          <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4 4" /></svg>
          <input type="search" value={ara} onChange={(e) => setAra(e.target.value)} placeholder={t.hepsi.ara} aria-label={t.hepsi.ara} />
        </label>
      </div>
      <M.ul layout={!azalt} className="a-hs-izgara" transition={yay}>
        <AnimatePresence mode="popLayout" initial={false}>
          {gosterilen.map((x, j) => (
            <M.li key={x.slug} layout={!azalt} className="a-hs-oge"
              initial={{ opacity: 0, scale: 0.94, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
              transition={{ ...yay, delay: azalt ? 0 : Math.min(j, 11) * 0.025 }}>
              <ProjeKart x={x} d={d} t={t} />
            </M.li>
          ))}
        </AnimatePresence>
      </M.ul>
      {liste.length === 0 ? <p className="a-hs-yok">{t.hepsi.yok}</p> : null}
      {!ara && liste.length > ILK ? (
        <p className="a-hs-daha"><button type="button" className="a-btn cizgi" onClick={() => setAcik((a) => !a)}>{acik ? t.hepsi.az : t.hepsi.tumu(liste.length)}</button></p>
      ) : null}
    </section>
  );
};
