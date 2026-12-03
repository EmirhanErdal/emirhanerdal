import React, { useEffect, useRef, useState } from "react";
import { sahneKur, rgba, konum } from "./ortak";
import { ara, labirent } from "./yolMotoru";
import { Secim, Olcum } from "./Kontroller";

// 05 · Yol bulma: ızgarada A*, Dijkstra ve açgözlü arama. Arama bir kerede hesaplanır (süresi ölçülür), sonra taranan
// hücreler sırayla canlandırılır. Sonuç ekrandayken duvar çizmek ya da uçları taşımak yolu anında yeniden hesaplar.

const YESIL = "#30d158";

const YolBulma = ({ m }) => {
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [algo, setAlgo] = useState("astar");
  const algoRef = useRef("astar");
  const [olc, setOlc] = useState(null);

  useEffect(() => {
    const tuval = tuvalRef.current;
    const iz = { sut: 0, sat: 0, hucre: 24, ox: 0, oy: 0, duvar: new Uint8Array(0), bas: 0, son: 0 };
    let sonuc = null, mod = "bos", goster = 0, yolGoster = 0, surukle = null, sonHucre = -1;

    let sh = null, sure = 0;
    const olcBildir = () => setOlc(sonuc ? { ziyaret: sonuc.sira.length, uzunluk: sonuc.yol.length ? sonuc.yol.length - 1 : -1, sure } : null);
    const hesapla = () => { const t0 = performance.now(); sonuc = ara(iz, algoRef.current); sure = performance.now() - t0; };
    const tam = () => { mod = "bitti"; goster = sonuc.sira.length; yolGoster = sonuc.yol.length; };
    const canlandir = () => { mod = "anim"; goster = 0; yolGoster = 0; sh.uyandir(); };
    // Sonuç ekrandayken yapılan her değişiklik: anında yeniden hesapla ve tam göster
    const yenile = () => { hesapla(); tam(); olcBildir(); sh.cizdir(); };
    const varsayilan = () => {
      const { sut, sat } = iz;
      iz.duvar = new Uint8Array(sut * sat);
      const a = Math.round(sut * 0.34), b = Math.round(sut * 0.66);
      for (let y = 0; y < Math.round(sat * 0.68); y++) iz.duvar[y * sut + a] = 1;
      for (let y = Math.round(sat * 0.32); y < sat; y++) iz.duvar[y * sut + b] = 1;
      const orta = (sat / 2) | 0;
      iz.bas = orta * sut + Math.min(2, sut - 1);
      iz.son = orta * sut + Math.max(0, sut - 3);
    };

    sh = sahneKur(tuval, {
      otomatik: false,
      boyut: (s) => {
        // sayfa geçişinde kap bir an birkaç piksel ölçülebilir: ızgara kurulamayacak kadar küçükse bekle
        if (s.W < 80 || s.H < 80) return;
        const hucre = s.W < 600 ? 20 : 26;
        const sut = Math.max(9, Math.floor((s.W - 8) / hucre)) | 1, sat = Math.max(7, Math.floor((s.H - 8) / hucre)) | 1;
        iz.hucre = Math.min((s.W - 8) / sut, (s.H - 8) / sat);
        iz.ox = (s.W - sut * iz.hucre) / 2; iz.oy = (s.H - sat * iz.hucre) / 2;
        if (sut !== iz.sut || sat !== iz.sat) {
          iz.sut = sut; iz.sat = sat; varsayilan();
          hesapla();
          if (s.az) { tam(); setTimeout(olcBildir, 0); } else { mod = "anim"; goster = 0; yolGoster = 0; s.uyandir(); }
        }
      },
      adim: () => {
        if (mod !== "anim" || !sonuc) return false;
        const hiz = Math.max(2, Math.ceil((iz.sut * iz.sat) / 260));
        if (goster < sonuc.sira.length) goster = Math.min(sonuc.sira.length, goster + hiz);
        else if (yolGoster < sonuc.yol.length) yolGoster = Math.min(sonuc.yol.length, yolGoster + 1.5);
        else { mod = "bitti"; olcBildir(); return false; }
        return true;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s, { sut, sat, hucre: h, ox, oy, duvar } = iz;
        c.clearRect(0, 0, W, H);
        if (!sut || h <= 0) return;
        // ızgara çizgileri
        c.strokeStyle = renk.gri2; c.lineWidth = 1; c.beginPath();
        for (let x = 0; x <= sut; x++) { const px = Math.round(ox + x * h) + 0.5; c.moveTo(px, oy); c.lineTo(px, oy + sat * h); }
        for (let y = 0; y <= sat; y++) { const py = Math.round(oy + y * h) + 0.5; c.moveTo(ox, py); c.lineTo(ox + sut * h, py); }
        c.stroke();
        // taranan hücreler: son açılanlar daha koyu ve büyüyerek gelir
        if (sonuc) {
          const n = Math.min(goster, sonuc.sira.length);
          c.fillStyle = rgba(renk.mavi, renk.koyu ? 0.22 : 0.13);
          for (let k = 0; k < n; k++) {
            const i = sonuc.sira[k], yas = n - k;
            if (mod === "anim" && yas < 24) continue;
            c.fillRect(ox + (i % sut) * h + 1, oy + ((i / sut) | 0) * h + 1, h - 1, h - 1);
          }
          if (mod === "anim") {
            for (let k = Math.max(0, n - 24); k < n; k++) {
              const i = sonuc.sira[k], t = (n - k) / 24, b = (h - 1) * (0.45 + 0.55 * t);
              c.fillStyle = rgba(renk.mavi, 0.13 + 0.35 * (1 - t));
              c.fillRect(ox + (i % sut) * h + (h - b) / 2 + 0.5, oy + ((i / sut) | 0) * h + (h - b) / 2 + 0.5, b, b);
            }
          }
        }
        // duvarlar
        c.fillStyle = renk.yazi;
        for (let i = 0; i < duvar.length; i++) if (duvar[i]) {
          const x = ox + (i % sut) * h, y = oy + ((i / sut) | 0) * h;
          c.fillRect(x + 1, y + 1, h - 1, h - 1);
        }
        // yol
        if (sonuc && sonuc.yol.length && yolGoster > 1) {
          const k = Math.floor(yolGoster);
          c.strokeStyle = renk.mavi; c.lineWidth = Math.max(3, h * 0.3); c.lineCap = "round"; c.lineJoin = "round";
          c.beginPath();
          for (let j = 0; j < k; j++) { const i = sonuc.yol[j], x = ox + (i % sut + 0.5) * h, y = oy + (((i / sut) | 0) + 0.5) * h; j ? c.lineTo(x, y) : c.moveTo(x, y); }
          c.stroke();
        }
        // uçlar
        const nokta = (i, r, dolgu) => { c.fillStyle = dolgu; c.beginPath(); c.arc(ox + (i % sut + 0.5) * h, oy + (((i / sut) | 0) + 0.5) * h, r, 0, Math.PI * 2); c.fill(); };
        nokta(iz.bas, h * 0.44, rgba(YESIL, 0.22)); nokta(iz.bas, h * 0.28, YESIL);
        nokta(iz.son, h * 0.44, rgba(renk.mavi, 0.22)); nokta(iz.son, h * 0.28, renk.mavi);
      },
    });

    const hucreAl = (e) => {
      const p = konum(e, tuval), x = Math.floor((p.x - iz.ox) / iz.hucre), y = Math.floor((p.y - iz.oy) / iz.hucre);
      if (x < 0 || y < 0 || x >= iz.sut || y >= iz.sat) return -1;
      return y * iz.sut + x;
    };
    const uygula = (i) => {
      if (i < 0) return;
      if (surukle === "bas" || surukle === "son") {
        if (iz.duvar[i] || i === iz.bas || i === iz.son) return;
        iz[surukle] = i;
      } else {
        if (i === iz.bas || i === iz.son) return;
        // Bresenham: hızlı sürüklemede hücre atlanmasın
        let x0 = sonHucre < 0 ? i % iz.sut : sonHucre % iz.sut, y0 = sonHucre < 0 ? (i / iz.sut) | 0 : (sonHucre / iz.sut) | 0;
        const x1 = i % iz.sut, y1 = (i / iz.sut) | 0, dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
        let hata = dx + dy;
        for (;;) {
          const j = y0 * iz.sut + x0;
          if (j !== iz.bas && j !== iz.son) iz.duvar[j] = surukle === "ciz" ? 1 : 0;
          if (x0 === x1 && y0 === y1) break;
          const e2 = 2 * hata;
          if (e2 >= dy) { hata += dy; x0 += sx; }
          if (e2 <= dx) { hata += dx; y0 += sy; }
        }
      }
      sonHucre = i;
      if (mod !== "bos") yenile(); else sh.cizdir();
    };
    const bas = (e) => {
      const i = hucreAl(e);
      if (i < 0) return;
      tuval.setPointerCapture(e.pointerId);
      surukle = i === iz.bas ? "bas" : i === iz.son ? "son" : iz.duvar[i] ? "sil" : "ciz";
      sonHucre = -1;
      uygula(i);
    };
    const hareket = (e) => {
      if (surukle) { const i = hucreAl(e); if (i !== sonHucre) uygula(i); return; }
      const i = hucreAl(e);
      tuval.style.cursor = i === iz.bas || i === iz.son ? "grab" : "crosshair";
    };
    const birak = () => { surukle = null; sonHucre = -1; };
    tuval.addEventListener("pointerdown", bas);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointercancel", birak);

    api.current = {
      baslat: () => { hesapla(); if (sh.az) yenile(); else { setOlc(null); canlandir(); } },
      labirent: () => {
        iz.duvar = labirent(iz.sut, iz.sat);
        iz.bas = iz.sut + 1; iz.son = (iz.sat - 2) * iz.sut + (iz.sut - 2);
        iz.duvar[iz.bas] = 0; iz.duvar[iz.son] = 0;
        sonuc = null; mod = "bos"; setOlc(null); sh.cizdir();
      },
      temizle: () => { iz.duvar = new Uint8Array(iz.sut * iz.sat); sonuc = null; mod = "bos"; setOlc(null); sh.cizdir(); },
      algo: () => { if (mod === "bitti") yenile(); else if (mod === "anim") { hesapla(); canlandir(); } },
    };
    return () => {
      sh.yok();
      tuval.removeEventListener("pointerdown", bas); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", birak); tuval.removeEventListener("pointercancel", birak);
    };
  }, []);

  const secAlgo = (a) => { setAlgo(a); algoRef.current = a; api.current?.algo(); };

  return (
    <>
      <div className="lbd-sahne lbd-yol"><canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-label={m.ipucu} role="img" /></div>
      <div className="lbd-arac">
        <Secim etiket="Algoritma" deger={algo} onChange={secAlgo} secenekler={[["astar", m.algo.astar], ["dijkstra", m.algo.dijkstra], ["acgozlu", m.algo.acgozlu]]} />
        <div className="lbd-dugmeler">
          <button type="button" className="lbd-dugme ana" onClick={() => api.current?.baslat()}>{m.baslat}</button>
          <button type="button" className="lbd-dugme" onClick={() => api.current?.labirent()}>{m.labirent}</button>
          <button type="button" className="lbd-dugme" onClick={() => api.current?.temizle()}>{m.temizle}</button>
        </div>
      </div>
      <Olcum ogeler={[
        [m.ziyaret, olc ? olc.ziyaret : "—"],
        [m.uzunluk, olc ? (olc.uzunluk < 0 ? m.yok : olc.uzunluk) : "—", "mavi"],
        [m.sure, olc && olc.sure != null ? `${olc.sure < 1 ? olc.sure.toFixed(2) : olc.sure.toFixed(1)} ms` : "—"],
      ]} />
    </>
  );
};

export default YolBulma;
