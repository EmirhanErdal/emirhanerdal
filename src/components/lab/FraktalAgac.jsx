import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum, rgba } from "./ortak";
import { Kaydirici } from "./Kontroller";
import { useSayiBicim } from "@/dil";

// 15 · Fraktal ağaç: tek bir özyineli fonksiyon; her dal iki kısa dala ayrılır. Sol ve sağ dallar bilerek farklı
// açı ve uzunlukta (doğal görünsün, simetrik bir yıldız deseni oluşmasın). Çizgiler derinliğe göre gruplanıp her
// düzey tek bir yol olarak çizilir; 4000 dal bile tek karede rahatça çizilir. İmlecin yatay konumu rüzgârı belirler.

const FraktalAgac = ({ m }) => {
  const bicim = useSayiBicim();
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [ayar, setAyar] = useState({ aci: 24, derinlik: 10, oran: 0.74 });
  const ayarRef = useRef(ayar);
  const degistir = (k, v) => { const y = { ...ayarRef.current, [k]: v }; ayarRef.current = y; setAyar(y); api.current?.ciz(); };

  useEffect(() => {
    const tuval = tuvalRef.current;
    let ruzgar = 0, hedef = 0, sh = null;
    const duzeyler = [];

    const buyut = (x, y, aci, uzun, d, en, t) => {
      const x2 = x + Math.cos(aci) * uzun, y2 = y + Math.sin(aci) * uzun;
      (duzeyler[d] ||= []).push(x, y, x2, y2);
      if (d >= en) return;
      const A = ayarRef.current, a = (A.aci * Math.PI) / 180;
      const salin = ruzgar * 0.05 * (d + 1) / en + Math.sin(t * 1.4 + d * 0.7) * 0.012 * d;
      buyut(x2, y2, aci - a + salin, uzun * A.oran, d + 1, en, t);
      buyut(x2, y2, aci + a * 0.78 + salin, uzun * A.oran * 0.9, d + 1, en, t);
    };

    sh = sahneKur(tuval, {
      adim: (dt) => { ruzgar += (hedef - ruzgar) * Math.min(1, dt * 3); return true; },
      ciz: (s) => {
        const { c, W, H, renk } = s, A = ayarRef.current;
        c.clearRect(0, 0, W, H);
        for (const d of duzeyler) if (d) d.length = 0;
        const kok = Math.min(H * 0.27, W * 0.3);
        buyut(W / 2, H - 6, -Math.PI / 2 + ruzgar * 0.03, kok, 0, A.derinlik - 1, s.az ? 0 : s.t);
        c.lineCap = "round";
        for (let d = 0; d < A.derinlik; d++) {
          const L = duzeyler[d]; if (!L || !L.length) continue;
          const t = d / Math.max(1, A.derinlik - 1);
          c.strokeStyle = d === A.derinlik - 1 ? rgba(renk.mavi, 0.75) : rgba(renk.yazi, 0.92 - t * 0.5);
          c.lineWidth = Math.max(0.7, 10 * Math.pow(0.66, d));
          c.beginPath();
          for (let i = 0; i < L.length; i += 4) { c.moveTo(L[i], L[i + 1]); c.lineTo(L[i + 2], L[i + 3]); }
          c.stroke();
        }
      },
    });

    const hareket = (e) => { const p = konum(e, tuval); hedef = (p.x / sh.W) * 2 - 1; if (sh.az) { ruzgar = hedef; sh.cizdir(); } };
    const cik = () => { hedef = 0; if (sh.az) { ruzgar = 0; sh.cizdir(); } };
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerdown", hareket);
    tuval.addEventListener("pointerleave", cik);
    api.current = { ciz: () => sh.cizdir() };
    return () => { sh.yok(); tuval.removeEventListener("pointermove", hareket); tuval.removeEventListener("pointerdown", hareket); tuval.removeEventListener("pointerleave", cik); };
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-agac">
        <canvas ref={tuvalRef} className="lbd-tuval lbd-kaydir" aria-hidden="true" />
        <p className="lbd-not sag ust">{bicim(2 ** ayar.derinlik - 1)} {m.dal}</p>
      </div>
      <div className="lbd-kaylar">
        <Kaydirici ad={m.aci} min={8} max={42} deger={ayar.aci} onChange={(v) => degistir("aci", v)} goster={(v) => `${v}°`} />
        <Kaydirici ad={m.derinlik} min={2} max={12} deger={ayar.derinlik} onChange={(v) => degistir("derinlik", v)} />
        <Kaydirici ad={m.oran} min={0.6} max={0.8} adim={0.01} deger={ayar.oran} onChange={(v) => degistir("oran", v)} goster={(v) => v.toFixed(2)} />
      </div>
    </>
  );
};

export default FraktalAgac;
