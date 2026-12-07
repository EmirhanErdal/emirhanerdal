import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { siReact, siNextdotjs, siTypescript, siJavascript, siVite, siTailwindcss, siAntdesign, siReactquery, siLeaflet, siWebgl,
  siDotnet, siNodedotjs, siPython, siPostgresql, siSupabase, siGit, siGithubactions, siVercel, siTurborepo,
  siFlutter, siDart, siPwa, siClaude, siBlender, siThreedotjs } from "simple-icons";
import { siCsharp, siSql, siWindows, siRemotion } from "@/content/ekLogolar";
import { useDil, dilYolu } from "@/dil";
import { BuyukBaslik, Yuksel, useImlec, kaydir, DisOk, Ok, useYanSira, YanIpucu } from "@/components/a/parcalar";
import karbonG from "@/assets/galeri/karbon/1.png?format=webp&w=1600";
import hidrojenG from "@/assets/galeri/hidrojen/1.png?format=webp&w=1600";
import oksijenG from "@/assets/galeri/oksijen/1.png?format=webp&w=1600";
import kuryeG from "@/assets/galeri/pera-online/m-kurye.png?format=webp&w=520";
import perartG from "@/assets/projeler/perart.jpg?format=webp&w=900";
import "@/styles/a-yetkinlik.css";

// Yetkinlik (ana sayfa), işlerdeki karolarla aynı dilde: ortada büyük başlık, altında yığının altı katmanı birer kart.
// Her kartta katmanın adı ve araçları, iri bir cümle, kısa açıklama, kanıtın bulunduğu yere bağlantı ve o katmanı
// anlatan canlı bir görsel: Karbon'un gerçek ekranı (imlece eğilir), yalnız sizin satırınızın açık kaldığı kayıtlar,
// her zaman denk duran borç/alacak sütunları, çevrimdışı kaydeden Denetim Cebi, araç çağıran yapay zekâ sohbeti ve
// açılan 3B/film yelpazesi. Rakam uydurulmaz: 416 sayfa, 177 kural, 300 tur ve 2.675 kalkış doğrulanmış değerler.
const KILIT = "M12 1.5a5.5 5.5 0 0 0-5.5 5.5v3H5A1.5 1.5 0 0 0 3.5 11.5v10A1.5 1.5 0 0 0 5 23h14a1.5 1.5 0 0 0 1.5-1.5v-10A1.5 1.5 0 0 0 19 10h-1.5V7A5.5 5.5 0 0 0 12 1.5Zm0 3A2.5 2.5 0 0 1 14.5 7v3h-5V7A2.5 2.5 0 0 1 12 4.5Zm0 9.5a2 2 0 0 1 1 3.73V19.5h-2v-1.77A2 2 0 0 1 12 14Z";
const siKilit = { path: KILIT, hex: "30D158" };
// kartlardaki araçlar: logo + ad (logosu olmayanlar harf rozetiyle; araç kutusundaki listeyle aynı adlar)
const a = (ad, s) => ({ ad, s });
const KOK = "https://perabayt.github.io";

