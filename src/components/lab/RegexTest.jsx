import React, { useEffect, useRef, useState } from "react";

// 19 · Regex test aracı: desen regexIsci.js'te (Web Worker) çalışır. Yanıt 400 ms içinde gelmezse iş parçacığı
// sonlandırılıp yenisi kurulur; felaket geri izleme sayfayı kilitleyemez. Eşleşmeler metin içinde vurgulanır,
// yakalama grupları ayrıca listelenir. Girdi 150 ms beklenip (debounce) gönderilir.

const HAZIR = {
  tr: {
    eposta: ["[\\w.+-]+@[\\w-]+\\.[\\w.]+", "gi", "Formdaki adresler: ad.soyad@ornek.com, destek@alan-adi.dev ve bir de hatalı@adres yazılmış."],
    tarih: ["\\b(\\d{2})\\.(\\d{2})\\.(\\d{4})\\b", "g", "Toplantılar 03.12.2026, 15.01.2027 ve 1.2.2027 tarihlerinde; sonuncusu biçime uymuyor."],
    felaket: ["^(a+)+$", "", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab"],
  },
  en: {
    eposta: ["[\\w.+-]+@[\\w-]+\\.[\\w.]+", "gi", "Addresses in the form: name.surname@example.com, support@domain.dev and one broken@address."],
    tarih: ["\\b(\\d{2})\\.(\\d{2})\\.(\\d{4})\\b", "g", "Meetings on 03.12.2026, 15.01.2027 and 1.2.2027; the last one doesn't fit the format."],
    felaket: ["^(a+)+$", "", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaab"],
  },
};
const BAYRAKLAR = ["g", "i", "m", "s", "u"];

const RegexTest = ({ m, dil = "tr" }) => {
  const H = HAZIR[dil] || HAZIR.en;
  const [desen, setDesen] = useState(H.eposta[0]);
  const [bayrak, setBayrak] = useState(H.eposta[1]);
  const [metin, setMetin] = useState(H.eposta[2]);
  const [sonuc, setSonuc] = useState({ durum: "bekle", eslesme: [], sure: 0 });
  const isci = useRef(null);
  const sayac = useRef(0);

  useEffect(() => () => { isci.current?.terminate(); isci.current = null; }, []);

  useEffect(() => {
    const id = ++sayac.current;
    let bekci = 0;
    const gonder = setTimeout(() => {
      if (!desen) { setSonuc({ durum: "bos", eslesme: [], sure: 0 }); return; }
      if (!isci.current) isci.current = new Worker(new URL("./regexIsci.js", import.meta.url), { type: "module" });
      const w = isci.current, t0 = performance.now();
      w.onmessage = (e) => {
        if (e.data.id !== sayac.current) return;
        clearTimeout(bekci);
        const sure = performance.now() - t0;
        setSonuc(e.data.hata ? { durum: "hata", hata: e.data.hata, eslesme: [], sure } : { durum: "tamam", eslesme: e.data.sonuc, sure });
      };
      w.postMessage({ id, kaynak: desen, bayrak, metin: metin.slice(0, 5000) });
      bekci = setTimeout(() => {
        w.terminate(); if (isci.current === w) isci.current = null;
        setSonuc({ durum: "zaman", eslesme: [], sure: 400 });
      }, 400);
    }, 150);
    return () => { clearTimeout(gonder); clearTimeout(bekci); };
  }, [desen, bayrak, metin]);

  const uygula = (k) => { const [d, b, t] = H[k]; setDesen(d); setBayrak(b); setMetin(t); };
  const bayrakCevir = (f) => setBayrak((b) => (b.includes(f) ? b.replace(f, "") : BAYRAKLAR.filter((x) => b.includes(x) || x === f).join("")));

  // vurgulu metin
  const parcalar = [];
  let i = 0;
  if (sonuc.durum === "tamam") {
    sonuc.eslesme.forEach((e, k) => {
      if (e.i > i) parcalar.push(metin.slice(i, e.i));
      parcalar.push(<mark key={k}>{metin.slice(e.i, e.i + e.l) || "​"}</mark>);
      i = Math.max(i, e.i + e.l);
    });
  }
  parcalar.push(metin.slice(i));
  const gruplar = sonuc.durum === "tamam" ? sonuc.eslesme.filter((e) => e.g.length).slice(0, 6) : [];

  return (
    <>
      <div className="lbd-dugmeler">
        {Object.entries(m.hazir).map(([k, ad]) => <button key={k} type="button" className="lbd-dugme" onClick={() => uygula(k)}>{ad}</button>)}
      </div>
      <div className={`lbd-regex-desen${sonuc.durum === "hata" || sonuc.durum === "zaman" ? " hata" : ""}`}>
        <span>/</span>
        <input value={desen} onChange={(e) => setDesen(e.target.value)} spellCheck="false" autoComplete="off" aria-label={m.desen} />
        <span>/</span>
        <div className="lbd-bayraklar">
          {BAYRAKLAR.map((f) => <button key={f} type="button" aria-pressed={bayrak.includes(f)} onClick={() => bayrakCevir(f)}>{f}</button>)}
        </div>
      </div>
      <textarea className="lbd-alan mono" rows={3} value={metin} onChange={(e) => setMetin(e.target.value)} spellCheck="false" aria-label={m.metin} />
      <pre className="lbd-vurgu" aria-live="polite">{parcalar}</pre>
      <p className={`lbd-durum${sonuc.durum === "hata" || sonuc.durum === "zaman" ? " hata" : ""}`}>
        {sonuc.durum === "tamam" && (sonuc.eslesme.length ? <><b>{sonuc.eslesme.length}</b> {m.eslesme} · {sonuc.sure.toFixed(1)} ms</> : m.yok)}
        {sonuc.durum === "hata" && sonuc.hata}
        {sonuc.durum === "zaman" && m.zaman}
      </p>
      {gruplar.length > 0 && (
        <ul className="lbd-gruplar">
          {gruplar.map((e, k) => <li key={k}>{e.g.map((g, j) => <span key={j}>{j ? " · " : ""}${j + 1} <b>{g ?? "∅"}</b></span>)}</li>)}
        </ul>
      )}
    </>
  );
};

export default RegexTest;
