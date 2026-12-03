import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum, rgb } from "./ortak";

// 10 · Mandelbrot yakınlaştırıcı: hesap mandelbrotIsci.js'te (Web Worker) yapılır; ana iş parçacığı yalnız gelen
// yineleme sayılarını renge çevirir. Dokunulan nokta merkez olur ve görüntü 3 kat büyür; yeni hesap gelene kadar eski
// görüntü büyütülerek gösterilir. Yineleme sayıları saklandığı için tema değişince yeniden hesap gerekmez, yalnız
// yeniden boyanır. Renkler tek tonlu: zeminden maviye, maviden koyuya.

const BASLANGIC = { cx: -0.62, cy: 0, genislik: 3.3 };
const ADIM = 3;

const paletKur = (koyu, mavi) => {
  const duraklar = koyu
    ? [[0, 0, 0], [8, 26, 56], rgb(mavi), [214, 232, 252], rgb(mavi), [8, 26, 56], [0, 0, 0]]
    : [[255, 255, 255], [214, 230, 250], rgb(mavi), [10, 32, 72], rgb(mavi), [214, 230, 250], [255, 255, 255]];
  const L = new Uint8ClampedArray(512 * 3);
  for (let i = 0; i < 512; i++) {
    const t = (i / 512) * (duraklar.length - 1), k = Math.floor(t), f = t - k, a = duraklar[k], b = duraklar[Math.min(k + 1, duraklar.length - 1)];
    const e = f * f * (3 - 2 * f);
    for (let j = 0; j < 3; j++) L[i * 3 + j] = a[j] + (b[j] - a[j]) * e;
  }
  return { L, ic: koyu ? [0, 0, 0] : [29, 29, 31] };
};