const METIN = {
  en: {
    ust: "Range", baslik: "What can I do?", alt: "Not in one corner, but across the whole product: from the screen to the database.",
    kartlar: {
      arayuz: ["Interface", "Everything you see on screen.", "Interfaces in React and Next.js. Even the portrait that follows your cursor is hand-written WebGL2.",
        [["The portrait engine", "/lab"], ["perabayt.com: 416 pages in 13 languages"]]],
      guvenlik: ["Security", "Everyone sees only their own data.", "Row-level security, least privilege and an audit trail. Costs stay hidden from anyone without the right.",
        [["Karbon: cost privacy", "/work/karbon"], ["tourpigo: 177 security policies", "/work/tourpigo"]]],
      veri: ["Server, data & deploy", "The books always balance.", "Only server functions can write to Karbon's immutable, double-entry journal.",
        [["Karbon case study", "/work/karbon"], ["300 tours, 2,675 departures validated", "/work/tourpigo"]]],
      mobil: ["Mobile & desktop", "The order, live on the map.", "Pera Online's courier app: live location, route and every delivery step on one screen. Native Windows apps on the desktop.",
        [["Pera Online", "/work/pera-online"], ["A.N.T.S", "/work/ants"]]],
      yz: ["AI", "It understands. Then calls the tool.", "A tool-calling AI layer for tourpigo, with a rule-based fallback when the model is off.",
        [["tourpigo case study", "/work/tourpigo"]]],
      tasarim: ["Design · 3D · Film", "The brand, the film and the model too.", "Product design for every app here, 3D models built in Blender and films made in code.",
        [["perArt: 3D in your browser", `${KOK}/perart/`, true], ["Every project and film", "#all"]]],
    },
    satir: "You", borc: "Debit", alacak: "Credit", denk: "Balanced", yolda: "Courier on the way", teslim: "Delivered",
    soru: "Any Cappadocia tours in June?", arac: "search_tours(region: \"Cappadocia\", month: \"June\")", yanit: "Here are the June departures, with dates and prices.",
    film: "Film", kaydir: "Swipe", anahtar: "Turnkey store",
    uygulamalar: { karbon: "Karbon · ERP", hidrojen: "Hidrojen · CRM", oksijen: "Oksijen · Agency panel" },
  },
  tr: {
    ust: "Yetkinlik", baslik: "Neler yapabiliyorum?", alt: "Tek bir alanda değil, ürünün tamamında çalışıyorum: ekrandan veritabanına.",
    kartlar: {
      arayuz: ["Arayüz", "Ekranda gördüğünüz her şey.", "React ve Next.js ile arayüzler. İmleci izleyen bu portre bile elle yazılmış WebGL2.",
        [["Portre motoru", "/lab"], ["perabayt.com: 13 dilde 416 sayfa"]]],
      guvenlik: ["Güvenlik", "Herkes yalnız kendi verisini görür.", "Satır düzeyi güvenlik, en az yetki ve iz bırakan kayıtlar. Maliyet, yetkisi olmayandan saklı.",
        [["Karbon: maliyet gizliliği", "/work/karbon"], ["tourpigo: 177 güvenlik kuralı", "/work/tourpigo"]]],
      veri: ["Sunucu, veri ve yayın", "Defter her zaman denk.", "Karbon'un değişmez, çift taraflı yevmiyesine yalnız sunucudaki fonksiyonlar yazabilir.",
        [["Karbon vaka çalışması", "/work/karbon"], ["300 tur, 2.675 kalkış doğrulandı", "/work/tourpigo"]]],
      mobil: ["Mobil ve masaüstü", "Sipariş yolda, haritada.", "Pera Online'ın kurye uygulaması: canlı konum, rota ve teslimatın her adımı tek ekranda. Masaüstünde yerel Windows uygulamaları.",
        [["Pera Online", "/work/pera-online"], ["A.N.T.S", "/work/ants"]]],
      yz: ["Yapay zekâ", "Soruyu anlar. Aracı çağırır.", "tourpigo için araç çağıran yapay zekâ katmanı; model kapalıyken kural tabanlı yedek devrede.",
        [["tourpigo vaka çalışması", "/work/tourpigo"]]],
      tasarim: ["Tasarım · 3B · Film", "Markası, filmi, maketi de.", "Buradaki her uygulamanın ürün tasarımı, Blender'da 3B maketler ve kodla üretilen filmler.",
        [["perArt: tarayıcıda dönen 3B", `${KOK}/perart/`, true], ["Bütün projeler ve filmler", "#all"]]],
    },
    satir: "Siz", borc: "Borç", alacak: "Alacak", denk: "Denk", yolda: "Kurye yolda", teslim: "Teslim edildi",
    soru: "Haziranda Kapadokya turu var mı?", arac: "tur_ara(bolge: \"Kapadokya\", ay: \"Haziran\")", yanit: "Haziran kalkışları burada; tarihler ve fiyatlarla.",
    film: "Film", kaydir: "Kaydırın", anahtar: "Anahtar teslim",
    uygulamalar: { karbon: "Karbon · ERP", hidrojen: "Hidrojen · CRM", oksijen: "Oksijen · Acente paneli" },
  },
};

