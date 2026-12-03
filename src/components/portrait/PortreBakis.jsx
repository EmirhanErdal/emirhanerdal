import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import "@/styles/portre.css";

// İmleci izleyen portre (/ben-kimim açılışı). Baş, tek fotoğraftan (LivePortrait) üretilmiş poz karelerinden çizilir:
// her karede aynı yüz, yalnız baş döner (portreMotoru.js; sayfa yüklenirken ayrı parça olarak gelir). Gövde sabit bir
// taban görüntüsüdür (omuzlar ve kolların yarısı: baş/omuz özgün fotoğraf, yanlar Flow ile genişletildi).
// Altta her zaman tam taban <img> durur: yüklenirken ve azaltılmış hareket tercihinde görünen odur, alt metni de
// taşır. Motor hazır olunca onun yerine başı saydam gövde tabanı geçer, baş tuvali fotoğraf karesinin yerine oturur.

const TABAN = "/portre/govde.webp";
const GOVDE = "/portre/govde_alt.webp";

const PortreBakis = ({ alt, className = "", onKare = null }) => {
  const azHareket = usePrefersReducedMotion();
  const basRef = useRef(null);
  const tuvalRef = useRef(null);
  const kareRef = useRef(onKare);
  useEffect(() => { kareRef.current = onKare; }, [onKare]);

  useEffect(() => {
    if (azHareket || !basRef.current || !tuvalRef.current) return undefined;
    let durdur = null;
    let iptal = false;
    const mobil = window.matchMedia("(pointer: coarse)").matches;
    import("./portreMotoru").then(({ portreBaslat }) => {
      if (!iptal) durdur = portreBaslat({ kap: basRef.current, tuval: tuvalRef.current, mobil, onKare: (t) => kareRef.current?.(t) });
    });
    return () => { iptal = true; durdur?.(); };
  }, [azHareket]);

  return (
    <div className={`pb-portre ${className}`}>
      <img src={TABAN} width={1610} height={1700} alt={alt} className="pb-taban" fetchPriority="high" decoding="async" />
      {!azHareket && (
        <>
          <img src={GOVDE} width={1610} height={1700} alt="" aria-hidden="true" className="pb-govde" decoding="async" />
          <div ref={basRef} className="pb-bas">
            <canvas ref={tuvalRef} className="pb-tuval" aria-hidden="true" />
          </div>
        </>
      )}
    </div>
  );
};

export default PortreBakis;
