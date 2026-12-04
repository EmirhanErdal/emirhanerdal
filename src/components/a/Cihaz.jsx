import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import "@/styles/a-cihaz.css";

// Gerçek cihaz: Apple'ın 14 inç MacBook Pro fotoğrafı (Apple Design Resources, ekranı saydam) ve gerçek iPhone
// çerçevesi. Ekran görüntüleri çerçevenin altına, ekran alanına birebir oturur (MacBook ekranı 3024×1964, ekran
// görüntüleri de o boyda üretilir: tools/mac-ekran.py). Görünür olunca ekran uyanır (karanlıktan aydınlanır, onAcik);
// indeks değişince görüntü yumuşakça geçer. İmleçle döndürme yok: fotoğraf olduğu gibi durur, yalnız camın
// üstündeki yansıma ışığı hafifçe kayar.
const Cihaz = ({ tur = "mac", gorseller, indeks = 0, gecikme = 0, onAcik, renk = "siyah", className = "" }) => {
  const azalt = useReducedMotion();
  const kap = useRef(null);
  const cb = useRef(onAcik);
  const [uyandi, setUyandi] = useState(false);
  useEffect(() => { cb.current = onAcik; });

  useEffect(() => {
    const el = kap.current;
    if (!el) return undefined;
    let z = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio < 0.3) return;
      io.disconnect();
      z = setTimeout(() => { setUyandi(true); setTimeout(() => cb.current?.(), azalt ? 0 : 900); }, azalt ? 0 : gecikme + 150);
    }, { threshold: [0, 0.3] });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(z); };
  }, [gecikme, azalt]);

  // yansıma: imleç gezindikçe camın üstündeki ışık çok az kayar (yalnız ince işaretçide)
  useEffect(() => {
    if (azalt || !window.matchMedia("(pointer: fine)").matches) return undefined;
    let kare = 0;
    const f = (e) => {
      if (kare) return;
      kare = requestAnimationFrame(() => {
        kare = 0;
        const r = kap.current?.getBoundingClientRect();
        if (!r || r.bottom < 0 || r.top > window.innerHeight) return;
        const x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / window.innerWidth * 2));
        kap.current.style.setProperty("--yx", x.toFixed(3));
      });
    };
    window.addEventListener("pointermove", f, { passive: true });
    return () => { window.removeEventListener("pointermove", f); cancelAnimationFrame(kare); };
  }, [azalt]);

  const cerceve = tur === "mac" ? `/cihaz/macbook-${renk === "gumus" ? "gumus" : "siyah"}.webp` : "/cihaz/iphone-cerceve.webp";
  return (
    <span ref={kap} className={`a-cz a-cz-${tur}${uyandi ? " uyandi" : ""} ${className}`}>
      <span className="a-cz-ekran">
        {gorseller.map((g, i) => (
          <img key={g} src={g} alt="" className={i === indeks ? "secili" : ""} decoding="async" loading="lazy" draggable="false" />
        ))}
        <i className="a-cz-cam" aria-hidden="true" />
      </span>
      <img className="a-cz-cerceve" src={cerceve} alt="" loading="lazy" decoding="async" draggable="false" />
    </span>
  );
};

export const Mac = (p) => <Cihaz tur="mac" {...p} />;
export const Tel = (p) => <Cihaz tur="tel" {...p} />;
export default Cihaz;
