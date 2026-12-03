import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { useDil, dilYolu } from "@/dil";
import { ISLER } from "@/content/site";
import { PROJELER } from "@/content/projeler";
import { VAKALAR, KART, ONE_CIKAN, macEkranlari, telefonEkranlari, galeri } from "@/content/vakalar";
import { IKON } from "@/content/ikonlar";
import { BuyukBaslik, YerelMenu, useImlec, DisOk, kaydir } from "@/components/a/parcalar";
import { Mac } from "@/components/a/Cihaz";
import { HerSey, Iphone } from "@/components/a/Isler";
import "@/styles/a-sayfalar.css";

// İşler (Apple dili). Üstte yapışık yerel menü; dev açılış başlığı; sekiz vaka çalışması, her biri kendi marka
// renginde bir karo (MacBook'ta gerçek ekran, mobil işlerde yanında iPhone; imleç gelince cihaz yükselir, ışık
// imleci izler); en altta bütün projeler (süz, ara, aç). PC Audit yalnız "Hepsi" listesinde durur.
const METIN = {
  en: {
    yerel: "Work", vakalar: "Case studies", hepsi: "All projects", iletisim: "Contact",
    ust: "Work", baslik: "My projects.\n*From* *idea* *to* *launch,* *all* *mine.*",
    alt: (n) => `I've written up eight of them in detail; below are all ${n} projects I've made.`,
    vaka: "Case study", canli: "Live demo",
  },
  tr: {
    yerel: "Projeler", vakalar: "Vaka çalışmaları", hepsi: "Tüm projeler", iletisim: "İletişim",
    ust: "Projeler", baslik: "Projelerim.\n*Fikirden* *yayına,* *hepsi* *benden.*",
    alt: (n) => `Sekiz projemi ayrıntısıyla anlattım; altta yaptığım ${n} projenin tamamı var.`,
    vaka: "Vaka çalışması", canli: "Canlı demo",
  },
};

// vaka karosunun görseli: web işi MacBook'ta; mobil işte yanında iPhone; yalnız telefon olan işte iPhone; masaüstü
// uygulamasında pencere
const Gorsel = ({ slug, d }) => {
  const mac = macEkranlari(slug)[0];
  const tel = telefonEkranlari(slug);
  if (mac) {
    return (
      <span className={`a-is-cihaz${tel.length ? " telli" : ""}`}>
        <Mac gorseller={[mac]} renk={slug === "tourpigo" ? "gumus" : "siyah"} />
        {tel.length ? <Iphone src={tel[0]} className="a-is-tel" /> : null}
      </span>
    );
  }
  if (tel.length) {
    return (
      <span className="a-is-tek">
        <Iphone src={tel[0]} className="a-is-tel tek" />
        <span className="a-is-durum" aria-hidden="true">
          <span className="cevrim"><i />{d === "tr" ? "Çevrimdışı · kaydedildi" : "Offline · saved"}</span>
          <span className="bagli"><i />{d === "tr" ? "Bağlandı · gönderildi" : "Online · synced"}</span>
        </span>
      </span>
    );
  }
  const g = galeri(slug)[0];
  return g ? (
    <span className="a-k-pencere a-is-pencere">
      <span className="a-k-pencere-ust" aria-hidden="true"><i /><i /><i /></span>
      <span className="a-k-pencere-ic"><img src={g.src} alt="" loading="lazy" decoding="async" /></span>
    </span>
  ) : null;
};

const VakaKaro = ({ is, d, t }) => {
  const ref = useRef(null);
  useImlec(ref);
  const v = VAKALAR[is.slug];
  const yol = dilYolu(d, `/work/${is.slug}`);
  return (
    <article ref={ref} className={`a-k a-is-k ${is.slug}${is.slug === "pera-online" ? " online" : ""}`}>
      <div className="a-k-yazi">
        <h3 className="a-k-ad">
          {IKON[is.slug] ? <img src={IKON[is.slug]} alt="" /> : null}
          <span className={is.slug === "tourpigo" ? "a-is-tp" : undefined}>{is.ad}</span>
        </h3>
        <p className="a-k-cumle a-is-manset">
          {KART[is.slug][d].split("\n").map((satir, i) => (
            <span key={i} className="a-is-satir">{satir.split(" ").map((k, j) => <React.Fragment key={j}>{j ? " " : ""}{k.includes("*") ? <em>{k.replace(/\*/g, "")}</em> : k}</React.Fragment>)}</span>
          ))}
        </p>
        <p className="a-k-alt">{is.tur[d]}</p>
        <div className="a-k-bag">
          <Link to={yol} className="a-btn kucuk">{t.vaka}</Link>
          {v.canli ? <a href={v.canli} target="_blank" rel="noopener" className="a-bag">{t.canli} <DisOk /></a> : null}
        </div>
      </div>
      <Link to={yol} className="a-k-gorsel a-is-gorsel" tabIndex={-1} aria-hidden="true">
        <Gorsel slug={is.slug} d={d} />
      </Link>
    </article>
  );
};

const Isler = () => {
  const m = useDil();
  const d = m.dil;
  const t = METIN[d];
  const vakalar = ONE_CIKAN.map((s) => ISLER.find((x) => x.slug === s)).filter(Boolean);
  return (
    <div className="a-sy a-is">
      <YerelMenu ad={t.yerel} baglar={[["#cases", t.vakalar], ["#all", t.hepsi]]}
        eylem={<a href="#contact" className="a-btn" onClick={(e) => { e.preventDefault(); kaydir("#contact"); }}>{t.iletisim}</a>} />
      <BuyukBaslik as="h1" id="a-is-baslik" ust={t.ust} baslik={t.baslik} alt={t.alt(PROJELER.length)} className="a-sy-bas" />
      <section id="cases" className="a-izgara a-is-izgara" aria-label={t.vakalar}>
        {vakalar.map((is) => <VakaKaro key={is.slug} is={is} d={d} t={t} />)}
      </section>
      <HerSey />
    </div>
  );
};

export default Isler;
