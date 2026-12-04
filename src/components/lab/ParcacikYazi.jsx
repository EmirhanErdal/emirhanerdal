import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum } from "./ortak";
import { useSayiBicim } from "@/dil";

// 09 · Parçacıklarla yazı: kelime görünmeyen bir tuvale yazılır, piksellerinden hedef noktalar örneklenir ve her
// parçacık kendi hedefine yayla bağlanır. İmleç parçacıkları iter; durulunca döngü kendiliğinden uyur.
// Veriler Float32Array'lerde tutulur (binlerce parçacıkta nesne yaratmamak için).

const EN_COK = 2600;

const ParcacikYazi = ({ m, ilk = "Emirhan" }) => {
  const bicim = useSayiBicim();
  const tuvalRef = useRef(null);
  const api = useRef(null);
  const [kelime, setKelime] = useState(ilk);
  const [sayi, setSayi] = useState(0);
  const kelimeRef = useRef(ilk);

  useEffect(() => {
    const tuval = tuvalRef.current;
    const gizli = document.createElement("canvas");
    const gc = gizli.getContext("2d", { willReadFrequently: true });
    let n = 0, X = new Float32Array(EN_COK), Y = new Float32Array(EN_COK), VX = new Float32Array(EN_COK), VY = new Float32Array(EN_COK);
    const TX = new Float32Array(EN_COK), TY = new Float32Array(EN_COK);
    let imlec = null, sh = null;

    const hedefle = (s, dagit) => {
      const W = s.W, H = s.H, metin = (kelimeRef.current || " ").trim() || " ";
      gizli.width = W; gizli.height = H;
      gc.clearRect(0, 0, W, H);
      let fs = Math.min(H * 0.62, 240);
      gc.font = `700 ${fs}px ${s.renk.font}`;
      const gen = gc.measureText(metin).width;
      if (gen > W * 0.88) fs *= (W * 0.88) / gen;
      gc.font = `700 ${fs}px ${s.renk.font}`;
      gc.textAlign = "center"; gc.textBaseline = "middle"; gc.fillStyle = "#000";
      gc.fillText(metin, W / 2, H / 2 + fs * 0.04);
      const veri = gc.getImageData(0, 0, W, H).data;
      let adim = Math.max(3, Math.round(fs / 42)), noktalar;
      for (;;) {
        noktalar = [];
        for (let y = 0; y < H; y += adim) for (let x = 0; x < W; x += adim) if (veri[(y * W + x) * 4 + 3] > 128) noktalar.push(x, y);
        if (noktalar.length / 2 <= EN_COK) break;
        adim++;
      }
      // Sıra karıştırılır: kelime değişince parçacıklar soldan sağa değil, her yerden akar
      const k = noktalar.length / 2;
      const sira = Array.from({ length: k }, (_, i) => i);
      for (let i = k - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [sira[i], sira[j]] = [sira[j], sira[i]]; }
      for (let i = 0; i < k; i++) {
        // hafif titreşim: noktalar ızgara gibi değil, mürekkep gibi dursun
        TX[i] = noktalar[sira[i] * 2] + (Math.random() - 0.5) * adim * 0.7; TY[i] = noktalar[sira[i] * 2 + 1] + (Math.random() - 0.5) * adim * 0.7;
        // hareket azaltmada parçacıklar uçmaz, yeni kelimede doğrudan yerine oturur
        if (i >= n || dagit || s.az) {
          if (s.az && !dagit) { X[i] = TX[i]; Y[i] = TY[i]; }
          else if (i >= n && n > 0) { const o = (Math.random() * n) | 0; X[i] = X[o]; Y[i] = Y[o]; }
          else { X[i] = Math.random() * W; Y[i] = Math.random() * H; }
          VX[i] = 0; VY[i] = 0;
        }
      }
      n = k;
      queueMicrotask(() => setSayi(k));
    };

    sh = sahneKur(tuval, {
      boyut: (s) => { hedefle(s, !s.az); },
      adim: (dt) => {
        const k = dt * 60;
        let enerji = 0;
        for (let i = 0; i < n; i++) {
          let ax = (TX[i] - X[i]) * 0.045, ay = (TY[i] - Y[i]) * 0.045;
          if (imlec) {
            const dx = X[i] - imlec.x, dy = Y[i] - imlec.y, d2 = dx * dx + dy * dy;
            if (d2 < 7200) { const d = Math.sqrt(d2) || 1, g = (1 - d / 85) * 7; ax += (dx / d) * g; ay += (dy / d) * g; }
          }
          VX[i] = (VX[i] + ax * k) * Math.pow(0.84, k); VY[i] = (VY[i] + ay * k) * Math.pow(0.84, k);
          X[i] += VX[i] * k; Y[i] += VY[i] * k;
          enerji += Math.abs(VX[i]) + Math.abs(VY[i]) + Math.abs(TX[i] - X[i]) * 0.1;
        }
        return !!imlec || enerji / Math.max(1, n) > 0.02;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s;
        c.clearRect(0, 0, W, H);
        c.fillStyle = renk.yazi; c.beginPath();
        for (let i = 0; i < n; i++) { const dx = TX[i] - X[i], dy = TY[i] - Y[i]; if (dx * dx + dy * dy < 36) c.rect(X[i] - 1.1, Y[i] - 1.1, 2.2, 2.2); }
        c.fill();
        c.fillStyle = renk.mavi; c.beginPath();
        for (let i = 0; i < n; i++) { const dx = TX[i] - X[i], dy = TY[i] - Y[i]; if (dx * dx + dy * dy >= 36) c.rect(X[i] - 1.1, Y[i] - 1.1, 2.2, 2.2); }
        c.fill();
      },
    });

    const hareket = (e) => { imlec = konum(e, tuval); sh.uyandir(); };
    const cik = () => { imlec = null; sh.uyandir(); };
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerdown", hareket);
    tuval.addEventListener("pointerleave", cik);
    tuval.addEventListener("pointercancel", cik);
    api.current = { metin: () => { hedefle(sh, false); sh.uyandir(); if (sh.az) sh.cizdir(); } };
    return () => { sh.yok(); tuval.removeEventListener("pointermove", hareket); tuval.removeEventListener("pointerdown", hareket); tuval.removeEventListener("pointerleave", cik); tuval.removeEventListener("pointercancel", cik); };
  }, []);

  const degis = (v) => { setKelime(v); kelimeRef.current = v; api.current?.metin(); };

  return (
    <>
      <div className="lbd-sahne lbd-parcacik">
        <canvas ref={tuvalRef} className="lbd-tuval lbd-kaydir" aria-label={kelime} role="img" />
        <p className="lbd-not sag">{bicim(sayi)} {m.parcacik}</p>
      </div>
      <label className="lbs-kinetik-girdi lbd-kelime">
        <span className="mono">{m.yaz}</span>
        <input value={kelime} maxLength={12} onChange={(e) => degis(e.target.value)} autoComplete="off" spellCheck="false" />
      </label>
    </>
  );
};

export default ParcacikYazi;
