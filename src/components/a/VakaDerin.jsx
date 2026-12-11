import React from "react";
import { BuyukBaslik, Yuksel } from "@/components/a/parcalar";
import { MIMARI, DERIN } from "@/content/vakaDerin";
import "@/styles/a-vaka-derin.css";

// Vaka sayfasının derin bölümleri: kararlar ve bedelleri, mimari şema (tourpigo ailesi), depodan gerçek kod parçası.
const METIN = {
  en: { kararUst: "Decisions", karar: "The decisions.\n*And* *their* *cost.*", neden: "Why", bedel: "Trade-off",
    mimariUst: "Architecture", mimari: "Four apps.\n*One* *database.*", fonk: "Edge functions", kodUst: "Code", kod: "From the\n*repository.*" },
  tr: { kararUst: "Kararlar", karar: "Kararlar.\n*Ve* *bedelleri.*", neden: "Neden", bedel: "Bedeli",
    mimariUst: "Mimari", mimari: "Dört uygulama.\n*Tek* *veritabanı.*", fonk: "Edge functions", kodUst: "Kod", kod: "Depodan\n*bir* *parça.*" },
};

// Basit vurgulama: yorum satırları ve SQL/TS anahtar kelimeleri. Metin olduğu gibi kalır (kopyalanabilir).
const ANAHTAR = {
  sql: /\b(create|or|replace|function|returns|trigger|language|set|as|declare|begin|end|select|into|from|where|if|then|raise|exception|return|null|constraint|after|before|insert|update|delete|on|deferrable|initially|deferred|for|each|row|execute|numeric|int)\b/g,
  ts: /\b(if|return|const|let|await|async|import|from|export|type|null|true|false)\b/g,
};
// HTML dizgesi üretilmez, doğrudan React öğeleri: sayfada innerHTML kalmaz (Trusted Types, src/main.jsx).
const anahtarBoya = (p, dil, k) => p.split(ANAHTAR[dil]).map((q, j) => (j % 2 ? <span key={`${k}-${j}`} className="kd-anahtar">{q}</span> : q));
const satirBoya = (satir, dil, i) => {
  const t = satir.trim();
  if (t === "…") return <span key={i} className="kd-atla">…</span>;
  if (t.startsWith("--") || t.startsWith("//") || t.startsWith("/*") || t.startsWith("*")) return <span key={i} className="kd-yorum">{satir}</span>;
  // dizgeleri ayır, kalan kısımda anahtar kelimeleri boya
  return (
    <React.Fragment key={i}>
      {satir.split(/('[^']*'|"[^"]*")/).map((p, j) => (j % 2 ? <span key={j} className="kd-dizge">{p}</span> : anahtarBoya(p, dil, j)))}
    </React.Fragment>
  );
};

const Kararlar = ({ k, t }) => (
  <section id="decisions" className="a-vd-kararlar" aria-labelledby="a-vd-karar-baslik">
    <BuyukBaslik id="a-vd-karar-baslik" ust={t.kararUst} baslik={t.karar} className="orta" />
    <ol className="a-vd-kartlar">
      {k.map(([baslik, neden, bedel], i) => (
        <Yuksel as="li" key={baslik} gecikme={i * 0.08} className="a-vd-kart">
          <span className="a-vd-no">{String(i + 1).padStart(2, "0")}</span>
          <h3>{baslik}</h3>
          <p><b>{t.neden}.</b> {neden}</p>
          <p className="bedel"><b>{t.bedel}.</b> {bedel}</p>
        </Yuksel>
      ))}
    </ol>
  </section>
);

const Mimari = ({ slug, d, t }) => (
  <section id="architecture" className="a-vd-mimari" aria-labelledby="a-vd-mimari-baslik">
    <BuyukBaslik id="a-vd-mimari-baslik" ust={t.mimariUst} baslik={t.mimari} alt={MIMARI.yigin[d]} className="orta" />
    <figure className="a-vd-sema">
      <ul className="a-vd-uyg" aria-label={d === "tr" ? "Uygulamalar" : "Apps"}>
        {MIMARI.uygulamalar.map((u) => (
          <li key={u.slug} className={u.slug === slug ? "bu" : undefined} aria-current={u.slug === slug ? "page" : undefined}>
            <b>{u.ad}</b><span>{u[d]}</span>
          </li>
        ))}
      </ul>
      <span className="a-vd-ok" aria-hidden="true" />
      <div className="a-vd-db">
        <b>{MIMARI.veritabani.ad}</b>
        <ul>{MIMARI.veritabani[d].map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <span className="a-vd-ok" aria-hidden="true" />
      <div className="a-vd-fonk">
        <b>{t.fonk}</b>
        <ul>{MIMARI.fonksiyonlar[d].map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
    </figure>
  </section>
);

const Kod = ({ kod, d, t }) => (
  <section id="code" className="a-vd-kod" aria-labelledby="a-vd-kod-baslik">
    <BuyukBaslik id="a-vd-kod-baslik" ust={t.kodUst} baslik={t.kod} alt={kod[d]} className="orta" />
    <figure className="a-vd-pencere">
      <figcaption><span aria-hidden="true"><i /><i /><i /></span>{kod.dosya}</figcaption>
      <pre tabIndex={0}><code>{kod.metin.split("\n").flatMap((s, i) => (i ? ["\n", satirBoya(s, kod.dil, i)] : [satirBoya(s, kod.dil, i)]))}</code></pre>
    </figure>
  </section>
);

const VakaDerin = ({ slug, d }) => {
  const t = METIN[d];
  const x = DERIN[slug];
  const mimari = MIMARI.uyeler.includes(slug);
  if (!x && !mimari) return null;
  return (
    <>
      {x?.kararlar ? <Kararlar k={x.kararlar[d]} t={t} /> : null}
      {mimari ? <Mimari slug={slug} d={d} t={t} /> : null}
      {x?.kod ? <Kod kod={x.kod} d={d} t={t} /> : null}
    </>
  );
};

export default VakaDerin;
