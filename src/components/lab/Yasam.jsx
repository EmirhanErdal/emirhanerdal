import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum } from "./ortak";
import { Olcum } from "./Kontroller";
import { useSayiBicim } from "@/dil";

// 07 · Conway'in yaşam oyunu: kenarları birbirine bağlı (simit) ızgara, iki Uint8Array arasında gidip gelen nesiller.
// Saniyede 14 nesil; parmakla/imleçle hücre çizilir. Planör tabancası RLE biçiminden okunur.

const TABANCA = "24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!";
const rleOku = (rle) => {
  const hucreler = [];
  let x = 0, y = 0, sayi = "";
  for (const ch of rle) {
    if (ch >= "0" && ch <= "9") { sayi += ch; continue; }
    const n = sayi ? Number(sayi) : 1; sayi = "";
    if (ch === "b") x += n;
    else if (ch === "o") { for (let i = 0; i < n; i++) hucreler.push([x + i, y]); x += n; }
    else if (ch === "$") { y += n; x = 0; }
  }
  return hucreler;
};

const Yasam = ({ m }) => {
  const bicim = useSayiBicim();
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [oynuyor, setOynuyor] = useState(false);
  const [say, setSay] = useState({ nesil: 0, nufus: 0 });

  useEffect(() => {
    const tuval = tuvalRef.current;
    let sut = 0, sat = 0, h = 10, ox = 0, oy = 0, a = new Uint8Array(0), b = new Uint8Array(0), yas = new Uint8Array(0);
    let nesil = 0, birikim = 0, oyna = false, ciziyor = -1, sh = null;

    const nufus = () => { let n = 0; for (let i = 0; i < a.length; i++) n += a[i]; return n; };
    const bildir = () => setSay({ nesil, nufus: nufus() });
    const rastgele = () => { for (let i = 0; i < a.length; i++) { a[i] = Math.random() < 0.22 ? 1 : 0; yas[i] = a[i] ? 8 : 0; } nesil = 0; };
    const tabanca = () => {
      a.fill(0); yas.fill(0); nesil = 0;
      const hc = rleOku(TABANCA), x0 = Math.max(1, ((sut - 36) / 2) | 0), y0 = Math.max(1, Math.min(4, sat - 10));
      for (const [x, y] of hc) { const i = ((y0 + y) % sat) * sut + ((x0 + x) % sut); a[i] = 1; yas[i] = 8; }
    };
    const adimAt = () => {
      for (let y = 0; y < sat; y++) {
        const yu = ((y - 1 + sat) % sat) * sut, ya = ((y + 1) % sat) * sut, yy = y * sut;
        for (let x = 0; x < sut; x++) {
          const xs = (x - 1 + sut) % sut, xg = (x + 1) % sut;
          const n = a[yu + xs] + a[yu + x] + a[yu + xg] + a[yy + xs] + a[yy + xg] + a[ya + xs] + a[ya + x] + a[ya + xg];
          const i = yy + x, canli = a[i] ? (n === 2 || n === 3) : n === 3;
          b[i] = canli ? 1 : 0;
          yas[i] = canli ? Math.min(255, yas[i] + 1) : 0;
        }
      }
      [a, b] = [b, a]; nesil++;
    };

    sh = sahneKur(tuval, {
      otomatik: false,
      boyut: (s) => {
        h = s.W < 600 ? 8 : 10;
        const ys = Math.floor(s.W / h), yt = Math.floor(s.H / h);
        ox = (s.W - ys * h) / 2; oy = (s.H - yt * h) / 2;
        if (ys === sut && yt === sat) return;
        sut = ys; sat = yt; a = new Uint8Array(sut * sat); b = new Uint8Array(sut * sat); yas = new Uint8Array(sut * sat);
        tabanca();
        if (!s.az) { oyna = true; s.uyandir(); }
      },
      adim: (dt) => {
        if (!oyna) return false;
        birikim += dt * 14;
        let n = 0;
        while (birikim >= 1 && n < 3) { birikim--; adimAt(); n++; }
        if (n && nesil % 4 === 0) bildir();
        return true;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s;
        c.clearRect(0, 0, W, H);
        const r = h - 1.5;
        // genç hücreler mavi, yerleşik olanlar yazı renginde
        c.fillStyle = renk.yazi; c.beginPath();
        for (let i = 0; i < a.length; i++) if (a[i] && yas[i] > 3) c.rect(ox + (i % sut) * h + 0.75, oy + ((i / sut) | 0) * h + 0.75, r, r);
        c.fill();
        c.fillStyle = renk.mavi; c.beginPath();
        for (let i = 0; i < a.length; i++) if (a[i] && yas[i] <= 3) c.rect(ox + (i % sut) * h + 0.75, oy + ((i / sut) | 0) * h + 0.75, r, r);
        c.fill();
      },
    });

    const hucre = (e) => {
      const p = konum(e, tuval), x = Math.floor((p.x - ox) / h), y = Math.floor((p.y - oy) / h);
      return x < 0 || y < 0 || x >= sut || y >= sat ? -1 : y * sut + x;
    };
    let deger = 1, son = -1;
    const bas = (e) => {
      const i = hucre(e); if (i < 0) return;
      tuval.setPointerCapture(e.pointerId);
      deger = a[i] ? 0 : 1; ciziyor = e.pointerId; son = i;
      a[i] = deger; yas[i] = 0; sh.cizdir(); bildir();
    };
    const hareket = (e) => {
      if (ciziyor !== e.pointerId) return;
      const i = hucre(e); if (i < 0 || i === son) return;
      son = i; a[i] = deger; yas[i] = 0;
      if (!sh.uyanikMi()) sh.cizdir();
    };
    const birak = () => { ciziyor = -1; bildir(); };
    tuval.addEventListener("pointerdown", bas);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointercancel", birak);

    const kontrol = () => { setOynuyor(oyna); if (oyna) sh.uyandir(); else { sh.uyut(); sh.cizdir(); } bildir(); };
    api.current = {
      oynat: () => { oyna = !oyna; kontrol(); },
      adim: () => { oyna = false; adimAt(); kontrol(); },
      rastgele: () => { rastgele(); sh.cizdir(); bildir(); },
      tabanca: () => { tabanca(); sh.cizdir(); bildir(); },
      temizle: () => { a.fill(0); yas.fill(0); nesil = 0; oyna = false; kontrol(); },
      ilk: () => { setOynuyor(oyna); bildir(); },
    };
    const zamanlayici = setTimeout(() => api.current?.ilk(), 0);
    return () => {
      clearTimeout(zamanlayici); sh.yok();
      tuval.removeEventListener("pointerdown", bas); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", birak); tuval.removeEventListener("pointercancel", birak);
    };
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-yasam"><canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-hidden="true" /></div>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme ana" onClick={() => api.current?.oynat()}>{oynuyor ? m.duraklat : m.oynat}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.adim()}>{m.adim}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.rastgele()}>{m.rastgele}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.tabanca()}>{m.tabanca}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.temizle()}>{m.temizle}</button>
      </div>
      <Olcum ogeler={[[m.nesil, bicim(say.nesil)], [m.nufus, bicim(say.nufus)]]} />
    </>
  );
};

export default Yasam;
