import React, { useEffect, useRef, useState } from "react";
import { Olcum } from "./Kontroller";

// 22 · Yazma hızı: süre ilk tuşla başlar. Hız standart tanımla hesaplanır (5 karakter = 1 kelime, yalnız doğru
// karakterler sayılır); doğruluk, basılan her tuşun doğru olup olmadığından çıkar (silinen hatalar da sayılır).

const YazmaHizi = ({ m, cumleler }) => {
  const [sira, setSira] = useState(0);
  const [yazilan, setYazilan] = useState("");
  const [bas, setBas] = useState(0);
  const [bitis, setBitis] = useState(0);
  const [tus, setTus] = useState({ toplam: 0, dogru: 0 });
  const [simdi, setSimdi] = useState(0);
  const girdi = useRef(null);
  const saat = useRef(0);
  const hedef = cumleler[sira % cumleler.length];
  const odakla = useRef(false);
  useEffect(() => { const s = saat; return () => clearInterval(s.current); }, []);
  // "Yeni cümle"den sonra girdi, devre dışılığı kalktıktan sonra odaklanır (tıklama anında hâlâ disabled)
  useEffect(() => { if (odakla.current) { odakla.current = false; girdi.current?.focus(); } }, [sira]);

  const degis = (e) => {
    if (bitis) return;
    const v = e.target.value.slice(0, hedef.length);
    const t = performance.now();
    let b = bas;
    if (!b) {
      b = t; setBas(t);
      clearInterval(saat.current);
      saat.current = setInterval(() => setSimdi(performance.now()), 250);
    }
    if (v.length > yazilan.length) {
      const yeni = v.slice(yazilan.length);
      let d = 0;
      for (let i = 0; i < yeni.length; i++) if (yeni[i] === hedef[yazilan.length + i]) d++;
      setTus((x) => ({ toplam: x.toplam + yeni.length, dogru: x.dogru + d }));
    }
    setYazilan(v); setSimdi(t);
    if (v === hedef) { setBitis(t); clearInterval(saat.current); }
  };
  const yeni = () => {
    clearInterval(saat.current);
    setSira((s) => s + 1); setYazilan(""); setBas(0); setBitis(0); setTus({ toplam: 0, dogru: 0 }); setSimdi(0);
    odakla.current = true;
  };

  let dogruKar = 0;
  for (let i = 0; i < yazilan.length; i++) if (yazilan[i] === hedef[i]) dogruKar++;
  const sn = bas ? ((bitis || simdi || bas) - bas) / 1000 : 0;
  const wpm = sn > 0.5 ? Math.round((dogruKar / 5) / (sn / 60)) : 0;
  const dogruluk = tus.toplam ? Math.round((tus.dogru / tus.toplam) * 100) : 100;

  return (
    <>
      <div className="lbd-yazma" onClick={() => girdi.current?.focus()}>
        <p className="lbd-cumle" aria-hidden="true">
          {hedef.split("").map((ch, i) => (
            <span key={i} className={i < yazilan.length ? (yazilan[i] === ch ? "d" : "y") : i === yazilan.length && !bitis ? "s" : ""}>{ch}</span>
          ))}
        </p>
        <div className="lbd-ilerleme"><i style={{ width: `${(yazilan.length / hedef.length) * 100}%` }} /></div>
        <input ref={girdi} className="lbd-girdi" value={yazilan} onChange={degis} placeholder={m.yaz} aria-label={hedef}
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck="false" disabled={!!bitis} />
      </div>
      <div className="lbd-arac">
        <Olcum ogeler={[[m.dk, wpm, bitis ? "mavi" : ""], [m.dogruluk, `${dogruluk}%`], [m.sure, sn.toFixed(1)]]} />
        <button type="button" className="lbd-dugme ana" onClick={yeni}>{bitis ? `${m.bitti} · ${m.yeni}` : m.yeni}</button>
      </div>
    </>
  );
};

export default YazmaHizi;
