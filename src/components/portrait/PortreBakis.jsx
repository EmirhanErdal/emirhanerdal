import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import "@/styles/portre.css";

// İmleci izleyen portre (/ben-kimim açılışı). Baş, tek fotoğraftan (LivePortrait) üretilmiş poz karelerinden çizilir:
// her karede aynı yüz, yalnız baş döner (portreMotoru.js; sayfa yüklenirken ayrı parça olarak gelir). Gövde sabit bir
// taban görüntüsüdür (omuzlar ve kolların yarısı: baş/omuz özgün fotoğraf, yanlar Flow ile genişletildi).
// Altta her zaman tam taban <img> durur: yüklenirken ve azaltılmış hareket tercihinde görünen odur, alt metni de
// taşır. Motor hazır olunca onun yerine başı saydam gövde tabanı geçer, baş tuvali fotoğraf karesinin yerine oturur.

// ?v=: portre dosyalarının içerik özeti (vite.config.js); dosya değişince adres de değişir, eski önbellek kullanılmaz
const V = `?v=${import.meta.env.VITE_PORTRE_SURUM}`;
const TABAN = `/portre/ben.webp${V}`;
// Canlı baş açık: dinlenme pozu ben.webp ile birebir aynı, yalnız baş hareket eder (gövde govde_alt.webp, sabit).
const CANLI = true;
const GOVDE = `/portre/govde_alt.webp${V}`;
// smaller copies for phones; must match the preload in index.html
export const TABAN_SRCSET = `/portre/ben-640.webp${V} 640w, /portre/ben-960.webp${V} 960w, /portre/ben.webp${V} 1610w`;
export const TABAN_SIZES = "(max-width: 833px) 70vw, 45vw";

const PortreBakis = ({ alt, className = "", onKare = null }) => {
  const azHareket = usePrefersReducedMotion();
  const basRef = useRef(null);
  const tuvalRef = useRef(null);
  const kareRef = useRef(onKare);
  useEffect(() => { kareRef.current = onKare; }, [onKare]);

  useEffect(() => {
    if (!CANLI || azHareket || !basRef.current || !tuvalRef.current) return undefined;
    let durdur = null;
    let iptal = false;
    const mobil = window.matchMedia("(pointer: coarse)").matches;
    // The live head streams a few MB of pose frames. Keep it off the critical path: start only after the page has
    // loaded and the visitor interacts (or the page sits idle for a moment); never on Save-Data or 2G/3G links.
    const ag = navigator.connection;
    if (ag?.saveData || /(^|-)?(2g|3g)$/.test(ag?.effectiveType || "")) return undefined;
    const olaylar = ["pointermove", "pointerdown", "touchstart", "scroll", "keydown"];
    let zaman = 0;
    const basla = () => {
      clearTimeout(zaman);
      olaylar.forEach((o) => window.removeEventListener(o, basla));
      window.removeEventListener("load", hazir);
      if (iptal) return;
      import("./portreMotoru").then(({ portreBaslat }) => {
        if (!iptal) durdur = portreBaslat({ kap: basRef.current, tuval: tuvalRef.current, mobil, onKare: (t) => kareRef.current?.(t) });
      });
    };
    function hazir() {
      olaylar.forEach((o) => window.addEventListener(o, basla, { once: true, passive: true }));
      zaman = setTimeout(basla, mobil ? 4000 : 2500);
    }
    if (document.readyState === "complete") hazir();
    else window.addEventListener("load", hazir, { once: true });
    return () => {
      iptal = true;
      clearTimeout(zaman);
      olaylar.forEach((o) => window.removeEventListener(o, basla));
      window.removeEventListener("load", hazir);
      durdur?.();
    };
  }, [azHareket]);

  return (
    <div className={`pb-portre ${className}`}>
      <img src={TABAN} srcSet={TABAN_SRCSET} sizes={TABAN_SIZES} width={1610} height={1700} alt={alt} className="pb-taban" fetchPriority="high" decoding="async" />
      {CANLI && !azHareket && (
        <>
          <img src={GOVDE} width={1610} height={1700} alt="" aria-hidden="true" className="pb-govde" decoding="async" fetchPriority="low" />
          <div ref={basRef} className="pb-bas">
            <canvas ref={tuvalRef} className="pb-tuval" aria-hidden="true" />
          </div>
        </>
      )}
    </div>
  );
};

export default PortreBakis;