const KARTLAR = [
  { id: "arayuz", renk: "#2f5bff", sinif: "genis", araclar: [a("React", siReact), a("Next.js", siNextdotjs), a("TypeScript", siTypescript),
    a("JavaScript", siJavascript), a("Vite", siVite), a("Tailwind CSS", siTailwindcss), a("Ant Design", siAntdesign),
    a("TanStack Query", siReactquery), a("WebGL", siWebgl), a("Leaflet", siLeaflet)] },
  { id: "guvenlik", renk: "#30d158", sinif: "koyu", araclar: [a("Row-level security", siKilit), a("PostgreSQL", siPostgresql), a("Supabase", siSupabase), a("SQL", siSql)] },
  { id: "veri", renk: "#16a34a", araclar: [a("C#", siCsharp), a("ASP.NET Core", siDotnet), a("Entity Framework Core", siDotnet),
    a("Node.js", siNodedotjs), a("Python", siPython), a("PostgreSQL", siPostgresql), a("Git", siGit), a("GitHub Actions", siGithubactions),
    a("Vercel", siVercel), a("Turborepo", siTurborepo)] },
  { id: "mobil", renk: "#0891b2", araclar: [a("Flutter", siFlutter), a("Dart", siDart), a("PWA", siPwa), a("WPF", siWindows), a("C#", siCsharp)] },
  { id: "yz", renk: "#d97757", araclar: [a("Claude API", siClaude)] },
  { id: "tasarim", renk: "#e8590c", sinif: "tam", araclar: [a("Blender", siBlender), a("Three.js", siThreedotjs), a("Remotion", siRemotion)] },
];

const Logo = ({ s }) => {
  const renk = s.hex === "000000" || s.hex === "FFFFFF" ? "currentColor" : `#${s.hex}`;
  return (
    <svg viewBox={s.viewBox || "0 0 24 24"} aria-hidden="true">
      {s.cizgi ? <path d={s.path} fill="none" stroke={renk} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : <path d={s.path} fill={renk} />}
    </svg>
  );
};
const Arac = ({ x }) => (
  <li>
    {x.s ? <Logo s={x.s} /> : <img src={x.resim} alt="" loading="lazy" />}
    {x.ad}
  </li>
);

const Kanit = ({ d, metin, yol, dis }) => {
  if (!yol) return <span className="a-yk-duz">{metin}</span>;
  if (dis) return <a href={yol} target="_blank" rel="noopener">{metin} <DisOk /></a>;
  if (yol.startsWith("#")) return <a href={yol} onClick={(e) => { e.preventDefault(); kaydir(yol); }}>{metin} <Ok /></a>;
  return <Link to={dilYolu(d, yol)}>{metin} <Ok /></Link>;
};

const Kart = ({ k, no, d, t, gecikme, children }) => {
  const ref = useRef(null);
  useImlec(ref);
  const [etiket, baslik, metin, kanit] = t.kartlar[k.id];
  return (
    <Yuksel as="li" gecikme={gecikme} className={`a-yk-hucre ${k.sinif || ""}`}>
      <article ref={ref} className={`a-yk a-yk-${k.id} ${k.sinif || ""}`} style={{ "--r": k.renk }}>
        <div className="a-yk-yazi">
          <div className="a-yk-ust">
            <p className="a-yk-etiket"><span className="mono">{String(no).padStart(2, "0")}</span>{etiket}</p>
          </div>
          <h3 className="a-yk-baslik">{baslik}</h3>
          <p className="a-yk-metin">{metin}</p>
          <ul className="a-yk-araclar" aria-label={d === "tr" ? "Kullandığım araçlar" : "Tools I use"}>
            {k.araclar.map((x) => <Arac key={x.ad} x={x} />)}
          </ul>
          <p className="a-yk-kanit">{kanit.map(([m, yol, dis]) => <Kanit key={m} d={d} metin={m} yol={yol} dis={dis} />)}</p>
        </div>
        <div className="a-yk-gorsel" aria-hidden="true">{children}</div>
      </article>
    </Yuksel>
  );
};

