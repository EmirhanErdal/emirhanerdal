import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum, rgba } from "./ortak";
import { Secim, Olcum } from "./Kontroller";
import { useSayiBicim } from "@/dil";

// 17 · Tel kafes 3B: kütüphane yok. Şekiller köşe + kenar listesi olarak üretilir, her karede iki dönme matrisi ve
// perspektif bölmesiyle ekrana izdüşürülür. Kenarlar derinliğe göre beş kovaya ayrılır; yakındakiler koyu, uzaktakiler
// soluk çizilir (her kova tek bir yol, yani beş çizim çağrısı). Sürükleyince eylemsizlikle döner.

const izgaraKenar = (U, V, kapaliU, kapaliV) => {
  const e = [];
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const a = i * V + j;
    if (kapaliV || j < V - 1) e.push(a, i * V + ((j + 1) % V));
    if (kapaliU || i < U - 1) e.push(a, ((i + 1) % U) * V + j);
  }
  return e;
};

const SEKIL = {
  simit: () => {
    const U = 36, V = 16, v = [];
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
      const a = (i / U) * Math.PI * 2, b = (j / V) * Math.PI * 2, r = 1 + 0.42 * Math.cos(b);
      v.push(r * Math.cos(a), 0.42 * Math.sin(b), r * Math.sin(a));
    }
    return { v, e: izgaraKenar(U, V, true, true) };
  },
  kure: () => {
    const U = 13, V = 28, v = [];
    for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
      const a = ((i + 1) / (U + 1)) * Math.PI, b = (j / V) * Math.PI * 2;
      v.push(1.3 * Math.sin(a) * Math.cos(b), 1.3 * Math.cos(a), 1.3 * Math.sin(a) * Math.sin(b));
    }
    return { v, e: izgaraKenar(U, V, false, true) };
  },
  dugum: () => {
    // (2,3) simit düğümü üzerine boru: eğri boyunca teğet ve normal ile halka kurulur
    const U = 160, V = 8, v = [], P = (t) => { const r = 0.85 + 0.38 * Math.cos(3 * t); return [r * Math.cos(2 * t), 0.38 * Math.sin(3 * t), r * Math.sin(2 * t)]; };
    for (let i = 0; i < U; i++) {
      const t = (i / U) * Math.PI * 2, p = P(t), q = P(t + 0.01);
      const T = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], tl = Math.hypot(...T); T.forEach((x, k) => { T[k] = x / tl; });
      let N = [-T[2], 0, T[0]]; const nl = Math.hypot(...N) || 1; N = N.map((x) => x / nl);
      const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
      for (let j = 0; j < V; j++) {
        const a = (j / V) * Math.PI * 2, ca = Math.cos(a) * 0.17, sa = Math.sin(a) * 0.17;
        v.push(p[0] + N[0] * ca + B[0] * sa, p[1] + N[1] * ca + B[1] * sa, p[2] + N[2] * ca + B[2] * sa);
      }
    }
    return { v, e: izgaraKenar(U, V, true, true) };
  },
  yuzey: () => {
    const U = 26, v = [];
    for (let i = 0; i < U; i++) for (let j = 0; j < U; j++) v.push((i / (U - 1)) * 2.6 - 1.3, 0, (j / (U - 1)) * 2.6 - 1.3);
    return { v, e: izgaraKenar(U, U, false, false), canli: true };
  },
};

