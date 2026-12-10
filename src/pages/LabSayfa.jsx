import React, { useCallback, useMemo, useRef, useState } from "react";
import { useDil, useSayfa } from "@/dil";
import { ARACLAR } from "@/content/araclar";
import Terminal from "@/components/a/Terminal";
import { BuyukBaslik, Yuksel } from "@/components/a/parcalar";
import AcoSahnesi from "@/components/lab/AcoSahnesi";
import FizikKutu from "@/components/FizikKutu";
import KinetikAd from "@/components/ev/KinetikAd";
import PortreBakis from "@/components/portrait/PortreBakis";
import { LAB } from "@/content/lab";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import YolBulma from "@/components/lab/YolBulma";
import Siralama from "@/components/lab/Siralama";
import Yasam from "@/components/lab/Yasam";
import Suru from "@/components/lab/Suru";
import ParcacikYazi from "@/components/lab/ParcacikYazi";
import Mandelbrot from "@/components/lab/Mandelbrot";
import Dalga from "@/components/lab/Dalga";
import Easing from "@/components/lab/Easing";
import Kontrast from "@/components/lab/Kontrast";
import Sentez from "@/components/lab/Sentez";
import FraktalAgac from "@/components/lab/FraktalAgac";
import Yay from "@/components/lab/Yay";
import TelKafes from "@/components/lab/TelKafes";
import Harmonograf from "@/components/lab/Harmonograf";
import RegexTest from "@/components/lab/RegexTest";
import JsonAraci from "@/components/lab/JsonAraci";
import AkisAlani from "@/components/lab/AkisAlani";
import YazmaHizi from "@/components/lab/YazmaHizi";
import GerceklikVideo from "@/components/lab/GerceklikVideo";
import "@/styles/a-sayfalar.css";
import "@/styles/a-lab-deneyler.css";

// Laboratuvar (Apple dili): tarayıcıda çalışan deneyler. Sayfanın açılışı macOS Terminal'i (03.12.2026'da ana
// sayfadan olduğu gibi taşındı; bu bölüm korunur). Ardından büyük başlık ve dört deney karosu:
// karınca kolonisi optimizasyonu (koyu sahne, canlı ölçümler), yerçekimi oyun alanı (zıplat, yerçekimini ters çevir,
// sıfırla), portre motoru ve kinetik yazı. 05'ten sonraki deneyler src/components/lab/ altında, metinleri
// src/content/lab.js'te, stilleri src/styles/a-lab-deneyler.css'te.
const TERM = {
  en: { ust: "Lab", baslik: "A real terminal.\n*Go ahead, try it.*", alt: "Some commands change this page. Type anything, or tap a command; it works on your phone too.",
    deney: "Experiments", dbaslik: "Things I tried\n*in my spare time.*",
    gust: "AI video", gbaslik: "Reality Is\n*Shifting...*", galt: "The line between what is real and what is generated gets thinner every month. I want to work on both sides of it.",
    getiket: "Looping video: Emirhan looks into the camera while his outfit keeps switching between twelve professions." },
  tr: { ust: "Laboratuvar", baslik: "Gerçek bir terminal.\n*Deneyebilirsiniz.*", alt: "Bazı komutlar bu sayfayı değiştirir. Bir şey yazın ya da bir komuta dokunun; telefonda da çalışır.",
    deney: "Deneyler", dbaslik: "Boş zamanlarımda\n*denediklerim.*",
    gust: "Yapay zekâ ile video", gbaslik: "Gerçeklik\n*Değişiyor...*", galt: "Gerçek ile üretilen arasındaki çizgi her ay biraz daha inceliyor. Ben o çizginin iki tarafında da çalışmak istiyorum.",
    getiket: "Döngüdeki video: Emirhan kameraya bakıyor, üzerindeki kıyafet on iki meslek arasında durmadan değişiyor." },
};
const Deney = ({ no, ad, metin, className = "", children, ust }) => (
  <Yuksel as="section" className={`lbs-deney ${className}`} aria-label={ad}>
    <header className="lbs-deney-bas">
      <span className="lbs-no">{no}</span>
      <div><h3>{ad}</h3><p>{metin}</p></div>
      {ust}
    </header>
    {children}
  </Yuksel>
);

