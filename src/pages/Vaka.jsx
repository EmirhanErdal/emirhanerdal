import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { useDil, useSayfa, dilYolu } from "@/dil";
import { ISLER } from "@/content/site";
import { VAKALAR, MANSET, ONE_CIKAN, galeri, macEkranlari, telefonEkranlari } from "@/content/vakalar";
import { IKON } from "@/content/ikonlar";
import { BuyukBaslik, YerelMenu, Yuksel, Sayac, useImlec, kaydir, DisOk, Ok } from "@/components/a/parcalar";
import { Mac, Tel } from "@/components/a/Cihaz";
import { Iphone } from "@/components/a/Isler";
import Yok from "@/pages/Yok";
import "@/styles/a-sayfalar.css";

// Vaka sayfası (Apple ürün sayfası dilinde). Yapışık yerel menü (ad, bölümler, canlı demo); ikon, ad ve manşetle
// açılış; gri sahnede MacBook (mobil işlerde yanında iPhone) ekranları sırayla gösterir; üç olgu sayarak gelir;
// genel bakış iri bir cümleyle başlar; "neler yapar" kartları; koyu "kaputun altında" karosu (rol, yıl, teknoloji);
// sürüklenen ekran galerisi (tıklayınca büyür) ve sıradaki proje karosu.
const M = motion;
const METIN = {
  en: { ozellik: (ad) => `What ${ad}\n*does.*`, muh: "How I\n*built* *it.*", galeri: "The screens.\n*Drag* *to* *explore.*", ekranlar: "See the screens", geri: "All work" },
  tr: { ozellik: (ad) => `${ad}\n*neler* *yapar?*`, muh: "Nasıl\n*kurdum?*", galeri: "Ekranlar.\n*Sürükleyip* *gezin.*", ekranlar: "Ekranlara bakın", geri: "Tüm işler" },
};

// Galeri: sürüklenen şerit; tıklanan ekran tam ekranda açılır (ok tuşlarıyla gezilir, Esc kapatır)
const Galeri = ({ is, liste, s, t }) => {
  const kap = useRef(null);
  const serit = useRef(null);
  const [acik, setAcik] = useState(-1);
  const [sinir, setSinir] = useState(0);
  useEffect(() => {
    const k = kap.current, u = serit.current;
    if (!k || !u) return undefined;
    const olc = () => setSinir(Math.min(0, k.clientWidth - u.scrollWidth));
    const ro = new ResizeObserver(olc);
    ro.observe(k); ro.observe(u);
    return () => ro.disconnect();
  }, []);
  const surukleniyor = useRef(false);
  useEffect(() => {
    if (acik < 0) return undefined;
    const tus = (e) => {
      if (e.key === "Escape") setAcik(-1);
      if (e.key === "ArrowRight") setAcik((i) => (i + 1) % liste.length);
      if (e.key === "ArrowLeft") setAcik((i) => (i - 1 + liste.length) % liste.length);
    };
    window.addEventListener("keydown", tus);
    document.documentElement.classList.add("menu-acik");
    return () => { window.removeEventListener("keydown", tus); document.documentElement.classList.remove("menu-acik"); };
  }, [acik, liste.length]);
  if (!liste.length) return null;
  return (
    <section id="screens" className="a-vk-galeri" aria-labelledby="a-vk-galeri-baslik">
      <BuyukBaslik id="a-vk-galeri-baslik" ust={s.galeri} baslik={t.galeri} className="orta" />
      <div className="a-vk-galeri-kap" ref={kap}>
        <M.ul
          ref={serit} className="a-vk-serit" drag="x" dragConstraints={{ left: sinir, right: 0 }} dragElastic={0.08}
          onDragStart={() => { surukleniyor.current = true; }} onDragEnd={() => { setTimeout(() => { surukleniyor.current = false; }, 60); }}
        >
          {liste.map((g, i) => (
            <li key={g.src} className={g.telefon ? "telefon" : "masaustu"}>
              <button type="button" onClick={() => { if (!surukleniyor.current) setAcik(i); }} aria-label={`${is.ad} ${i + 1}`}>
                <img src={g.src} alt="" loading="lazy" decoding="async" draggable="false" />
              </button>
            </li>
          ))}
        </M.ul>
      </div>
      <p className="a-vk-surukle" aria-hidden="true">← {s.surukle} →</p>
      {acik >= 0 && (
        <div className="vk-isik" role="dialog" aria-modal="true" aria-label={`${is.ad} ${acik + 1} / ${liste.length}`} onClick={() => setAcik(-1)}>
          <img src={liste[acik].src} alt="" className={liste[acik].telefon ? "telefon" : ""} onClick={(e) => e.stopPropagation()} />
          <p className="mono">{acik + 1} / {liste.length} · ← → · Esc</p>
        </div>
      )}
    </section>
  );
};

