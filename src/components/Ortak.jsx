import React, { useEffect, useRef, useState } from "react";
import { useIstemci } from "@/hooks/useIstemci";

// Küçük ortak parçalar: ok simgeleri, görününce beliren kap, İstanbul saati, e-posta kopyalama.

export const OkAsagi = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4" /></svg>;
export const OkCapraz = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>;
export const OkSag = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;

// Ekrana girince bir kez belirir (yukarı süzülerek). Sınıf: .gor → .gor.acik
export const Gorun = ({ as: Etiket = "div", className = "", gecikme = 0, children, ...kalan }) => {
  const ref = useRef(null);
  const [acik, setAcik] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setAcik(true); io.disconnect(); } }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Etiket ref={ref} className={`gor${acik ? " acik" : ""} ${className}`} style={{ "--gec": `${gecikme}s` }} {...kalan}>{children}</Etiket>;
};

// İstanbul saati (Europe/Istanbul), saniyesiyle
const SAAT = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
export const IstanbulSaati = () => {
  // empty in the prerendered HTML and during hydration; the live clock starts after mount
  const istemci = useIstemci();
  const [s, setS] = useState(() => SAAT.format(new Date()));
  useEffect(() => {
    const z = setInterval(() => setS(SAAT.format(new Date())), 1000);
    return () => clearInterval(z);
  }, []);
  return <time className="mono" dateTime={istemci ? s : undefined}>{istemci ? s : " "}</time>;
};

// E-postayı panoya kopyalar; kısa süre "kopyalandı" der
export const useKopyala = () => {
  const [tamam, setTamam] = useState(false);
  const kopyala = async (metin) => {
    try { await navigator.clipboard.writeText(metin); setTamam(true); setTimeout(() => setTamam(false), 1600); } catch { /* izin yoksa sessiz */ }
  };
  return [tamam, kopyala];
};