const TelKafes = ({ m }) => {
  const bicim = useSayiBicim();
  const tuvalRef = useRef(null);
  const [sekil, setSekil] = useState("simit");
  const sekilRef = useRef(null);
  const [say, setSay] = useState(() => { const g = SEKIL.simit(); return { v: g.v.length / 3, e: g.e.length / 2 }; });

  useEffect(() => {
    const tuval = tuvalRef.current;
    let rx = -0.45, ry = 0.6, vx = 0, vy = 0.45, tut = null, son = null, S = null, P = new Float32Array(0), sh = null;
    const kovalar = [[], [], [], [], []];

    const yukle = (ad, bildir = true) => {
      const g = SEKIL[ad]();
      S = { v: Float32Array.from(g.v), e: Uint16Array.from(g.e), canli: !!g.canli };
      P = new Float32Array((S.v.length / 3) * 3);
      if (bildir) setSay({ v: S.v.length / 3, e: S.e.length / 2 });
      if (sh && sh.az) sh.cizdir();
    };
    sekilRef.current = yukle;

    sh = sahneKur(tuval, {
      adim: (dt) => {
        if (!tut) { vy += ((sh.az ? 0 : 0.45) - vy) * Math.min(1, dt * 1.2); vx += (0 - vx) * Math.min(1, dt * 1.2); }
        ry += vy * dt; rx = Math.max(-1.4, Math.min(1.4, rx + vx * dt));
        return true;
      },
      ciz: (s) => {
        if (!S) return;
        const { c, W, H, renk } = s, n = S.v.length / 3, V = S.v;
        if (S.canli) {
          const t = s.az ? 0 : s.t;
          for (let i = 0; i < n; i++) { const x = V[i * 3], z = V[i * 3 + 2], r = Math.hypot(x, z); V[i * 3 + 1] = 0.28 * Math.cos(r * 4.2 - t * 2.2) * Math.exp(-r * 0.6); }
        }
        const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), f = Math.min(W, H) * 0.95, D = 4;
        for (let i = 0; i < n; i++) {
          const x = V[i * 3], y = V[i * 3 + 1], z = V[i * 3 + 2];
          const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
          const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
          const k = f / (z2 + D);
          P[i * 3] = W / 2 + x1 * k; P[i * 3 + 1] = H / 2 + y2 * k; P[i * 3 + 2] = z2;
        }
        for (const k of kovalar) k.length = 0;
        const E = S.e;
        for (let i = 0; i < E.length; i += 2) {
          const a = E[i], b = E[i + 1], z = (P[a * 3 + 2] + P[b * 3 + 2]) / 2;
          kovalar[Math.max(0, Math.min(4, Math.floor(((z + 1.6) / 3.2) * 5)))].push(a, b);
        }
        c.clearRect(0, 0, W, H);
        c.lineWidth = 1.1; c.lineCap = "round";
        for (let k = 4; k >= 0; k--) {
          const L = kovalar[k]; if (!L.length) continue;
          c.strokeStyle = k === 0 ? renk.mavi : rgba(renk.yazi, 0.85 - k * 0.17);
          c.beginPath();
          for (let i = 0; i < L.length; i += 2) { const a = L[i] * 3, b = L[i + 1] * 3; c.moveTo(P[a], P[a + 1]); c.lineTo(P[b], P[b + 1]); }
          c.stroke();
        }
      },
    });
    yukle("simit", false);
    sh.cizdir();

    const bas = (e) => { tuval.setPointerCapture(e.pointerId); tut = e.pointerId; son = { ...konum(e, tuval), t: performance.now() }; vx = 0; vy = 0; sh.uyandir(); };
    const hareket = (e) => {
      if (tut !== e.pointerId) return;
      const p = konum(e, tuval), t = performance.now(), dt = Math.max(8, t - son.t) / 1000;
      const dx = (p.x - son.x) * 0.008, dy = (p.y - son.y) * 0.008;
      ry += dx; rx = Math.max(-1.4, Math.min(1.4, rx + dy));
      vy = dx / dt; vx = dy / dt; son = { ...p, t };
      if (sh.az) sh.cizdir();
    };
    const birak = () => { tut = null; if (sh.az) { vx = 0; vy = 0; sh.uyut(); } };
    tuval.addEventListener("pointerdown", bas);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointercancel", birak);
    return () => {
      sh.yok();
      tuval.removeEventListener("pointerdown", bas); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", birak); tuval.removeEventListener("pointercancel", birak);
    };
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-tel"><canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-hidden="true" /></div>
      <Secim etiket="Şekil" deger={sekil} onChange={(k) => { setSekil(k); sekilRef.current?.(k); }}
        secenekler={[["simit", m.simit], ["kure", m.kure], ["dugum", m.dugum], ["yuzey", m.yuzey]]} />
      <Olcum ogeler={[[m.kose, bicim(say.v)], [m.kenar, bicim(say.e)]]} />
    </>
  );
};

export default TelKafes;