const LabSayfa = () => {
  const m = useDil();
  const s = useSayfa().lab;
  const D = s.deneyler;
  const tr = m.dil === "tr";
  const tt = TERM[m.dil] || TERM.en;

  const [durum, setDurum] = useState({ tur: 0, enIyi: 0, ilk: 0 });
  const durumAl = useCallback((x) => setDurum(x), []);

  const kutu = useRef(null);
  const [ters, setTers] = useState(false);
  // Hareket azaltmada fizik kutusu hareketsiz dizilir; düğmeleri bir şey yapmıyormuş gibi durmasın, kapalı görünsün
  const azHareket = usePrefersReducedMotion();
  const kareler = useMemo(() => ARACLAR.filter((a) => a.yol && !a.cizgi).slice(0, 14).map((a) => ({
    anahtar: a.ad, sinif: "fk-kare",
    icerik: <svg viewBox={a.kutu} role="img" aria-label={a.ad}><path d={a.yol} fill={a.renk} /></svg>,
  })), []);

  const [yazi, setYazi] = useState("Hello");
  const L = LAB[m.dil] || LAB.en;

  return (
    <div className="a-sy lbs a-lbs">
      <section id="lab" className="a-lab a-lab-sayfa" aria-labelledby="a-lab-baslik">
        <BuyukBaslik as="h1" id="a-lab-baslik" ust={tt.ust} baslik={tt.baslik} alt={tt.alt} className="a-lab-bb" />
        <Terminal />
      </section>

      <section className="lbs-gercek" aria-labelledby="a-lbs-gercek">
        <BuyukBaslik id="a-lbs-gercek" ust={tt.gust} baslik={tt.gbaslik} alt={tt.galt} className="lbs-gercek-bb" />
        <Yuksel className="lbs-gercek-kare"><GerceklikVideo etiket={tt.getiket} /></Yuksel>
      </section>

      <BuyukBaslik id="a-lbs-baslik" ust={tt.deney} baslik={tt.dbaslik} alt={s.metin} className="a-lbs-bb" />
      <div className="lbs-izgara">
        <Deney no="01" ad={D.karinca[0]} metin={D.karinca[1]} className="lbs-aco genis koyu">
          <div className="lbs-aco-sahne">
            <AcoSahnesi onDurum={durumAl} className="lbs-aco-tuval" />
          </div>
          <dl className="lbs-olcum mono">
            <div><dt>{s.tur}</dt><dd>{durum.tur}</dd></div>
            <div><dt>{s.ilk}</dt><dd>{durum.ilk ? `${durum.ilk} px` : "—"}</dd></div>
            <div><dt>{s.enIyi}</dt><dd className="iyi">{durum.enIyi && Number.isFinite(durum.enIyi) ? `${durum.enIyi} px` : "—"}</dd></div>
            <div><dt>{tr ? "Kısalma" : "Shorter by"}</dt><dd>{durum.ilk && durum.enIyi && Number.isFinite(durum.enIyi) ? `${Math.max(0, Math.round((1 - durum.enIyi / durum.ilk) * 100))}%` : "—"}</dd></div>
          </dl>
        </Deney>

        <Deney
          no="02" ad={D.yercekimi[0]} metin={D.yercekimi[1]} className="lbs-fizik"
          ust={(
            <div className="lbs-dugmeler">
              <button type="button" disabled={azHareket} onClick={() => kutu.current?.zipla()}>{tr ? "Zıplat" : "Jump"}</button>
              <button type="button" disabled={azHareket} aria-pressed={ters} onClick={() => { kutu.current?.yercekimiCevir(); setTers((t) => !t); }}>{tr ? "Yerçekimini çevir" : "Flip gravity"}</button>
              <button type="button" disabled={azHareket} onClick={() => { kutu.current?.sifirla(); setTers(false); }}>{tr ? "Sıfırla" : "Reset"}</button>
            </div>
          )}
        >
          <FizikKutu ref={kutu} ogeler={kareler} className="lbs-kutu" />
        </Deney>

        <Deney no="03" ad={D.portre[0]} metin={D.portre[1]} className="lbs-portre">
          <div className="lbs-portre-sahne"><PortreBakis alt="Emirhan Erdal" className="lbs-portre-ic" /></div>
        </Deney>

        <Deney no="04" ad={D.kinetik[0]} metin={D.kinetik[1]} className="lbs-kinetik">
          <div className="lbs-kinetik-sahne">
            <KinetikAd metin={yazi || " "} className="lbs-kinetik-yazi" />
          </div>
          <label className="lbs-kinetik-girdi">
            <span className="mono">{s.yaz}</span>
            <input value={yazi} maxLength={14} onChange={(e) => setYazi(e.target.value)} autoComplete="off" spellCheck="false" />
          </label>
        </Deney>

        {/* 05 ve sonrası: 12 sütunluk ızgarada her satır 12'ye tamamlanır (yetim karo kalmaz) */}
        <Deney no="05" ad={L.yol.ad} metin={L.yol.metin} className="lbd lbd-s12"><YolBulma m={L.yol.ui} /></Deney>
        <Deney no="06" ad={L.siralama.ad} metin={L.siralama.metin} className="lbd lbd-s7"><Siralama m={L.siralama.ui} /></Deney>
        <Deney no="07" ad={L.yasam.ad} metin={L.yasam.metin} className="lbd lbd-s5"><Yasam m={L.yasam.ui} /></Deney>
        <Deney no="08" ad={L.suru.ad} metin={L.suru.metin} className="lbd lbd-s5"><Suru m={L.suru.ui} /></Deney>
        <Deney no="09" ad={L.parcacik.ad} metin={L.parcacik.metin} className="lbd lbd-s7"><ParcacikYazi m={L.parcacik.ui} /></Deney>
        <Deney no="10" ad={L.mandelbrot.ad} metin={L.mandelbrot.metin} className="lbd lbd-s7"><Mandelbrot m={L.mandelbrot.ui} /></Deney>
        <Deney no="11" ad={L.dalga.ad} metin={L.dalga.metin} className="lbd lbd-s5"><Dalga m={L.dalga.ui} /></Deney>
        <Deney no="12" ad={L.easing.ad} metin={L.easing.metin} className="lbd lbd-s6"><Easing m={L.easing.ui} /></Deney>
        <Deney no="13" ad={L.kontrast.ad} metin={L.kontrast.metin} className="lbd lbd-s6"><Kontrast m={L.kontrast.ui} /></Deney>
        <Deney no="14" ad={L.sentez.ad} metin={L.sentez.metin} className="lbd lbd-s12"><Sentez m={L.sentez.ui} /></Deney>
        <Deney no="15" ad={L.agac.ad} metin={L.agac.metin} className="lbd lbd-s5"><FraktalAgac m={L.agac.ui} /></Deney>
        <Deney no="16" ad={L.yay.ad} metin={L.yay.metin} className="lbd lbd-s7"><Yay m={L.yay.ui} /></Deney>
        <Deney no="17" ad={L.telkafes.ad} metin={L.telkafes.metin} className="lbd lbd-s6"><TelKafes m={L.telkafes.ui} /></Deney>
        <Deney no="18" ad={L.harmonograf.ad} metin={L.harmonograf.metin} className="lbd lbd-s6"><Harmonograf m={L.harmonograf.ui} /></Deney>
        <Deney no="19" ad={L.regex.ad} metin={L.regex.metin} className="lbd lbd-s6"><RegexTest m={L.regex.ui} dil={m.dil} /></Deney>
        <Deney no="20" ad={L.json.ad} metin={L.json.metin} className="lbd lbd-s6"><JsonAraci m={L.json.ui} /></Deney>
        <Deney no="21" ad={L.akis.ad} metin={L.akis.metin} className="lbd lbd-s7"><AkisAlani m={L.akis.ui} /></Deney>
        <Deney no="22" ad={L.yazma.ad} metin={L.yazma.metin} className="lbd lbd-s5"><YazmaHizi m={L.yazma.ui} cumleler={L.yazma.cumleler} /></Deney>
      </div>
    </div>
  );
};

export default LabSayfa;
