import React, { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

// "Gerçeklik Değişiyor..." videosu: yüz hep aynı, kafa sabitlenmiş, kıyafet ~0,3 sn'de bir değişir (12 meslek, 5 tur). 19 sn'lik dikişsiz döngü
// (başı ve sonu aynı kare), sessiz. Ekranda değilken durur; hareket azaltmada oynamaz, kontrollerle başlatılır.
// Telefonda 720p, geniş ekranda 1080p dosyası yüklenir.
const GerceklikVideo = ({ etiket }) => {
  const ref = useRef(null);
  const azalt = usePrefersReducedMotion();
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (azalt) { v.pause(); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.35 });
    io.observe(v);
    return () => io.disconnect();
  }, [azalt]);
  return (
    <video
      ref={ref}
      className="lbs-gercek-video"
      poster="/film/gerceklik-poster.webp"
      muted loop playsInline preload="none" disablePictureInPicture
      controls={azalt}
      aria-label={etiket}
    >
      <source src="/film/gerceklik-720.mp4" type="video/mp4" media="(max-width: 900px)" />
      <source src="/film/gerceklik-1080.mp4" type="video/mp4" />
    </video>
  );
};

export default GerceklikVideo;
