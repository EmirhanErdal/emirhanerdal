import React, { useMemo, useRef } from "react";
import { motion, useScroll, useReducedMotion } from "framer-motion";
import { useDil, useSayfa } from "@/dil";
import { ARACLAR } from "@/content/araclar";
import { DENEYIM, ILETISIM } from "@/content/site";
import PortreBakis from "@/components/portrait/PortreBakis";
import FizikKutu from "@/components/FizikKutu";
import { BuyukBaslik, Yuksel, Sayac, useImlec } from "@/components/a/parcalar";
import { kartvizitAc } from "@/components/a/kartvizitAc";
import "@/styles/a-sayfalar.css";
import "@/styles/a-hakkimda.css";

// Hakkımda (Apple dili), işe alımcı için taranabilir sırayla: (1) açılış: büyük başlık, TEK cümlelik özet, açık
// olduğu durumlar, Özgeçmiş/Kartvizit/E-posta düğmeleri; sağda imleci izleyen canlı portre. (2) Bir bakışta: dört
// gerçek rakam, ekrana girince sayar. (3) Neler yaparım: dört alan, her biri tek cümle + kanıt + araç logoları.
// (4) Deneyim rayı (geçmişten bugüne). (5) İşe alım için kısaca: eğitim, diller, çalışma şekli. (6) Dört çalışma kuralı. (7) Araç kutusu.
// Uzun paragraf yok. Rakamlar gerçek işlerden: 2 mağaza uygulaması ve 129 sayfa
// (ADS Mobil / Ship, CV'de de geçer), 4 uygulama tek veritabanı (tourpigo), 13 dil 416 sayfa (perabayt.com).
const M = motion;
const METIN = {
  en: {
    baslik: "I build products\n*end* *to* *end.*",
    ozet: "I'm a mobile and full-stack engineer in Istanbul. I take a product from the first sketch to release: mobile apps, interface, backend and database.",
    cv: "Download résumé", kartvizit: "Business card", eposta: "Email me",
    rakam: [
      ["2", "mobile apps I built on my own, live on Google Play and the App Store"],
      ["129", "pages of an operations platform, brought to the phone"],
      ["4", "apps on one database: booking site, ERP, CRM and agency portal"],
      ["13", "languages on a 416-page company site, from design to code"],
    ],
    alan: {
      ust: "What I do", baslik: "Where can I help?\n*Four* *areas.*",
      liste: [
        { ad: "Interface", metin: "Fast, accessible screens with React and Next.js.", kanit: "perabayt.com · 13 languages", araclar: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Vite"] },
        { ad: "Backend & data", metin: ".NET and PostgreSQL; the rules live in the database.", kanit: "177 row-level security policies", araclar: ["ASP.NET Core", "C#", "PostgreSQL", "Supabase", "Node.js"] },
        { ad: "Mobile", metin: "iOS and Android with Flutter, all the way to the store.", kanit: "2 apps · Google Play and App Store", araclar: ["Flutter", "Dart", "PWA", "WPF"] },
        { ad: "AI & delivery", metin: "Tool-calling assistants with Claude; shipped through CI.", kanit: "Assistant with a kill switch and fallback", araclar: ["Claude", "GitHub Actions", "Vercel"] },
      ],
    },
    yol: { ust: "Experience", baslik: "Where I've worked.\n*From* *intern* *to* *today.*", simdi: "Now", egitim: "Education" },
    kisa: {
      ust: "In short", baslik: "For recruiters,\n*the* *essentials.*",
      egitim: ["Education", "B.Sc. Computer Engineering", "İnönü University · 2020 – 2024 · GPA 3.00 / 4.00"],
      dil: ["Languages", "English · upper intermediate (B2)", "Turkish · native", ["German · elementary (A2)", "work in progress"]],
      calisma: ["How I can work", "Istanbul · GMT+3", "Full-time; on-site, hybrid or remote. Open to relocation with visa sponsorship. Two weeks' notice."],
      arayis: ["What I'm looking for", "Mid-level engineer", "Mobile (Flutter), full-stack, frontend (React) or backend (.NET, Node.js, PostgreSQL) roles."],
    },
    ilke: "How do I work?\n*In* *four* *steps.*",
    arac: "The tools\n*I* *use* *every* *week.*",
  },
  tr: {
    baslik: "Ürünleri\n*uçtan* *uca* *geliştiriyorum.*",
    ozet: "İstanbul'da Mobil & Full-Stack Yazılım Mühendisiyim. Bir ürünü ilk çizimden yayına kadar götürürüm: mobil uygulama, arayüz, sunucu ve veritabanı.",
    cv: "Özgeçmişi indir", kartvizit: "Kartvizit", eposta: "E-posta gönder",
    rakam: [
      ["2", "mobil uygulamayı tek başıma yaptım; Google Play ve App Store'da yayında"],
      ["129", "sayfalık bir operasyon platformunu telefona taşıdım"],
      ["4", "uygulama tek veritabanında: satış sitesi, ERP, CRM ve acente paneli"],
      ["13", "dilde, 416 sayfalık bir şirket sitesi; tasarımdan koda"],
    ],
    alan: {
      ust: "Neler yaparım", baslik: "Nerede işe yararım?\n*Dört* *alanda.*",
      liste: [
        { ad: "Arayüz", metin: "React ve Next.js ile hızlı, erişilebilir ekranlar.", kanit: "perabayt.com · 13 dil", araclar: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Vite"] },
        { ad: "Sunucu ve veri", metin: ".NET ve PostgreSQL; kurallar veritabanında yaşar.", kanit: "177 satır düzeyi güvenlik kuralı", araclar: ["ASP.NET Core", "C#", "PostgreSQL", "Supabase", "Node.js"] },
        { ad: "Mobil", metin: "Flutter ile iOS ve Android; mağazaya kadar.", kanit: "2 uygulama · Google Play ve App Store", araclar: ["Flutter", "Dart", "PWA", "WPF"] },
        { ad: "Yapay zekâ ve yayın", metin: "Claude ile araç çağıran asistanlar; CI ile yayın.", kanit: "Kapatma anahtarlı, yedekli asistan", araclar: ["Claude", "GitHub Actions", "Vercel"] },
      ],
    },
    yol: { ust: "Deneyim", baslik: "Çalıştığım yerler.\n*Stajdan* *bugüne.*", simdi: "Şimdi", egitim: "Eğitim" },
    kisa: {
      ust: "Kısaca", baslik: "İşe alım için\n*bilmeniz* *gerekenler.*",
      egitim: ["Eğitim", "Bilgisayar Mühendisliği (Lisans)", "İnönü Üniversitesi · 2020 – 2024 · Ortalama 3,00 / 4,00"],
      dil: ["Diller", "İngilizce · ileri orta (B2)", "Türkçe · ana dil", ["Almanca · temel (A2)", "geliştiriyorum"]],
      calisma: ["Çalışma şekli", "İstanbul · GMT+3", "Tam zamanlı; ofiste, hibrit ya da uzaktan. Vize sponsorluğuyla taşınmaya açığım. İki hafta ihbar süresi."],
      arayis: ["Aradığım rol", "Mid-level mühendis", "Mobil (Flutter), full-stack, frontend (React) ya da backend (.NET, Node.js, PostgreSQL) rolleri."],
    },
    ilke: "Nasıl çalışırım?\n*Dört* *adımda.*",
    arac: "Her hafta kullandığım\n*araçlar.*",
  },
};

const ARAC = Object.fromEntries(ARACLAR.map((a) => [a.ad, a]));
const AracLogo = ({ a }) => (a.yol
  ? <svg viewBox={a.kutu} aria-hidden="true">{a.cizgi
    ? <path d={a.yol} fill="none" stroke={a.renk} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    : <path d={a.yol} fill={a.renk} />}</svg>
  : <img src={a.resim} alt="" loading="lazy" draggable="false" />);

const IndirOk = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v8M4.5 7.5L8 11l3.5-3.5M3 13.5h10" /></svg>;
const Kart = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11v8h-11zM5 7h3M5 9.3h5" /></svg>;
const Zarf = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11v8h-11zM3 4.5l5 4 5-4" /></svg>;

// Diller başlığının yanındaki "geliştiriyorum" çipinde terleyen gülücük (😅 gibi): gözleri sırayla
// açılıp kısılır, alnındaki ter damlası hafifçe süzülür; üstüne gelince başını yana eğer.
const Gulucuk = () => (
  <svg className="a-hk-gulucuk" viewBox="0 0 24 24" aria-hidden="true">
    <circle className="yuz" cx="11.5" cy="12.5" r="10" />
    <g className="acik"><ellipse cx="8" cy="10.2" rx="1.3" ry="1.75" /><ellipse cx="15" cy="10.2" rx="1.3" ry="1.75" /></g>
    <path className="kapali" d="M6.4 10.8q1.6-1.9 3.2 0M13.4 10.8q1.6-1.9 3.2 0" />
    <path className="agiz" d="M6.7 13.6h9.6q-.6 4.7-4.8 4.7t-4.8-4.7z" />
    <path className="dis" d="M7.2 13.6h8.6q-.1 1.1-.4 1.7H7.6q-.3-.6-.4-1.7z" />
    <path className="ter" d="M20.4 2.6c1.3 1.9 2 3 2 4a2 2 0 0 1-4 0c0-1 .7-2.1 2-4z" />
  </svg>
);

// ışığı imleci izleyen gri karo (Neler yaparım ve kurallar)
const IsikliKaro = ({ as = "li", gecikme, className = "", children }) => {
  const ref = useRef(null);
  useImlec(ref);
  return (
    <Yuksel as={as} gecikme={gecikme} className={className}>
      <div ref={ref} className="a-hk-karo">{children}</div>
    </Yuksel>
  );
};

// deneyim rayı: kaydırdıkça yukarıdan aşağı dolar
const Yol = ({ d, t }) => {
  const azalt = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 72%", "end 60%"] });
  // geçmişten bugüne: üniversiteyle başlar, en altta şimdiki iş (DENEYIM yeniden eskiye sıralı, ters çevrilir)
  const satirlar = [{ ...DENEYIM.egitim[d], egitim: true }, ...[...DENEYIM[d]].reverse()];
  return (
    <section className="a-hk-yol" aria-labelledby="a-hk-yol-baslik">
      <BuyukBaslik id="a-hk-yol-baslik" ust={t.ust} baslik={t.baslik} />
      <ol ref={ref} className="a-hk-yol-liste">
        <span className="a-hk-ray" aria-hidden="true"><M.i style={{ scaleY: azalt ? 1 : scrollYProgress }} /></span>
        {satirlar.map((k, i) => (
          <Yuksel as="li" key={k.yer + k.tarih} gecikme={0.05} className={`a-hk-durak${k.simdi ? " simdi" : ""}${k.egitim ? " egitim" : ""}`} style={{ "--k": i }}>
            <span className="a-hk-nokta" aria-hidden="true" />
            <span className="a-hk-tarih">{k.tarih}{k.simdi ? <em>{t.simdi}</em> : null}{k.egitim ? <em>{t.egitim}</em> : null}</span>
            <div>
              <h3>{k.egitim ? k.yer : k.rol} <span>· {k.egitim ? k.rol : k.yer}</span></h3>
              {k.metin && !k.egitim ? <p>{k.metin}</p> : null}
            </div>
          </Yuksel>
        ))}
      </ol>
    </section>
  );
};

const Hakkimda = () => {
  const m = useDil();
  const s = useSayfa().hakkimda;
  const d = m.dil;
  const t = METIN[d];
  const ogeler = useMemo(() => ARACLAR.map((a) => ({ anahtar: a.ad, icerik: <><AracLogo a={a} />{a.ad}</>, sinif: "fk-hap" })), []);
  return (
    <div className="a-sy a-hk">
      <section className="a-hk-bas" aria-labelledby="a-hk-baslik">
        <div className="a-hk-yazi">
          <BuyukBaslik as="h1" id="a-hk-baslik" ust={s.etiket} baslik={t.baslik} className="sol" />
          <Yuksel as="p" gecikme={0.35} className="a-hk-ozet">{t.ozet}</Yuksel>
          <Yuksel as="ul" gecikme={0.45} className="a-hk-acik">{m.hero.acik.map((a) => <li key={a}><i />{a}</li>)}</Yuksel>
          <Yuksel gecikme={0.55} className="a-hk-dugmeler">
            <a className="a-btn" href={d === "tr" ? ILETISIM.cvTr : ILETISIM.cv} download><IndirOk />{t.cv}</a>
            <button type="button" className="a-btn cizgi" onClick={kartvizitAc}><Kart />{t.kartvizit}</button>
            <a className="a-hk-bag" href={`mailto:${ILETISIM.eposta}`}><Zarf />{t.eposta}</a>
          </Yuksel>
        </div>
        <figure className="a-hk-portre">
          <PortreBakis alt="Emirhan Erdal" className="a-hk-portre-ic" />
          <figcaption><i />{m.hero.canli} · {m.hero.takip}</figcaption>
        </figure>
      </section>

      <section className="a-hk-rakamlar" aria-label={d === "tr" ? "Bir bakışta" : "At a glance"}>
        <ul>
          {t.rakam.map(([n, x], i) => (
            <Yuksel as="li" key={x} gecikme={i * 0.08}>
              <b><Sayac deger={n} dil={d} /></b>
              <span>{x}</span>
            </Yuksel>
          ))}
        </ul>
      </section>

      <section className="a-hk-alanlar" aria-labelledby="a-hk-alan-baslik">
        <BuyukBaslik id="a-hk-alan-baslik" ust={t.alan.ust} baslik={t.alan.baslik} />
        <ol className="a-hk-izgara">
          {t.alan.liste.map((x, i) => (
            <IsikliKaro key={x.ad} gecikme={(i % 2) * 0.1} className="a-hk-alan">
              <span className="a-hk-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{x.ad}</h3>
              <p>{x.metin}</p>
              <span className="a-hk-kanit"><i aria-hidden="true" />{x.kanit}</span>
              <ul className="a-hk-logolar" aria-label={x.araclar.join(", ")}>
                {x.araclar.map((ad) => (ARAC[ad] ? <li key={ad} title={ad}><AracLogo a={ARAC[ad]} /></li> : null))}
              </ul>
            </IsikliKaro>
          ))}
        </ol>
      </section>

      <Yol d={d} t={t.yol} />

      <section className="a-hk-kisa" aria-labelledby="a-hk-kisa-baslik">
        <BuyukBaslik id="a-hk-kisa-baslik" ust={t.kisa.ust} baslik={t.kisa.baslik} />
        <ul className="a-hk-kisa-izgara">
          {[t.kisa.arayis, t.kisa.calisma, t.kisa.egitim, t.kisa.dil].map(([e, a, b, ek], i) => (
            <Yuksel as="li" key={e} gecikme={i * 0.08}>
              <small>{e}{ek ? <span className="a-hk-cip" title="Ich lerne noch!">{ek[1]}<Gulucuk /></span> : null}</small>
              <b>{a}</b>
              {ek ? <b>{ek[0]}</b> : null}
              <span>{b}</span>
            </Yuksel>
          ))}
        </ul>
      </section>

      <section className="a-hk-ilkeler" aria-labelledby="a-hk-ilke-baslik">
        <BuyukBaslik id="a-hk-ilke-baslik" ust={s.ilkeler.etiket} baslik={t.ilke} />
        <ol className="a-hk-izgara dortlu">
          {s.ilkeler.liste.map(([b, x], i) => (
            <IsikliKaro key={b} gecikme={i * 0.06} className="a-hk-ilke">
              <span className="a-hk-no">{String(i + 1).padStart(2, "0")}</span>
              <h3>{b}</h3>
              <p>{x}</p>
            </IsikliKaro>
          ))}
        </ol>
      </section>

      <section className="a-hk-arac" aria-labelledby="a-hk-arac-baslik">
        <BuyukBaslik id="a-hk-arac-baslik" ust={s.araclar.etiket} baslik={t.arac} alt={s.araclar.ipucu} />
        <div className="a-hk-kutu-kap">
          <FizikKutu ogeler={ogeler} className="a-hk-kutu" tavan={false} gecikme={250} />
          <ul className="a-gizli">{ARACLAR.map((a) => <li key={a.ad}>{a.ad}</li>)}</ul>
        </div>
      </section>
    </div>
  );
};

export default Hakkimda;
