import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum } from "./ortak";
import { Kaydirici, Secim } from "./Kontroller";

// 08 · Sürü (boids, Craig Reynolds 1986): her kuş yalnız yakın komşularına bakar ve üç kurala uyar: hizalanma, uyum,
// ayrılma. Komşu araması uzamsal ızgarayla (spatial hash) yapılır, böylece maliyet O(n²) değil O(n). İmleç yakınındaki
// kuşlar kaçar ya da toplanır.

const GORUS = 46, YAKIN = 20, ENHIZ = 3.1, ENKUVVET = 0.06;

const Suru = ({ m }) => {
  const tuvalRef = useRef(null);
  const [ayar, setAyar] = useState({ hiza: 1, uyum: 1, ayril: 1.4, mod: "kac" });
  const ayarRef = useRef(ayar);
  const degistir = (k, v) => { const y = { ...ayarRef.current, [k]: v }; ayarRef.current = y; setAyar(y); };

  useEffect(() => {
    const tuval = tuvalRef.current;
    let kuslar = [], izgara = new Map(), imlec = null;

    const sh = sahneKur(tuval, {
      boyut: (s) => {
        const n = Math.round(Math.max(60, Math.min(220, (s.W * s.H) / 1900)));
        if (kuslar.length === n) return;
        kuslar = Array.from({ length: n }, () => {
          const a = Math.random() * Math.PI * 2;
          return { x: Math.random() * s.W, y: Math.random() * s.H, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, isik: 0 };
        });
      },
      adim: (dt, s) => {
        const { W, H } = s, k = dt * 60, A = ayarRef.current;
        izgara.clear();
        for (const b of kuslar) {
          const anahtar = ((b.x / GORUS) | 0) + ((b.y / GORUS) | 0) * 1000;
          let kova = izgara.get(anahtar);
          if (!kova) { kova = []; izgara.set(anahtar, kova); }
          kova.push(b);
        }
        for (const b of kuslar) {
          let hx = 0, hy = 0, ux = 0, uy = 0, ax = 0, ay = 0, n = 0;
          const gx = (b.x / GORUS) | 0, gy = (b.y / GORUS) | 0;
          for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
            const kova = izgara.get(gx + i + (gy + j) * 1000);
            if (!kova) continue;
            for (const o of kova) {
              if (o === b) continue;
              const dx = o.x - b.x, dy = o.y - b.y, d2 = dx * dx + dy * dy;
              if (d2 > GORUS * GORUS) continue;
              hx += o.vx; hy += o.vy; ux += o.x; uy += o.y; n++;
              if (d2 < YAKIN * YAKIN && d2 > 0) { const d = Math.sqrt(d2); ax -= dx / d / d; ay -= dy / d / d; }
            }
          }
          let fx = 0, fy = 0;
          if (n) {
            fx += (hx / n - b.vx) * 0.05 * A.hiza; fy += (hy / n - b.vy) * 0.05 * A.hiza;
            fx += (ux / n - b.x) * 0.0016 * A.uyum; fy += (uy / n - b.y) * 0.0016 * A.uyum;
            fx += ax * 1.6 * A.ayril; fy += ay * 1.6 * A.ayril;
          }
          b.isik = Math.max(0, b.isik - dt * 1.5);
          if (imlec) {
            const dx = b.x - imlec.x, dy = b.y - imlec.y, d = Math.hypot(dx, dy), R = 110;
            if (d < R && d > 0.1) {
              const g = (1 - d / R) * (A.mod === "kac" ? 0.9 : -0.35);
              fx += (dx / d) * g; fy += (dy / d) * g; b.isik = 1;
            }
          }
          const f = Math.hypot(fx, fy), sinir = imlec ? 0.9 : ENKUVVET * 3;
          if (f > sinir) { fx = (fx / f) * sinir; fy = (fy / f) * sinir; }
          b.vx += fx * k; b.vy += fy * k;
          const v = Math.hypot(b.vx, b.vy), en = ENHIZ * (1 + b.isik * 0.6);
          if (v > en) { b.vx = (b.vx / v) * en; b.vy = (b.vy / v) * en; }
          if (v < 1.2) { b.vx *= 1.2 / (v || 1); b.vy *= 1.2 / (v || 1); }
          b.x += b.vx * k; b.y += b.vy * k;
          if (b.x < -10) b.x += W + 20; else if (b.x > W + 10) b.x -= W + 20;
          if (b.y < -10) b.y += H + 20; else if (b.y > H + 10) b.y -= H + 20;
        }
        return true;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s;
        c.clearRect(0, 0, W, H);
        const ok = (b) => {
          const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v;
          c.moveTo(b.x + ux * 7, b.y + uy * 7);
          c.lineTo(b.x - ux * 5 - uy * 3.4, b.y - uy * 5 + ux * 3.4);
          c.lineTo(b.x - ux * 3, b.y - uy * 3);
          c.lineTo(b.x - ux * 5 + uy * 3.4, b.y - uy * 5 - ux * 3.4);
          c.closePath();
        };
        c.fillStyle = renk.yazi; c.beginPath();
        for (const b of kuslar) if (b.isik < 0.3) ok(b);
        c.fill();
        c.fillStyle = renk.mavi; c.beginPath();
        for (const b of kuslar) if (b.isik >= 0.3) ok(b);
        c.fill();
        if (imlec) {
          c.strokeStyle = renk.cizgi; c.lineWidth = 1; c.setLineDash([3, 5]);
          c.beginPath(); c.arc(imlec.x, imlec.y, 110, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        }
      },
    });

    const hareket = (e) => { imlec = konum(e, tuval); if (sh.az) sh.uyandir(); };
    // hareket azaltmada sürü yalnız imleç üstündeyken uçar, imleç gidince yerinde durur
    const cik = () => { imlec = null; if (sh.az) { sh.uyut(); sh.cizdir(); } };
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerdown", hareket);
    tuval.addEventListener("pointerleave", cik);
    tuval.addEventListener("pointercancel", cik);
    const kalk = (e) => { if (e.pointerType !== "mouse") cik(); };
    tuval.addEventListener("pointerup", kalk);
    return () => { sh.yok(); tuval.removeEventListener("pointerup", kalk); tuval.removeEventListener("pointermove", hareket); tuval.removeEventListener("pointerdown", hareket); tuval.removeEventListener("pointerleave", cik); tuval.removeEventListener("pointercancel", cik); };
  }, []);

  return (
    <>
      <div className="lbd-sahne lbd-suru"><canvas ref={tuvalRef} className="lbd-tuval lbd-kaydir" aria-hidden="true" /></div>
      <Secim etiket="İmleç" deger={ayar.mod} onChange={(v) => degistir("mod", v)} secenekler={[["kac", m.kac], ["cek", m.cek]]} />
      <div className="lbd-kaylar">
        <Kaydirici ad={m.hizalanma} min={0} max={3} adim={0.1} deger={ayar.hiza} onChange={(v) => degistir("hiza", v)} goster={(v) => v.toFixed(1)} />
        <Kaydirici ad={m.uyum} min={0} max={3} adim={0.1} deger={ayar.uyum} onChange={(v) => degistir("uyum", v)} goster={(v) => v.toFixed(1)} />
        <Kaydirici ad={m.ayrilma} min={0} max={3} adim={0.1} deger={ayar.ayril} onChange={(v) => degistir("ayril", v)} goster={(v) => v.toFixed(1)} />
      </div>
    </>
  );
};

export default Suru;