// 01 arayüz görseli: masaüstünde üç ekran üst üste (imlece eğilir); telefonda yana kaydırılan şerit, her ekranın
// üstünde uygulamanın adı ve altında noktalar (Karbon başta; sıra CSS "order" ile)
const Pencereler = ({ t }) => {
  const ref = useRef(null);
  const { sira, kaydi, git } = useYanSira(ref);
  return (
    <>
      <span ref={ref} className="a-yk-pencereler">
        {[[oksijenG, "en-arka", "oksijen"], [hidrojenG, "arka", "hidrojen"], [karbonG, "on", "karbon"]].map(([src, sinif, ad]) => (
          <span key={sinif} className={`a-yk-pencere ${sinif}`}>
            <span className="a-yk-pencere-ust"><i /><i /><i /></span>
            <img src={src} alt="" loading="lazy" decoding="async" />
            <b className="a-yk-pencere-ad">{t.uygulamalar[ad]}</b>
          </span>
        ))}
      </span>
      <YanIpucu className="a-yk-yan" n={3} sira={sira} kaydi={kaydi} git={git} yazi={t.kaydir} dugme={false} />
    </>
  );
};

// 06 tasarım · 3B · film: filmlerden 7 saniyelik sessiz döngüler (public/film, 432×768) ve perArt'ın 3B görüntüsü.
// Masaüstünde yelpaze (imleç gelince açılır), telefonda yana kaydırılan şerit. Video yalnız ekrandayken oynar,
// hareketi azaltan kullanıcıya yalnız afiş gösterilir. Dile göre metinli filmler (reklam, Les Clefs d'Or) TR/EN.
const FILMLER = [
  { ad: "anahtar", baslik: (t) => t.anahtar },
  { ad: "reklam", dilli: true, baslik: () => "Pera Yönetim" },
  { ad: "perabayt", baslik: () => "Perabayt" },
  { ad: "lcd", dilli: true, baslik: () => "Les Clefs d'Or" },
  { ad: "tourpigo", baslik: () => "tourpigo" },
];
const Oynat = () => <svg viewBox="0 0 16 16"><path d="M5 3.5v9l7.5-4.5z" /></svg>;

const FilmKare = ({ src, afis }) => {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.4 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={afis} muted loop playsInline preload="none" disablePictureInPicture />;
};

const Filmler = ({ d, t }) => {
  const ref = useRef(null);
  const { sira, kaydi, git } = useYanSira(ref);
  const n = FILMLER.length + 1;
  return (
    <>
      <span ref={ref} className="a-yk-yelpaze">
        {FILMLER.map((f, j) => {
          const ad = f.dilli ? `${f.ad}-${d === "tr" ? "tr" : "en"}` : f.ad;
          const i = j - (n - 1) / 2;
          return (
            <span key={f.ad} className="kare" style={{ "--i": i, "--a": Math.abs(i) }}>
              <FilmKare src={`/film/${ad}.mp4`} afis={`/film/${ad}.webp`} />
              <b><Oynat />{f.baslik(t)}</b>
            </span>
          );
        })}
        <span className="kare" style={{ "--i": (n - 1) / 2, "--a": (n - 1) / 2 }}>
          <img src={perartG} alt="" loading="lazy" decoding="async" />
          <b>3D · perArt</b>
        </span>
      </span>
      <YanIpucu className="a-yk-yan" n={n} sira={sira} kaydi={kaydi} git={git} yazi={t.kaydir} dugme={false} />
    </>
  );
};

