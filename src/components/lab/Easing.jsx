import React, { useEffect, useRef, useState } from "react";
import { gorunurlukIzle, azHareketMi, sinirla } from "./ortak";
import { Secim } from "./Kontroller";

// 12 · Easing editörü: cubic-bezier eğrisinin iki tutamacı sürüklenir. Önizleme tarayıcının kendi animasyon motoruyla
// (Web Animations API) aynı cubic-bezier dizgesini oynatır; yani gördüğünüz, CSS'e yapıştıracağınız şeyin ta kendisi.
// Animasyonlar yalnız ekrandayken çalışır; hareket azaltma açıksa "Oynat"a basılana kadar durur.

const HAZIR = { ease: [0.25, 0.1, 0.25, 1], inout: [0.42, 0, 0.58, 1], apple: [0.28, 0.11, 0.32, 1], geri: [0.34, 1.56, 0.64, 1] };
const sx = (x) => 10 + x * 80, sy = (y) => 80 - y * 60;
const yuvarla = (v) => Math.round(v * 100) / 100;

const kareler = (css, a, b) => [
  { transform: a, offset: 0, easing: css }, { transform: b, offset: 0.42 },
  { transform: b, offset: 0.5, easing: css }, { transform: a, offset: 0.92 }, { transform: a, offset: 1 },
];

const Easing = ({ m }) => {
  const [p, setP] = useState(HAZIR.apple);
  const [hazir, setHazir] = useState("apple");
  const [kopya, setKopya] = useState(false);
  const svgRef = useRef(null), kizak1 = useRef(null), kizak2 = useRef(null), kutu = useRef(null), kok = useRef(null);
  const animler = useRef([]);
  const oynatRef = useRef(null);
  const tut = useRef(-1);
  const css = `cubic-bezier(${p.map(yuvarla).join(", ")})`;

  useEffect(() => {
    const ilkCss = `cubic-bezier(${HAZIR.apple.join(", ")})`;
    const zaman = { duration: 2600, iterations: Infinity };
    const a1 = kizak1.current.animate(kareler(ilkCss, "translateX(0)", "translateX(100%)"), zaman);
    const a2 = kizak2.current.animate(kareler("linear", "translateX(0)", "translateX(100%)"), zaman);
    const a3 = kutu.current.animate(kareler(ilkCss, "scale(0.45) rotate(-45deg)", "scale(1) rotate(0deg)"), zaman);
    animler.current = [a1, a3];
    const hepsi = [a1, a2, a3];
    const az = azHareketMi();
    hepsi.forEach((a) => a.pause());
    let baslatildi = !az;
    const birak = gorunurlukIzle(kok.current, (v) => hepsi.forEach((a) => (v && baslatildi ? a.play() : a.pause())));
    oynatRef.current = () => { baslatildi = true; hepsi.forEach((a) => { a.currentTime = 0; a.play(); }); };
    return () => { birak(); hepsi.forEach((a) => a.cancel()); };
  }, []);

  useEffect(() => {
    const [a1, a3] = animler.current;
    if (!a1) return;
    a1.effect.setKeyframes(kareler(css, "translateX(0)", "translateX(100%)"));
    a3.effect.setKeyframes(kareler(css, "scale(0.45) rotate(-45deg)", "scale(1) rotate(0deg)"));
  }, [css]);

  const nokta = (e) => {
    const r = svgRef.current.getBoundingClientRect();
    return [sinirla(((e.clientX - r.left) / r.width * 100 - 10) / 80, 0, 1), sinirla((80 - (e.clientY - r.top) / r.height * 100) / 60, -0.6, 1.6)];
  };
  const bas = (i) => (e) => { e.preventDefault(); tut.current = i; svgRef.current.setPointerCapture(e.pointerId); };
  const hareket = (e) => {
    if (tut.current < 0) return;
    const [x, y] = nokta(e), y2 = [...p];
    y2[tut.current * 2] = x; y2[tut.current * 2 + 1] = y;
    setP(y2); setHazir("");
  };
  const birak = () => { tut.current = -1; };
  const tus = (i) => (e) => {
    const d = { ArrowLeft: [-0.01, 0], ArrowRight: [0.01, 0], ArrowUp: [0, 0.01], ArrowDown: [0, -0.01] }[e.key];
    if (!d) return;
    e.preventDefault();
    const y2 = [...p], k = e.shiftKey ? 10 : 1;
    y2[i * 2] = sinirla(y2[i * 2] + d[0] * k, 0, 1); y2[i * 2 + 1] = sinirla(y2[i * 2 + 1] + d[1] * k, -0.6, 1.6);
    setP(y2); setHazir("");
  };
  const kopyala = () => {
    navigator.clipboard?.writeText(css).then(() => { setKopya(true); setTimeout(() => setKopya(false), 1600); }, () => {});
  };

  const [x1, y1, x2, y2] = p;
  return (
    <>
      <Secim etiket="Hazır eğriler" deger={hazir} onChange={(k) => { setHazir(k); setP(HAZIR[k]); }}
        secenekler={Object.entries(m.hazir)} />
      <div ref={kok} className="lbd-easing">
        <div className="lbd-egri">
          <svg ref={svgRef} viewBox="0 0 100 100" onPointerMove={hareket} onPointerUp={birak} onPointerCancel={birak} role="img" aria-label={css}>
            <rect x="10" y="20" width="80" height="60" rx="2" fill="none" stroke="var(--a-gri-2)" strokeWidth="0.6" />
            <line x1="10" y1="80" x2="90" y2="20" stroke="var(--a-cizgi)" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(x1)} y2={sy(y1)} stroke="var(--a-ucuncu)" strokeWidth="0.6" />
            <line x1={sx(1)} y1={sy(1)} x2={sx(x2)} y2={sy(y2)} stroke="var(--a-ucuncu)" strokeWidth="0.6" />
            <path d={`M ${sx(0)} ${sy(0)} C ${sx(x1)} ${sy(y1)}, ${sx(x2)} ${sy(y2)}, ${sx(1)} ${sy(1)}`} fill="none" stroke="var(--a-yazi)" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx={sx(0)} cy={sy(0)} r="1.6" fill="var(--a-yazi)" />
            <circle cx={sx(1)} cy={sy(1)} r="1.6" fill="var(--a-yazi)" />
            {[[x1, y1], [x2, y2]].map(([x, y], i) => (
              <g key={i} className="tut" onPointerDown={bas(i)} tabIndex={0} role="slider" aria-label={`P${i + 1}`} aria-valuetext={`${yuvarla(x)}, ${yuvarla(y)}`} onKeyDown={tus(i)}>
                <circle cx={sx(x)} cy={sy(y)} r="7" fill="transparent" />
                <circle cx={sx(x)} cy={sy(y)} r="3.2" fill="var(--a-mavi)" stroke="var(--a-zemin)" strokeWidth="1.2" />
              </g>
            ))}
          </svg>
        </div>
        <div className="lbd-onizleme">
          <div className="lbd-ray"><b ref={kizak1} className="lbd-kizak"><i /></b></div>
          <div className="lbd-ray soluk"><b ref={kizak2} className="lbd-kizak"><i /></b><span>{m.dogrusal}</span></div>
          <div className="lbd-kutu-on"><b ref={kutu} /></div>
        </div>
      </div>
      <div className="lbd-css">
        <code>{css}</code>
        <button type="button" className="lbd-dugme" onClick={() => oynatRef.current?.()}>{m.oynat}</button>
        <button type="button" className="lbd-dugme ana" onClick={kopyala}>{kopya ? m.kopyalandi : m.kopyala}</button>
      </div>
    </>
  );
};

export default Easing;
