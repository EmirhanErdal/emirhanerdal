import React, { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import "@/styles/a-glitch.css";

// "Merhaba, ben Emirhan." başlığı (perabayt.com Hakkımızda > Kurucu önizlemesiyle birebir): birkaç saniyede bir
// sinyal kesilmesiyle (renk kanalları ayrılır, şeritler kayar, titrer) bozulur ve dünyanın en çok konuşulan
// dillerinden birinde yeniden belirir. Sayfanın dili önce gelir. Ekran okuyucu yalnız sabit başlığı duyar
// (aria-label). Azaltılmış harekette dönmez; bölüm görünmüyorken ya da sekme gizliyken durur. ikiSatir: selamdan
// sonra satır kırılır ("Hallo," / "ich bin Emirhan.").
const SELAMLAR = [
  { dil: "tr", metin: "Merhaba, ben Emirhan." },
  { dil: "en", metin: "Hi, I'm Emirhan." },
  { dil: "fr", metin: "Bonjour, je suis Emirhan." },
  { dil: "de", metin: "Hallo, ich bin Emirhan." },
  { dil: "es", metin: "Hola, soy Emirhan." },
  { dil: "zh", metin: "你好，我是 Emirhan。" },
  { dil: "hi", metin: "नमस्ते, मैं Emirhan हूँ।" },
  { dil: "ar", metin: "مرحبًا، أنا Emirhan." },
  { dil: "pt", metin: "Olá, eu sou o Emirhan." },
  { dil: "ru", metin: "Привет, я Emirhan." },
  { dil: "ja", metin: "こんにちは、Emirhan です。" },
  { dil: "it", metin: "Ciao, sono Emirhan." },
  { dil: "ko", metin: "안녕하세요, Emirhan입니다." },
];
const BEKLE = 2600; // her dilde duruş (ms)
const BOZUL = 720; // bozulma süresi (ms); metin ortasında değişir
const ikiyeBol = (m) => m.replace(/([,，、،])\s*/, "$1\n");

const GlitchBaslik = ({ id, className = "", sayfaDili = "tr", etiket, as: Etiket = "h1", ikiSatir = false }) => {
  const azalt = useReducedMotion();
  const sira = useMemo(() => [...SELAMLAR].sort((a, b) => (b.dil === sayfaDili) - (a.dil === sayfaDili)), [sayfaDili]);
  const [i, setI] = useState(0);
  const [bozuk, setBozuk] = useState(false);
  const kok = useRef(null);

  useEffect(() => {
    if (azalt) return undefined;
    let gorunur = true, z1 = 0, z2 = 0, z3 = 0, iptal = false;
    const tur = () => {
      if (iptal) return;
      if (!gorunur || document.hidden) { z1 = setTimeout(tur, 500); return; }
      setBozuk(true);
      z2 = setTimeout(() => setI((x) => (x + 1) % SELAMLAR.length), BOZUL * 0.45);
      z3 = setTimeout(() => { setBozuk(false); z1 = setTimeout(tur, BEKLE); }, BOZUL);
    };
    const io = new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; });
    if (kok.current) io.observe(kok.current);
    z1 = setTimeout(tur, BEKLE);
    return () => { iptal = true; clearTimeout(z1); clearTimeout(z2); clearTimeout(z3); io.disconnect(); };
  }, [azalt]);

  const s = sira[i];
  const metin = ikiSatir ? ikiyeBol(s.metin) : s.metin;
  return (
    <Etiket ref={kok} id={id} className={`${className} bk-glitch${bozuk ? " bozuk" : ""}`} aria-label={etiket}>
      <span className="bk-glitch-ic" lang={s.dil} dir={s.dil === "ar" ? "rtl" : "ltr"} data-metin={metin} aria-hidden="true">{metin}</span>
    </Etiket>
  );
};

export default GlitchBaslik;