const Yetkinlik = () => {
  const m = useDil();
  const d = m.dil;
  const t = METIN[d] || METIN.en;
  const kart = (id) => KARTLAR.find((k) => k.id === id);
  const sira = (id) => KARTLAR.findIndex((k) => k.id === id) + 1;
  return (
    <section id="range" className="a-ykb" aria-labelledby="a-yk-bb">
      <BuyukBaslik id="a-yk-bb" ust={t.ust} baslik={t.baslik} alt={t.alt} />
      <ul className="a-yk-izgara">
        <Kart k={kart("arayuz")} no={sira("arayuz")} d={d} t={t} gecikme={0}>
          <Pencereler t={t} />
        </Kart>

        <Kart k={kart("guvenlik")} no={sira("guvenlik")} d={d} t={t} gecikme={0.1}>
          <ul className="a-yk-satirlar">
            {[0, 1, 2, 3, 4].map((j) => (
              <li key={j} className={j === 2 ? "siz" : ""} style={{ "--j": j }}>
                <i className="av" /><span className="cizgi"><b style={{ width: `${[62, 48, 70, 54, 40][j]}%` }} /><b style={{ width: `${[34, 42, 28, 38, 46][j]}%` }} /></span>
                {j === 2 ? <em>{t.satir}</em> : <svg viewBox="0 0 24 24" className="kilit"><path d={KILIT} /></svg>}
              </li>
            ))}
          </ul>
        </Kart>

        <Kart k={kart("veri")} no={sira("veri")} d={d} t={t} gecikme={0}>
          <span className="a-yk-defter">
            <span className="sutun"><b>{t.borc}</b><span className="yigin">{[38, 27, 35].map((h, j) => <i key={j} style={{ "--h": h, "--j": j }} />)}</span></span>
            <span className="sutun"><b>{t.alacak}</b><span className="yigin">{[55, 45].map((h, j) => <i key={j} style={{ "--h": h, "--j": j + 3 }} />)}</span></span>
            <span className="denk"><svg viewBox="0 0 16 16"><path d="M3 8.5l3.2 3L13 4.5" /></svg>{t.denk}</span>
          </span>
        </Kart>

        <Kart k={kart("mobil")} no={sira("mobil")} d={d} t={t} gecikme={0.1}>
          <span className="a-yk-tel">
            <span className="ekran"><img src={kuryeG} alt="" loading="lazy" decoding="async" /></span>
            <img className="kasa" src="/cihaz/iphone-cerceve.webp" alt="" loading="lazy" decoding="async" />
            <span className="durum">
              <span className="yok"><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.2" /></svg>{t.yolda}</span>
              <span className="var"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4L19 7" /></svg>{t.teslim}</span>
            </span>
          </span>
        </Kart>

        <Kart k={kart("yz")} no={sira("yz")} d={d} t={t} gecikme={0.2}>
          <span className="a-yk-sohbet">
            <span className="ben">{t.soru}</span>
            <span className="arac"><svg viewBox="0 0 16 16"><path d="M9.5 2.5a3.5 3.5 0 0 0-3.3 4.6L2.5 10.8a1.4 1.4 0 0 0 2 2l3.7-3.7a3.5 3.5 0 0 0 4.6-3.3l-2 2-2-.6-.6-2z" /></svg><code>{t.arac}</code></span>
            <span className="o">{t.yanit}</span>
          </span>
        </Kart>

        <Kart k={kart("tasarim")} no={sira("tasarim")} d={d} t={t} gecikme={0}>
          <Filmler d={d} t={t} />
        </Kart>
      </ul>
    </section>
  );
};

export default Yetkinlik;
