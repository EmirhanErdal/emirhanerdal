import React, { useEffect, useRef, useState } from "react";
import { sahneKur, rgba } from "./ortak";
import { ALGORITMALAR } from "./siralamaMotoru";
import { Secim, Kaydirici, Olcum } from "./Kontroller";
import { useSayiBicim } from "@/dil";

// 06 · Sıralama: algoritmalar üreteç olarak yazıldı; her kare hız ayarı kadar adım oynatılır. Karşılaştırılan çubuklar
// mavi, son yazılan/takas edilen koyu çizilir. Sıralama bitince soldan sağa bir onay taraması geçer.

const HIZLAR = [0.25, 0.5, 1, 2, 3, 5, 8, 13, 24, 48];

const karistir = (n) => {
  const a = Array.from({ length: n }, (_, i) => (i + 1) / n);
  for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

const Siralama = ({ m }) => {
  const bicim = useSayiBicim();
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [algo, setAlgo] = useState("hizli");
  const [hiz, setHiz] = useState(6);
  const ayar = useRef({ algo: "hizli", hiz: 6 });
  const [calisiyor, setCalisiyor] = useState(false);
  const [say, setSay] = useState({ k: 0, d: 0 });

  useEffect(() => {
    const tuval = tuvalRef.current;
    let dizi = [], ust = null, birikim = 0, k = 0, d = 0, vurgu = [], yazilan = -1, tarama = -1, bitti = false, kare = 0, oto = true;
    let sh = null;

    const yeniDizi = (n) => { dizi = karistir(n); ust = null; k = 0; d = 0; vurgu = []; yazilan = -1; tarama = -1; bitti = false; };
    const basla = () => {
      if (bitti) yeniDizi(dizi.length);
      if (!ust) ust = ALGORITMALAR[ayar.current.algo](dizi);
      setCalisiyor(true); sh.uyandir();
    };
    const durdur = () => { sh.uyut(); setCalisiyor(false); };

    sh = sahneKur(tuval, {
      boyut: (s) => {
        const n = s.W < 600 ? 32 : 56;
        if (n !== dizi.length) { yeniDizi(n); if (!s.az && oto) ust = ALGORITMALAR[ayar.current.algo](dizi); }
      },
      adim: () => {
        kare++;
        if (oto) { oto = false; if (ust) setCalisiyor(true); }
        if (tarama >= 0) { tarama += Math.max(1, dizi.length / 40); if (tarama > dizi.length + 8) { tarama = -1; setCalisiyor(false); return false; } return true; }
        if (!ust) { setCalisiyor(false); return false; }
        birikim += HIZLAR[ayar.current.hiz - 1];
        while (birikim >= 1) {
          birikim--;
          const r = ust.next();
          if (r.done) { ust = null; bitti = true; vurgu = []; yazilan = -1; tarama = 0; setSay({ k, d }); return true; }
          const [t, a, b] = r.value;
          if (t === "k") { k++; vurgu = [a, b]; } else { d++; yazilan = a; if (t === "d") vurgu = [a, b]; }
        }
        if (kare % 5 === 0) setSay({ k, d });
        return true;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s, n = dizi.length;
        c.clearRect(0, 0, W, H);
        const pad = 16, ara = n > 40 ? 3 : 4, gen = Math.max(1, (W - pad * 2 - ara * (n - 1)) / n), yuk = Math.max(0, H - pad * 2);
        for (let i = 0; i < n; i++) {
          const h = Math.max(4, dizi[i] * yuk), x = pad + i * (gen + ara), y = H - pad - h;
          let renkC = rgba(renk.yazi, renk.koyu ? 0.28 : 0.16);
          if (bitti && (tarama < 0 || i < tarama)) renkC = renk.mavi;
          if (vurgu.includes(i)) renkC = renk.mavi;
          if (i === yazilan) renkC = renk.yazi;
          c.fillStyle = renkC;
          c.beginPath();
          if (c.roundRect) c.roundRect(x, y, gen, h, Math.min(4, gen / 2)); else c.rect(x, y, gen, h);
          c.fill();
        }
      },
    });

    api.current = {
      oynat: () => (sh.uyanikMi() && ust ? durdur() : basla()),
      karistir: () => { durdur(); yeniDizi(dizi.length); setSay({ k: 0, d: 0 }); sh.cizdir(); },
      algo: () => { if (!ust) return; ust = ALGORITMALAR[ayar.current.algo](dizi); k = 0; d = 0; setSay({ k, d }); },
    };
    return () => sh.yok();
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-sira"><canvas ref={tuvalRef} className="lbd-tuval" aria-hidden="true" /></div>
      <div className="lbd-arac">
        <Secim etiket="Algoritma" deger={algo} onChange={(a) => { setAlgo(a); ayar.current.algo = a; api.current?.algo(); }}
          secenekler={Object.entries(m.algo)} />
        <div className="lbd-dugmeler">
          <button type="button" className="lbd-dugme ana" onClick={() => api.current?.oynat()}>{calisiyor ? m.duraklat : m.baslat}</button>
          <button type="button" className="lbd-dugme" onClick={() => api.current?.karistir()}>{m.karistir}</button>
        </div>
      </div>
      <div className="lbd-kaylar">
        <Kaydirici ad={m.hiz} min={1} max={10} deger={hiz} onChange={(v) => { setHiz(v); ayar.current.hiz = v; }} goster={(v) => `${HIZLAR[v - 1]}×`} />
      </div>
      <Olcum ogeler={[[m.kars, bicim(say.k)], [m.takas, bicim(say.d)]]} />
    </>
  );
};

export default Siralama;