// Cihaz sahnesi: ekrana girince MacBook'un ekranı uyanır; uygulamanın ekranları MacBook'ta, telefon ekranları
// yanındaki iPhone'da sırayla akar. Noktalar ekranlar arasında gezdirir; imleç sahnedeyken akış durur.
const SURE = 4200;
const CihazSahne = ({ is, macG, telG }) => {
  const azalt = useReducedMotion();
  const kap = useRef(null);
  const [ekranda, setEkranda] = useState(false);
  const [acik, setAcik] = useState(!!azalt);
  const [dur, setDur] = useState(false);
  const [i, setI] = useState(0);
  const [j, setJ] = useState(0);
  useEffect(() => {
    const el = kap.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => setEkranda(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const coklu = macG.length > 1 || telG.length > 1;
  useEffect(() => {
    if (!coklu || !ekranda || !acik || dur || azalt) return undefined;
    const z = setInterval(() => { setI((x) => (x + 1) % macG.length); setJ((x) => (x + 1) % Math.max(1, telG.length)); }, SURE);
    return () => clearInterval(z);
  }, [coklu, ekranda, acik, dur, azalt, macG.length, telG.length]);
  return (
    <div ref={kap} className={`vk-cihaz${telG.length ? " telli" : ""}`} onPointerEnter={() => setDur(true)} onPointerLeave={() => setDur(false)}>
      <div className="vk-cihaz-sahne">
        <span className="vk-cihaz-isik" aria-hidden="true" />
        <Mac gorseller={macG} indeks={i} gecikme={150} onAcik={() => setAcik(true)} renk="gumus" className="vk-cihaz-mac" />
        {telG.length ? <Tel gorseller={telG} indeks={j} className="vk-cihaz-tel" /> : null}
      </div>
      {macG.length > 1 ? (
        <div className="vk-cihaz-noktalar">
          {macG.map((_, k) => (
            <button key={k} type="button" className={k === i ? "secili" : ""} aria-label={`${is.ad} ${k + 1} / ${macG.length}`} aria-pressed={k === i} onClick={() => { setI(k); if (telG.length) setJ(k % telG.length); }}>
              <i />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
};

// macBook karesi olmayan işler: yalnız telefon ekranı varsa iPhone'lar, masaüstü uygulamasıysa büyük pencere
const DigerSahne = ({ slug }) => {
  const tel = telefonEkranlari(slug);
  if (tel.length) {
    return (
      <span className="a-vk-teller">
        {tel.slice(0, 3).map((s, j, l) => <Iphone key={s} src={s} style={{ "--i": l.length === 1 ? 0 : j - 1, "--a": l.length === 1 ? 0 : Math.abs(j - 1) }} />)}
      </span>
    );
  }
  const g = galeri(slug);
  if (!g.length) return null;
  return (
    <span className="a-k-pencere a-vk-pencere">
      <span className="a-k-pencere-ust" aria-hidden="true"><i /><i /><i /></span>
      <span className="a-k-pencere-ic"><img src={g[0].src} alt="" loading="lazy" decoding="async" /></span>
    </span>
  );
};

// Sıradaki proje: kendi renginde büyük karo; imleç gelince ekran yükselir
const Sonraki = ({ is, d, s }) => {
  const ref = useRef(null);
  useImlec(ref);
  const g = macEkranlari(is.slug)[0];
  return (
    <Link ref={ref} to={dilYolu(d, `/work/${is.slug}`)} className="a-vk-sonraki" style={{ "--r": is.renk }}>
      <span className="a-vk-sonraki-yazi">
        <span className="a-vk-sonraki-ust">{s.sonraki}</span>
        <span className="a-vk-sonraki-ad">
          {IKON[is.slug] ? <img src={IKON[is.slug]} alt="" className={is.slug === "ants" ? "ant" : undefined} loading="lazy" /> : null}{is.ad}
        </span>
        <span className="a-vk-sonraki-manset">{MANSET[is.slug][d].replace(/\*/g, "").replace("\n", " ")}</span>
        <span className="a-bag">{d === "tr" ? "Vaka çalışmasına geçin" : "Read the case study"} <Ok /></span>
      </span>
      {g || is.gorsel ? (
        <span className="a-vk-sonraki-gorsel" aria-hidden="true">
          {g ? <Mac gorseller={[g]} renk="gumus" /> : <img src={is.gorsel} alt="" loading="lazy" decoding="async" />}
        </span>
      ) : null}
    </Link>
  );
};

const Vaka = () => {
  const { slug } = useParams();
  const m = useDil();
  const s = useSayfa().vaka;
  const d = m.dil;
  const t = METIN[d];
  const is = ISLER.find((x) => x.slug === slug);
  const v = VAKALAR[slug];
  useEffect(() => { if (is) document.title = `${is.ad} — Emirhan Erdal`; return () => { document.title = "Emirhan Erdal — Full-stack software engineer"; }; }, [is]);
  if (!is || !v) return <Yok />;
  const sira = ONE_CIKAN.indexOf(slug);
  const sonraki = ISLER.find((x) => x.slug === ONE_CIKAN[(sira + 1) % ONE_CIKAN.length]);
  const macG = macEkranlari(slug);
  const telG = telefonEkranlari(slug);
  const ekranlar = galeri(slug);
  const canli = v.canli ? <a href={v.canli} target="_blank" rel="noopener" className="a-btn">{d === "tr" ? "Canlı demo" : "Live demo"}</a> : null;
  const baglar = [["#overview", s.ozet], ["#features", s.ozellik], ["#hood", s.muhendislik]];
  if (ekranlar.length) baglar.push(["#screens", s.galeri]);
  return (
    <article key={slug} className="a-sy a-vk" style={{ "--renk": is.renk }}>
      <YerelMenu ad={is.ad} baglar={baglar} eylem={canli} />

      <header className="a-vk-bas">
        <Link to={dilYolu(d, "/work")} className="a-bag a-vk-geri"><span aria-hidden="true">‹</span> {t.geri}</Link>
        {IKON[slug]
          ? <img src={IKON[slug]} alt="" className={`a-vk-ikon${slug === "ants" ? " ant" : ""}`} width="96" height="96" />
          : <span className={`a-vk-ikon harf${slug === "tourpigo" ? " tp" : ""}`} aria-hidden="true">{slug === "tourpigo" ? "t" : is.ad[0].toUpperCase()}</span>}
        <BuyukBaslik as="h1" ust={is.ad} baslik={MANSET[slug][d]} alt={is.tur[d]} className="a-vk-bb" />
        <div className="a-vk-eylem">
          {v.canli ? <a href={v.canli} target="_blank" rel="noopener" className="a-btn">{s.canli} <DisOk /></a> : null}
          {ekranlar.length ? <a href="#screens" className="a-bag" onClick={(e) => { e.preventDefault(); kaydir("#screens"); }}>{t.ekranlar} <Ok /></a> : null}
        </div>
      </header>

      {macG.length || telefonEkranlari(slug).length || ekranlar.length ? (
        <section className="a-vk-sahne" aria-label={s.galeri}>
          {macG.length ? <CihazSahne is={is} macG={macG} telG={telG} /> : <DigerSahne slug={slug} />}
        </section>
      ) : null}

      <ul className="a-vk-olgular" aria-label={d === "tr" ? "Olgular" : "Facts"}>
        {v.olgular[d].map(([deger, etiket], i) => (
          <Yuksel as="li" key={etiket} gecikme={i * 0.1} className="a-vk-olgu">
            <b><Sayac deger={deger} dil={d} /></b><span>{etiket}</span>
          </Yuksel>
        ))}
      </ul>

      <section id="overview" className="a-vk-ozet" aria-labelledby="a-vk-ozet-ust">
        <p id="a-vk-ozet-ust" className="a-bb-ust gorunur"><i aria-hidden="true" />{s.ozet}</p>
        <Yuksel as="p" className="a-vk-giris">{v.ozet[d][0]}</Yuksel>
        {v.ozet[d].slice(1).map((p) => <Yuksel as="p" key={p} gecikme={0.1} className="a-vk-devam">{p}</Yuksel>)}
      </section>

      <section id="features" className="a-vk-ozl" aria-labelledby="a-vk-ozl-baslik">
        <BuyukBaslik id="a-vk-ozl-baslik" ust={s.ozellik} baslik={t.ozellik(is.ad)} className="orta" />
        <ol className={`a-vk-kartlar${v.ozellikler[d].length === 5 ? " bes" : ""}`} style={{ "--sutun": { 1: 1, 2: 2, 4: 4 }[v.ozellikler[d].length] || 3 }}>
          {v.ozellikler[d].map((o, i) => (
            <Yuksel as="li" key={o} gecikme={(i % 3) * 0.08} className="a-vk-kart">
              <span className="a-vk-kart-no">{String(i + 1).padStart(2, "0")}</span>
              <p>{o}</p>
            </Yuksel>
          ))}
        </ol>
      </section>

      <section id="hood" className="a-vk-muh" aria-labelledby="a-vk-muh-baslik">
        <div className="a-vk-muh-kart">
          <BuyukBaslik id="a-vk-muh-baslik" ust={s.muhendislik} baslik={t.muh} className="orta sol koyu" />
          <div className="a-vk-muh-sag">
            <ul className="a-vk-muh-liste">
              {v.muhendislik[d].map((o, i) => (
                <Yuksel as="li" key={o} gecikme={i * 0.08}>
                  <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 6.8" /></svg>{o}
                </Yuksel>
              ))}
            </ul>
            <dl className="a-vk-kunye">
              <div><dt>{s.rol}</dt><dd>{v.rol[d]}</dd></div>
              <div><dt>{s.yil}</dt><dd>{is.yil}</dd></div>
              <div><dt>{s.yigin}</dt><dd><ul>{is.yigin.map((y) => <li key={y}>{y}</li>)}</ul></dd></div>
            </dl>
          </div>
        </div>
      </section>

      <Galeri is={is} liste={ekranlar} s={s} t={t} />

      <div className="a-vk-son"><Sonraki is={sonraki} d={d} s={s} /></div>
    </article>
  );
};

export default Vaka;
