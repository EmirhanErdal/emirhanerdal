import React, { useEffect, useRef } from "react";

// Dev ad: her harf imlece göre itilir (yaklaşınca kaçar, eğilir), imleç gidince yay gibi yerine döner.
// Harflerin yeri her karede ölçülmez; boyut ve kaydırma değişince yeniden ölçülür. Dokunmatikte dokunulan yer iter.
const KinetikAd = ({ metin, className = "" }) => {
  const kok = useRef(null);
  useEffect(() => {
    const el = kok.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const harfler = [...el.querySelectorAll(".ka-harf")];
    const durum = harfler.map(() => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }));
    let merkezler = [];
    const olc = () => {
      harfler.forEach((h) => { h.style.transform = "none"; });
      merkezler = harfler.map((h) => { const q = h.getBoundingClientRect(); return { x: q.left + q.width / 2 + window.scrollX, y: q.top + q.height / 2 + window.scrollY, w: q.width }; });
    };
    olc();
    let imlec = { x: -9999, y: -9999 };
    const hareket = (e) => { imlec = { x: e.clientX + window.scrollX, y: e.clientY + window.scrollY }; };
    const cik = () => { imlec = { x: -9999, y: -9999 }; };
    window.addEventListener("pointermove", hareket, { passive: true });
    document.addEventListener("pointerleave", cik);
    let kare = 0;
    const R = Math.max(180, window.innerWidth * 0.16);
    const dongu = () => {
      harfler.forEach((h, i) => {
        const m = merkezler[i], s = durum[i];
        const dx = m.x - imlec.x, dy = m.y - imlec.y, d = Math.hypot(dx, dy);
        let hx = 0, hy = 0, hr = 0;
        if (d < R) {
          const g = Math.pow(1 - d / R, 2);
          hx = (dx / (d || 1)) * g * R * 0.42;
          hy = (dy / (d || 1)) * g * R * 0.42;
          hr = (dx / (d || 1)) * g * 14;
        }
        // yay: hedefe doğru ivme, sönüm
        s.vx += (hx - s.x) * 0.12; s.vy += (hy - s.y) * 0.12; s.vr += (hr - s.r) * 0.12;
        s.vx *= 0.78; s.vy *= 0.78; s.vr *= 0.78;
        s.x += s.vx; s.y += s.vy; s.r += s.vr;
        h.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(2)}px, 0) rotate(${s.r.toFixed(2)}deg)`;
      });
      kare = requestAnimationFrame(dongu);
    };
    kare = requestAnimationFrame(dongu);
    const ro = new ResizeObserver(olc);
    ro.observe(el);
    return () => { cancelAnimationFrame(kare); ro.disconnect(); window.removeEventListener("pointermove", hareket); document.removeEventListener("pointerleave", cik); };
  }, [metin]);

  return (
    <div ref={kok} className={`kinetik ${className}`} aria-hidden="true">
      {[...metin].map((c, i) => <span key={i} className="ka-harf">{c === " " ? " " : c}</span>)}
    </div>
  );
};

export default KinetikAd;
