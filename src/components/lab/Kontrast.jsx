import React, { useState } from "react";

// 13 · Kontrast ölçer: WCAG 2.x göreli parlaklık formülü (sRGB → doğrusal) ile oran hesaplanır; AA/AAA eşikleri
// normal ve büyük yazı için ayrı denetlenir. Geçmeyen çiftte yazı renginin tonu korunarak açıklığı ikili arama ile
// kaydırılır ve AA'yı geçen en yakın renk önerilir.

const hexGecerli = (h) => /^#?[0-9a-f]{6}$/i.test(h) || /^#?[0-9a-f]{3}$/i.test(h);
const normal = (h) => { let x = h.replace("#", "").toLowerCase(); if (x.length === 3) x = x.split("").map((c) => c + c).join(""); return `#${x}`; };
const rgbAl = (h) => { const n = parseInt(normal(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const parlaklik = (h) => {
  const [r, g, b] = rgbAl(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const oran = (a, b) => { const x = parlaklik(a), y = parlaklik(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

const hsl = ([r, g, b]) => {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
};
const hex = (h, s, l) => {
  const f = (n) => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
// Yazı renginin tonunu ve doygunluğunu koruyup açıklığını, zemine göre doğru yönde, 4.5:1'i geçen ilk noktaya kaydır
const oneriBul = (yazi, zemin, hedef = 4.5) => {
  const [h, s, l] = hsl(rgbAl(yazi));
  const zeminAcik = parlaklik(zemin) > 0.18;
  let lo = zeminAcik ? 0 : l, hi = zeminAcik ? l : 1;
  if (oran(hex(h, s, zeminAcik ? 0 : 1), zemin) < hedef) return null;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2, gecer = oran(hex(h, s, m), zemin) >= hedef;
    if (zeminAcik) { if (gecer) lo = m; else hi = m; } else if (gecer) hi = m; else lo = m;
  }
  return hex(h, s, zeminAcik ? lo : hi);
};

const RenkSec = ({ ad, deger, onChange }) => {
  const [metin, setMetin] = useState(deger);
  const [onceki, setOnceki] = useState(deger);
  // Dışarıdan gelen değer yazılanla zaten aynı renkse metne dokunma: "#1d1" yazılırken "#11dd11"e dönüp kalmasın
  if (deger !== onceki) { setOnceki(deger); if (!hexGecerli(metin) || normal(metin) !== deger) setMetin(deger); }
  return (
    <div className="lbd-renk">
      <input type="color" value={deger} onChange={(e) => onChange(e.target.value)} aria-label={ad} />
      <label>
        {ad}
        <input className="lbd-girdi mono" value={metin} maxLength={7} spellCheck="false" autoComplete="off"
          onChange={(e) => { setMetin(e.target.value); if (hexGecerli(e.target.value)) onChange(normal(e.target.value)); }} />
      </label>
    </div>
  );
};

const Kontrast = ({ m }) => {
  const [yazi, setYazi] = useState("#86868b");
  const [zemin, setZemin] = useState("#f5f5f7");
  const r = oran(yazi, zemin);
  const esik = [[m.normal, "AA", 4.5], [m.normal, "AAA", 7], [m.buyuk, "AA", 3], [m.buyuk, "AAA", 4.5]];
  const oneri = r < 4.5 ? oneriBul(yazi, zemin) : null;

  return (
    <>
      <div className="lbd-kontrast">
        <div className="lbd-kontrast-on" style={{ background: zemin, color: yazi }}>
          <b>{m.ornek}</b>
          <span>{m.ornekAlt}</span>
        </div>
        <div style={{ display: "grid", gap: 8, alignContent: "start" }}>
          <RenkSec ad={m.yazi} deger={yazi} onChange={setYazi} />
          <RenkSec ad={m.zemin} deger={zemin} onChange={setZemin} />
          <button type="button" className="lbd-dugme" style={{ justifySelf: "start" }} onClick={() => { setYazi(zemin); setZemin(yazi); }}>{m.cevir}</button>
        </div>
      </div>
      <div className="lbd-oran" aria-live="polite">
        <b>{(Math.floor(r * 100) / 100).toFixed(2)}</b><span>: 1 · {m.oran}</span>
      </div>
      <div className="lbd-rozetler">
        {esik.map(([ad, duzey, e]) => (
          <div key={ad + duzey} className="lbd-rozet"><span>{ad} · {duzey}</span><em className={r >= e ? "gecti" : "kaldi"}>{r >= e ? m.gecti : m.kaldi}</em></div>
        ))}
      </div>
      {oneri && (
        <div className="lbd-oneri">
          <i style={{ background: oneri }} />
          <span>{m.oneri}: <code>{oneri}</code> · {oran(oneri, zemin).toFixed(2)}:1</span>
          <button type="button" className="lbd-dugme" onClick={() => setYazi(oneri)}>{m.uygula}</button>
        </div>
      )}
    </>
  );
};

export default Kontrast;
