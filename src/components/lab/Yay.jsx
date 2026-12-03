import React, { useEffect, useRef, useState } from "react";
import { sahneKur, konum, rgba } from "./ortak";
import { Kaydirici } from "./Kontroller";

// 16 · Yay fiziği: sönümlü harmonik osilatör, F = −k·x − c·v. Her karede 8 alt adım yarı örtük Euler ile çözülür.
// Top bırakılınca, sürüklerken ölçülen hızla yola çıkar. Alttaki şerit son üç saniyenin yer değiştirmesini çizer.
// Parametreler framer-motion'ın spring ayarlarıyla aynı anlamda; çıktı satırı doğrudan kopyalanabilir.

const GECMIS = 180;

const Yay = ({ m }) => {
  const tuvalRef = useRef(null);
  const [ayar, setAyar] = useState({ k: 170, c: 12, kutle: 1 });
  const ayarRef = useRef(ayar);
  const api = useRef(null);
  const degistir = (k, v) => { const y = { ...ayarRef.current, [k]: v }; ayarRef.current = y; setAyar(y); api.current?.it(); };

  useEffect(() => {
    const tuval = tuvalRef.current;
    let x = 0, y = 0, vx = 0, vy = 0, tut = null, sakin = 0, sh = null, ilk = true;
    const gx = new Float32Array(GECMIS), gy = new Float32Array(GECMIS);
    let gi = 0;
    const GH = 78;

    sh = sahneKur(tuval, {
      otomatik: false,
      gorunurluk: (v) => { if (v && ilk && !sh.az) { ilk = false; x = -Math.min(140, sh.W * 0.28); y = -50; sh.uyandir(); } },
      adim: (dt) => {
        const A = ayarRef.current;
        if (tut) {
          const yx = tut.x, yy = tut.y;
          vx = vx * 0.5 + ((yx - x) / Math.max(dt, 1 / 120)) * 0.5; vy = vy * 0.5 + ((yy - y) / Math.max(dt, 1 / 120)) * 0.5;
          x = yx; y = yy;
        } else {
          const h = dt / 8;
          for (let i = 0; i < 8; i++) {
            vx += ((-A.k * x - A.c * vx) / A.kutle) * h; vy += ((-A.k * y - A.c * vy) / A.kutle) * h;
            x += vx * h; y += vy * h;
          }
        }
        gx[gi] = x; gy[gi] = y; gi = (gi + 1) % GECMIS;
        if (!tut && Math.abs(x) + Math.abs(y) < 0.2 && Math.abs(vx) + Math.abs(vy) < 0.5) sakin++; else sakin = 0;
        return sakin < GECMIS;
      },
      ciz: (s) => {
        const { c, W, H, renk } = s;
        c.clearRect(0, 0, W, H);
        const sh2 = H - GH, ax = W / 2, ay = sh2 / 2, bx = ax + x, by = ay + y;
        // ızgara noktaları
        c.fillStyle = rgba(renk.yazi, 0.08);
        for (let i = 24; i < W; i += 24) for (let j = 24; j < sh2; j += 24) c.fillRect(i - 1, j - 1, 2, 2);
        // yay sarmalı
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, N = 16, gen = 9;
        c.strokeStyle = renk.ikincil; c.lineWidth = 1.6; c.lineJoin = "round"; c.beginPath(); c.moveTo(ax, ay);
        for (let i = 1; i < N; i++) {
          const t = i / N, sap = (i % 2 ? 1 : -1) * gen * Math.min(1, L / 60);
          c.lineTo(ax + dx * t - uy * sap, ay + dy * t + ux * sap);
        }
        c.lineTo(bx, by); c.stroke();
        c.strokeStyle = renk.yazi; c.lineWidth = 2; c.beginPath(); c.arc(ax, ay, 6, 0, Math.PI * 2); c.stroke();
        c.fillStyle = rgba(renk.mavi, 0.16); c.beginPath(); c.arc(bx, by, 30, 0, Math.PI * 2); c.fill();
        c.fillStyle = renk.mavi; c.beginPath(); c.arc(bx, by, 20, 0, Math.PI * 2); c.fill();
        // grafik şeridi
        c.strokeStyle = renk.gri2; c.lineWidth = 1; c.beginPath(); c.moveTo(0, sh2 + 0.5); c.lineTo(W, sh2 + 0.5); c.stroke();
        c.setLineDash([2, 4]); c.beginPath(); c.moveTo(16, sh2 + GH / 2 + 0.5); c.lineTo(W - 16, sh2 + GH / 2 + 0.5); c.stroke(); c.setLineDash([]);
        const enb = Math.max(60, Math.min(W, sh2) * 0.45);
        const seri = (dizi, renkC) => {
          c.strokeStyle = renkC; c.lineWidth = 1.8; c.beginPath();
          for (let i = 0; i < GECMIS; i++) {
            const v = dizi[(gi + i) % GECMIS], px = (i / (GECMIS - 1)) * W, py = sh2 + GH / 2 - Math.max(-1, Math.min(1, v / enb)) * (GH / 2 - 8);
            i ? c.lineTo(px, py) : c.moveTo(px, py);
          }
          c.stroke();
        };
        seri(gy, rgba(renk.yazi, 0.35)); seri(gx, renk.mavi);
      },
    });

    const bas = (e) => {
      const p = konum(e, tuval), bx = sh.W / 2 + x, by = (sh.H - GH) / 2 + y;
      if (Math.hypot(p.x - bx, p.y - by) > 44) return;
      tuval.setPointerCapture(e.pointerId);
      tut = { x: p.x - sh.W / 2, y: p.y - (sh.H - GH) / 2, ox: p.x - bx, oy: p.y - by };
      tut.x -= tut.ox; tut.y -= tut.oy;
      sh.uyandir();
    };
    const hareket = (e) => {
      const p = konum(e, tuval);
      if (!tut) { const bx = sh.W / 2 + x, by = (sh.H - GH) / 2 + y; tuval.style.cursor = Math.hypot(p.x - bx, p.y - by) < 44 ? "grab" : "default"; return; }
      const sinirX = sh.W / 2 - 24, sinirY = (sh.H - GH) / 2 - 24;
      tut.x = Math.max(-sinirX, Math.min(sinirX, p.x - sh.W / 2 - tut.ox));
      tut.y = Math.max(-sinirY, Math.min(sinirY, p.y - (sh.H - GH) / 2 - tut.oy));
    };
    const birak = () => { if (tut) { tut = null; sh.uyandir(); } };
    tuval.addEventListener("pointerdown", bas);
    tuval.addEventListener("pointermove", hareket);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointercancel", birak);
    api.current = { it: () => { if (!tut && Math.abs(x) + Math.abs(y) < 1) { x = -Math.min(120, sh.W * 0.25); y = 0; vx = 0; vy = 0; } sh.uyandir(); } };
    return () => {
      sh.yok();
      tuval.removeEventListener("pointerdown", bas); tuval.removeEventListener("pointermove", hareket);
      tuval.removeEventListener("pointerup", birak); tuval.removeEventListener("pointercancel", birak);
    };
  }, []);

  const zeta = ayar.c / (2 * Math.sqrt(ayar.k * ayar.kutle));
  const tur = zeta < 0.98 ? m.az : zeta <= 1.02 ? m.kritik : m.asiri;
  const kod = `{ type: "spring", stiffness: ${ayar.k}, damping: ${ayar.c}, mass: ${ayar.kutle} }`;
  return (
    <>
      <div className="lbd-sahne lbd-yay">
        <canvas ref={tuvalRef} className="lbd-tuval lbd-dokun" aria-hidden="true" />
        <p className="lbd-not sag ust">{m.oran} ζ = {zeta.toFixed(2)} · {tur}</p>
      </div>
      <div className="lbd-kaylar">
        <Kaydirici ad={m.sertlik} min={20} max={500} adim={5} deger={ayar.k} onChange={(v) => degistir("k", v)} />
        <Kaydirici ad={m.sonum} min={1} max={60} deger={ayar.c} onChange={(v) => degistir("c", v)} />
        <Kaydirici ad={m.kutle} min={0.5} max={5} adim={0.1} deger={ayar.kutle} onChange={(v) => degistir("kutle", v)} goster={(v) => v.toFixed(1)} />
      </div>
      <div className="lbd-css"><code>{kod}</code></div>
    </>
  );
};

export default Yay;
