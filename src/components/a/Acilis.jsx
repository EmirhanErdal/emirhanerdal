import React, { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useDil } from "@/dil";
import PortreBakis from "@/components/portrait/PortreBakis";
import GlitchBaslik from "@/components/a/GlitchBaslik";
import "@/styles/a-acilis.css";

// Açılış (perabayt.com Hakkımızda > Kurucu önizlemesiyle birebir, beyaz zeminde): solda turuncu unvan, iki satırlık
// ve birkaç saniyede bir sinyal bozulmasıyla başka bir dile geçen selam, kısa tanım; sağda imleci izleyen canlı
// portre, sahnenin alt kenarıyla göğüs hizasında kesilir. Kaydırınca yazı yukarı süzülüp söner.
const M = motion;

const METIN = {
  en: { unvan: "Mobile & Full-Stack Engineer", alt: "From mobile apps to the web, backend and database: I design and build products from the first idea to launch." },
  tr: { unvan: "Mobil & Full-Stack Yazılım Mühendisi", alt: "Mobil uygulamadan web arayüzüne, sunucudan veritabanına; ürünleri ilk fikirden yayına kadar tasarlayıp geliştiriyorum." },
};

const Acilis = () => {
  const m = useDil();
  const t = METIN[m.dil] || METIN.en;
  const azalt = useReducedMotion();
  const kap = useRef(null);
  const { scrollYProgress } = useScroll({ target: kap, offset: ["start start", "end start"] });
  const yaziY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const yaziO = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const portreS = useTransform(scrollYProgress, [0, 1], [1, 1.05]);

  return (
    <section ref={kap} className="a-hero" aria-labelledby="a-hero-baslik">
      <div className="a-hero-ic">
        <M.div className="a-hero-yazi" style={azalt ? undefined : { y: yaziY, opacity: yaziO }}>
          <small className="a-hero-unvan">{t.unvan}</small>
          <GlitchBaslik id="a-hero-baslik" ikiSatir className="a-hero-baslik" sayfaDili={m.dil} etiket={m.dil === "tr" ? "Merhaba, ben Emirhan." : "Hi, I'm Emirhan."} />
          <p className="a-hero-alt">{t.alt}</p>
        </M.div>
        <M.div className="a-hero-portre" style={azalt ? undefined : { scale: portreS }}>
          <PortreBakis alt="Emirhan Erdal" className="a-hero-portre-ic" />
        </M.div>
      </div>
    </section>
  );
};

export default Acilis;
