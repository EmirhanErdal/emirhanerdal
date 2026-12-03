import React from "react";

// Deneylerin ortak denetimleri: Apple tarzı kaydırıcı ve bölümlü seçim düğmesi (segmented control).

export const Kaydirici = ({ ad, deger, min, max, adim = 1, onChange, goster }) => {
  const y = ((deger - min) / (max - min)) * 100;
  return (
    <label className="lbd-kay">
      <span>{ad}</span>
      <input type="range" min={min} max={max} step={adim} value={deger} style={{ "--y": `${y}%` }}
        onChange={(e) => onChange(Number(e.target.value))} />
      <output className="mono">{goster ? goster(deger) : deger}</output>
    </label>
  );
};

export const Secim = ({ secenekler, deger, onChange, etiket }) => (
  <div className="lbd-secim" role="group" aria-label={etiket}>
    {secenekler.map(([k, ad]) => (
      <button key={k} type="button" aria-pressed={deger === k} onClick={() => onChange(k)}>{ad}</button>
    ))}
  </div>
);

export const Olcum = ({ ogeler }) => (
  <dl className="lbd-olcum">
    {ogeler.map(([ad, deger, sinif], i) => (
      <div key={i}><dt>{ad}</dt><dd className={sinif}>{deger}</dd></div>
    ))}
  </dl>
);
