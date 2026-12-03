import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum, rgb, azHareketMi } from "./ortak";

// 11 · Dalga: iki boyutlu dalga denkleminin sonlu farklar çözümü (iki yükseklik tamponu, sönümlü). Yüzey küçük bir
// ImageData'ya ışıklandırılarak (eğime göre parlaklık) boyanır ve tuvale yumuşatılarak büyütülür. Dokunma ve sürükleme
// suya damla bırakır; "Yağmur" açıkken arada bir damla kendiliğinden düşer. Su durulunca döngü uyur.

const ACIK = [214, 232, 252];

const Dalga = ({ m }) => {
  const tuvalRef = useRef(null);
  const api = useRef(null);
  // Hareket azaltmada yağmur kapalı başlar; kullanıcı açarsa yağar (düğme durumu her zaman doğruyu söyler)
  const [yagmur, setYagmur] = useState(() => !azHareketMi());
  const yagmurRef = useRef(yagmur);

  useEffect(() => {
    const tuval = tuvalRef.current;
    const kucuk = document.createElement("canvas"), kc = kucuk.getContext("2d");
    let sut = 0, sat = 0, A = new Float32Array(0), B = new Float32Array(0), S = new Float32Array(0), img = null, olcek = 4, sakin = 0, sh = null;
    let zemin = [255, 255, 255], mavi = [0, 113, 227], koyu = false, sonDamla = 0;

    const renkleri = (s) => { zemin = rgb(s.renk.zemin); mavi = rgb(s.renk.mavi); koyu = s.renk.koyu; };
    const damla = (x, y, guc = 1, r = 3) => {
      const gx = Math.round(x / olcek), gy = Math.round(y / olcek);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const xx = gx + i, yy = gy + j, d = Math.hypot(i, j);
        if (xx < 1 || yy < 1 || xx >= sut - 1 || yy >= sat - 1 || d > r) continue;
        A[yy * sut + xx] += guc * 9 * (Math.cos((d / r) * Math.PI) + 1) * 0.5;
      }
      sakin = 0;
      sh.uyandir();
    };

    sh = sahneKur(tuval, {
      otomatik: true,
      boyut: (s) => {
        olcek = s.W < 600 ? 4 : 5;
        sut = Math.ceil(s.W / olcek) + 1; sat = Math.ceil(s.H / olcek) + 1;
        A = new Float32Array(sut * sat); B = new Float32Array(sut * sat); S = new Float32Array(sut * sat);
        // kenarlarda sünger katmanı: dalgalar duvardan yansıyıp yüzeyi karıştırmasın, kenarda sönsün
        for (let y = 0; y < sat; y++) for (let x = 0; x < sut; x++) {
          const k = Math.min(x, y, sut - 1 - x, sat - 1 - y);
          S[y * sut + x] = k >= 8 ? 0.994 : 0.994 - (8 - k) * 0.012;
        }
        kucuk.width = sut; kucuk.height = sat; img = kc.createImageData(sut, sat);
        renkleri(s);
      },
      adim: (dt, s) => {
        if (yagmurRef.current && s.t - sonDamla > 0.6) {
          sonDamla = s.t;
          damla(s.W * (0.12 + Math.random() * 0.76), s.H * (0.12 + Math.random() * 0.76), 1 + Math.random() * 0.6, 3 + ((Math.random() * 3) | 0));
        }
        let enerji = 0;
        for (let k = 0; k < 2; k++) {
          for (let y = 1; y < sat - 1; y++) {
            const r = y * sut;
            for (let x = 1; x < sut - 1; x++) {
              const i = r + x;
              const v = ((A[i - 1] + A[i + 1] + A[i - sut] + A[i + sut]) * 0.5 - B[i]) * S[i];
              B[i] = v;
              enerji += v < 0 ? -v : v;
            }
          }
          const t = A; A = B; B = t;
        }
        if (enerji / (sut * sat) < 0.002) sakin++; else sakin = 0;
        return sakin < 20 || yagmurRef.current;
      },
      ciz: (s) => {
        if (!img) return;
        const d = img.data, [zr, zg, zb] = zemin;
        for (let y = 0; y < sat; y++) for (let x = 0; x < sut; x++) {
          const i = y * sut + x;
          const xs = x > 0 ? A[i - 1] : 0, xg = x < sut - 1 ? A[i + 1] : 0, ys = y > 0 ? A[i - sut] : 0, yg = y < sat - 1 ? A[i + sut] : 0;
          // eğim → ışık: sol üstten gelen ışık; tepeler aydınlık, çukurlar mavi gölge
          const isik = (xs - xg) * 0.7 + (ys - yg) * 0.7;
          const t = Math.max(-1, Math.min(1, isik * 1.2 + A[i] * 0.12)), o = i * 4;
          // tepeler: açık temada hafif mavi, koyu temada açık mavi parıltı; çukurlar: daha yoğun mavi
          const hd = t >= 0 && koyu ? ACIK : mavi;
          const k = t >= 0 ? t * (koyu ? 0.55 : 0.25) : -t * (koyu ? 0.7 : 0.8);
          d[o] = zr + (hd[0] - zr) * k; d[o + 1] = zg + (hd[1] - zg) * k; d[o + 2] = zb + (hd[2] - zb) * k;
          d[o + 3] = 255;
        }
        kc.putImageData(img, 0, 0);
        const c = s.c;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high";
        c.drawImage(kucuk, 0, 0, sut * olcek, sat * olcek);
      },
      tema: (s) => renkleri(s),
    });

    let basili = false, son = null;
    const bas = (e) => { basili = true; tuval.setPointerCapture(e.pointerId); son = konum(e, tuval); damla(son.x, son.y, 1.6, 4); };
    const hareket = (e) => {
      const p = konum(e, tuval);
      if (!son) { son = p; return; }
      const d = Math.hypot(p.x - son.x, p.y - son.y);
      if (d > olcek * 1.5) { damla(p.x, p.y, basili ? 0.9 : 0.35, basili ? 3 : 2); son = p; }
    };
    const birak = () => { basili = false; };
    const cik = () => { son = null; basili = false; };
    tuval.addEventListener("pointerdown", bas);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointerleave", cik);
    tuval.addEventListener("pointercancel", cik);
    api.current = {
      yagmur: (v) => { yagmurRef.current = v; if (v) sh.uyandir(); },
      sakin: () => { A.fill(0); B.fill(0); sh.cizdir(); },
    };
    return () => {
      sh.yok();
      tuval.removeEventListener("pointerdown", bas); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", birak); tuval.removeEventListener("pointerleave", cik); tuval.removeEventListener("pointercancel", cik);
    };
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-dalga"><canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-hidden="true" /></div>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme" aria-pressed={yagmur} onClick={() => { const v = !yagmur; setYagmur(v); api.current?.yagmur(v); }}>{m.yagmur}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.sakin()}>{m.sakin}</button>
      </div>
    </>
  );
};

export default Dalga;