const Mandelbrot = ({ m }) => {
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [bilgi, setBilgi] = useState({ zoom: 1, iter: 0, hesap: false, sinir: false });

  useEffect(() => {
    const tuval = tuvalRef.current;
    const goruntu = document.createElement("canvas"), gc = goruntu.getContext("2d");
    const onceki = document.createElement("canvas"), oc = onceki.getContext("2d");
    let gorunum = null, isci = null, iter = null, gen = 0, yuk = 0, enCok = 200, palet = null, ilk = false, gorunur = false;
    let anim = null, sh = null, zamanlayici = 0;

    const renklendir = (veri, w, h, img, ofs = 0) => {
      const d = img.data, { L, ic } = palet;
      for (let i = 0; i < w * h; i++) {
        const v = veri[i], o = (i + ofs) * 4;
        if (v < 0) { d[o] = ic[0]; d[o + 1] = ic[1]; d[o + 2] = ic[2]; }
        else { const k = (Math.floor(Math.sqrt(v) * 34) % 512) * 3; d[o] = L[k]; d[o + 1] = L[k + 1]; d[o + 2] = L[k + 2]; }
        d[o + 3] = 255;
      }
    };
    const olcekAl = () => gorunum.genislik / gen;
    // Başlangıç görünümü tuvalin en-boy oranına göre: kümenin tamamı (yükseklik ≈ 2.5) her zaman sığsın
    const baslangic = () => ({ ...BASLANGIC, ilk: true, genislik: Math.max(BASLANGIC.genislik, (2.55 * gen) / Math.max(1, yuk)) });
    const hesapla = () => {
      if (!gen) return;
      if (!gorunum) gorunum = baslangic();
      if (isci) isci.terminate();
      const zoom = baslangic().genislik / gorunum.genislik;
      enCok = Math.min(2400, Math.round(160 + 90 * Math.log2(Math.max(1, zoom))));
      iter = new Float32Array(gen * yuk);
      isci = new Worker(new URL("./mandelbrotIsci.js", import.meta.url), { type: "module" });
      isci.onmessage = (e) => {
        const r = e.data;
        if (r.bitti) { setBilgi((b) => ({ ...b, hesap: false })); return; }
        if (r.kaba) {
          const k = document.createElement("canvas"); k.width = r.gen; k.height = r.yuk;
          const img = k.getContext("2d").createImageData(r.gen, r.yuk);
          renklendir(r.veri, r.gen, r.yuk, img); k.getContext("2d").putImageData(img, 0, 0);
          gc.imageSmoothingEnabled = true; gc.drawImage(k, 0, 0, r.gen * 4, r.yuk * 4);
        } else {
          iter.set(r.veri, r.y * gen);
          const img = gc.createImageData(gen, r.h);
          renklendir(r.veri, gen, r.h, img); gc.putImageData(img, 0, r.y);
        }
        if (!anim) sh.cizdir();
      };
      isci.postMessage({ gen, yuk, cx: gorunum.cx, cy: gorunum.cy, olcek: olcekAl(), enCok });
      setBilgi({ zoom, iter: enCok, hesap: true, sinir: olcekAl() < 2e-15 });
    };
    const yenidenBoya = () => {
      if (!iter || !gen) return;
      const img = gc.createImageData(gen, yuk);
      renklendir(iter, gen, yuk, img); gc.putImageData(img, 0, 0); sh.cizdir();
    };

    sh = sahneKur(tuval, {
      otomatik: false, enFazlaDpr: 1.5,
      boyut: (s) => {
        gen = tuval.width; yuk = tuval.height;
        goruntu.width = gen; goruntu.height = yuk; onceki.width = gen; onceki.height = yuk;
        palet = paletKur(s.renk.koyu, s.renk.mavi);
        clearTimeout(zamanlayici);
        if (gorunum?.ilk) gorunum = null;
        if (ilk) zamanlayici = setTimeout(hesapla, 120);
      },
      gorunurluk: (v) => { gorunur = v; if (v && !ilk) { ilk = true; hesapla(); } },
      adim: () => !!anim,
      ciz: (s) => {
        const c = s.c;
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (anim) {
          const p = Math.min(1, (performance.now() - anim.t0) / 320), e = 1 - Math.pow(1 - p, 3);
          const k = Math.pow(anim.k, e), u = anim.k === 1 ? 1 : (k - 1) / (anim.k - 1);
          const tx = anim.px + (gen / 2 - anim.px) * u, ty = anim.py + (yuk / 2 - anim.py) * u;
          c.fillStyle = s.renk.koyu ? "#000" : "#fff"; c.fillRect(0, 0, gen, yuk);
          c.imageSmoothingEnabled = true;
          c.drawImage(onceki, tx - anim.px * k, ty - anim.py * k, gen * k, yuk * k);
          if (p >= 1) { anim = null; c.drawImage(goruntu, 0, 0); }
        } else c.drawImage(goruntu, 0, 0);
        c.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      },
      tema: (s) => { palet = paletKur(s.renk.koyu, s.renk.mavi); yenidenBoya(); },
    });

    const git = (px, py, k) => {
      if (!gorunum) return;
      const ol = olcekAl();
      if (k > 1 && ol < 2e-15) return;
      oc.clearRect(0, 0, gen, yuk); oc.drawImage(tuval, 0, 0);
      gorunum = { cx: gorunum.cx + (px - gen / 2) * ol, cy: gorunum.cy + (py - yuk / 2) * ol, genislik: gorunum.genislik / k };
      if (!sh.az) { anim = { t0: performance.now(), px, py, k }; sh.uyandir(); }
      hesapla();
    };
    const tikla = (e) => {
      const p = konum(e, tuval), d = sh.dpr;
      git(p.x * d, p.y * d, e.shiftKey || e.altKey ? 1 / ADIM : ADIM);
    };
    const sagTik = (e) => { e.preventDefault(); const p = konum(e, tuval); git(p.x * sh.dpr, p.y * sh.dpr, 1 / ADIM); };
    tuval.addEventListener("click", tikla);
    tuval.addEventListener("contextmenu", sagTik);
    api.current = {
      uzaklas: () => git(gen / 2, yuk / 2, 1 / ADIM),
      sifirla: () => { gorunum = baslangic(); hesapla(); },
    };
    if (import.meta.env.DEV) window.__mandel = () => ({ gorunum, gorunur, enCok });
    return () => { clearTimeout(zamanlayici); if (isci) isci.terminate(); sh.yok(); tuval.removeEventListener("click", tikla); tuval.removeEventListener("contextmenu", sagTik); };
  }, []);

  const zoomYaz = bilgi.zoom < 1000 ? `${bilgi.zoom < 10 ? bilgi.zoom.toFixed(1) : Math.round(bilgi.zoom)}×` : `${bilgi.zoom.toExponential(1).replace("e+", "e")}×`;
  return (
    <>
      <div className="lbd-sahne lbd-mandel">
        <canvas ref={tuvalRef} className="lbd-tuval lbd-kaydir" aria-hidden="true" />
        <p className="lbd-not">{m.yakinlik} {zoomYaz} · {m.yineleme} {bilgi.iter}{bilgi.hesap ? ` · ${m.hesap}…` : ""}</p>
        {bilgi.sinir && <p className="lbd-not ust">{m.sinir}</p>}
      </div>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme" onClick={() => api.current?.uzaklas()}>{m.uzaklas}</button>
        <button type="button" className="lbd-dugme" onClick={() => api.current?.sifirla()}>{m.sifirla}</button>
      </div>
    </>
  );
};

export default Mandelbrot;
