import React, { useEffect, useRef, useState } from "react";
import { sahneKur, rgba } from "./ortak";
import { Kaydirici } from "./Kontroller";

// 18 · Harmonograf: iki dik sarkacın sönümlü salınımı, x = e^(−d·t)·sin(fx·t + φ), y = e^(−d·t)·sin((fy + δ)·t).
// Küçük δ kayması eğrinin yavaşça dönmesini ve o tanıdık katmanlı dokuyu verir. Eğri bir kez hesaplanır, sonra
// kalem gibi üç saniyede çizilir; çizim bitince döngü uyur.

const N = 12000;

const rastgeleAyar = () => {
  const fx = 1 + Math.floor(Math.random() * 6);
  let fy = 1 + Math.floor(Math.random() * 6);
  if (fy === fx) fy = (fy % 6) + 1;
  return { fx, fy, faz: Math.round(Math.random() * 180), sonum: 2 + Math.round(Math.random() * 8) };
};

const Harmonograf = ({ m }) => {
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [ayar, setAyar] = useState({ fx: 3, fy: 2, faz: 90, sonum: 4 });
  const ayarRef = useRef(ayar);
  const degistir = (y) => { ayarRef.current = y; setAyar(y); api.current?.yeniden(); };

  useEffect(() => {
    const tuval = tuvalRef.current;
    const X = new Float32Array(N), Y = new Float32Array(N);
    let cizilen = 0, sh = null;

    const hesapla = () => {
      const A = ayarRef.current, d = A.sonum / 1000, T = Math.min(900, 3.2 / d), faz = (A.faz * Math.PI) / 180, delta = 0.004;
      for (let i = 0; i < N; i++) {
        const t = (i / N) * T, s = Math.exp(-d * t);
        X[i] = s * Math.sin(A.fx * t + faz); Y[i] = s * Math.sin((A.fy + delta) * t);
      }
    };
    sh = sahneKur(tuval, {
      otomatik: false,
      gorunurluk: (v) => { if (v && cizilen === 0 && !sh.az) sh.uyandir(); },
      adim: (dt) => { cizilen = Math.min(N, cizilen + (N / 3) * dt); return cizilen < N; },
      ciz: (s) => {
        const { c, W, H, renk } = s, r = Math.min(W, H) * 0.42, k = Math.floor(s.az ? N : cizilen);
        c.clearRect(0, 0, W, H);
        if (k < 2) return;
        c.strokeStyle = rgba(renk.yazi, renk.koyu ? 0.62 : 0.55); c.lineWidth = 0.8; c.lineJoin = "round";
        c.beginPath(); c.moveTo(W / 2 + X[0] * r, H / 2 + Y[0] * r);
        for (let i = 1; i < k; i++) c.lineTo(W / 2 + X[i] * r, H / 2 + Y[i] * r);
        c.stroke();
        if (k < N) {
          const px = W / 2 + X[k - 1] * r, py = H / 2 + Y[k - 1] * r;
          c.fillStyle = rgba(renk.mavi, 0.2); c.beginPath(); c.arc(px, py, 9, 0, Math.PI * 2); c.fill();
          c.fillStyle = renk.mavi; c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fill();
        }
      },
    });
    hesapla();
    sh.cizdir();
    api.current = { yeniden: () => { hesapla(); cizilen = 0; if (sh.az) sh.cizdir(); else sh.uyandir(); } };
    return () => sh.yok();
  }, []);

  const ayarla = (k, v) => degistir({ ...ayarRef.current, [k]: v });
  return (
    <>
      <div className="lbd-sahne lbd-harmo">
        <canvas ref={tuvalRef} className="lbd-tuval" aria-hidden="true" />
        <p className="lbd-not">{ayar.fx} : {ayar.fy} · φ {ayar.faz}°</p>
      </div>
      <div className="lbd-kaylar">
        <Kaydirici ad={m.x} min={1} max={6} deger={ayar.fx} onChange={(v) => ayarla("fx", v)} />
        <Kaydirici ad={m.y} min={1} max={6} deger={ayar.fy} onChange={(v) => ayarla("fy", v)} />
        <Kaydirici ad={m.faz} min={0} max={180} deger={ayar.faz} onChange={(v) => ayarla("faz", v)} goster={(v) => `${v}°`} />
        <Kaydirici ad={m.sonum} min={1} max={12} deger={ayar.sonum} onChange={(v) => ayarla("sonum", v)} />
      </div>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme ana" onClick={() => degistir(rastgeleAyar())}>{m.rastgele}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.yeniden()}>{m.ciz}</button>
      </div>
    </>
  );
};

export default Harmonograf;
