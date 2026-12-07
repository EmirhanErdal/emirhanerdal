/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useRef, useState } from "react";
import "@/styles/a.css";
import "@/styles/a-dokunma.css";

// Apple dilinin küçük ortak parçaları.
export const DisOk = () => <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5" /></svg>;
export const Ok = () => <span className="ok" aria-hidden="true">›</span>;

// yumuşak kaydırma (yapışık menülerin yüksekliği kadar pay bırakır)
export const kaydir = (hedef) => {
  const el = typeof hedef === "string" ? document.querySelector(hedef) : hedef;
  if (!el) return;
  const azalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--ust")) || 30) - 12, behavior: azalt ? "auto" : "smooth" });
};

// ekrana girince bir kez görünür olur (CSS: .a-yuksel → .gorundu)
export const useGorun = (esik = 0.2) => {
  const ref = useRef(null);
  const [gorundu, setGorundu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGorundu(true); io.disconnect(); } }, { threshold: esik, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [esik]);
  return [ref, gorundu];
};
export const Yuksel = ({ as: Etiket = "div", gecikme = 0, className = "", style, children, ...kalan }) => {
  const [ref, gorundu] = useGorun(0.15);
  return <Etiket ref={ref} className={`a-yuksel${gorundu ? " gorundu" : ""} ${className}`} style={{ "--g": `${gecikme}s`, ...style }} {...kalan}>{children}</Etiket>;
};

// ekrana girince sıfırdan sayan rakam ("2,675" gibi; sayı olmayan değer olduğu gibi kalır)
export const Sayac = ({ deger, dil = "en" }) => {
  const ref = useRef(null);
  const sayi = /^[\d.,]+$/.test(deger) ? Number(String(deger).replace(/[.,]/g, "")) : null;
  const [azalt] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // the real value is in the markup (prerendered HTML, crawlers, no-JS); the count-up from 0 starts the moment
  // the number's box starts entering the viewport
  const [n, setN] = useState(sayi);
  useEffect(() => {
    const el = ref.current;
    if (sayi === null || !el || azalt) return undefined;
    let kare = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      setN(0);
      const bas = performance.now(), sure = 1800;
      const adim = (t) => { const p = Math.min(1, (t - bas) / sure); setN(Math.round(sayi * (1 - (1 - p) ** 4))); if (p < 1) kare = requestAnimationFrame(adim); };
      kare = requestAnimationFrame(adim);
    }, { threshold: 0 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(kare); };
  }, [sayi, azalt]);
  return <span ref={ref}>{sayi === null ? deger : n.toLocaleString(dil === "tr" ? "tr-TR" : "en-US")}</span>;
};

// ------------------------------------------------------------------ büyük bölüm başlığı
// Üstte küçük etiket, altında iri başlık; başlık kelime kelime maskeden yükselir, *yıldızlı* kelimeler vurgu rengini
// (--vurgu) alır, "\n" satır kırar. Altında kısa bir cümle. Ekrana girince bir kez oynar.
// "*birkaç kelimelik vurgu*" de çalışır: açılan yıldızdan kapanana kadar bütün kelimeler vurgulanır.
const kelimeler = (metin) => {
  let acik = false;
  return metin.split("\n").map((satir) => satir.split(" ").filter(Boolean).map((k) => {
    const bas = k.startsWith("*"), son = k.length > 1 && k.endsWith("*");
    const vurgu = acik || bas || son;
    if (bas && !son) acik = true;
    if (son && !bas) acik = false;
    return { k: k.replace(/\*/g, ""), vurgu };
  }));
};
export const BuyukBaslik = ({ ust, baslik, alt, id, as: Etiket = "h2", className = "", children }) => {
  const [ref, gorundu] = useGorun(0.25);
  let n = 0;
  return (
    <header ref={ref} className={`a-bb${gorundu ? " gorundu" : ""} ${className}`}>
      {ust ? <p className="a-bb-ust"><i aria-hidden="true" />{ust}</p> : null}
      <Etiket id={id} className="a-bb-baslik" aria-label={baslik.replace(/\*/g, "").replace(/\n/g, " ")}>
        {kelimeler(baslik).map((satir, si) => (
          <span key={si} className="a-bb-satir" aria-hidden="true">
            {si ? <span className="a-bb-bosluk"> </span> : null}
            {satir.map(({ k, vurgu }, ki) => (
              <React.Fragment key={ki}>
                {ki ? <span className="a-bb-bosluk"> </span> : null}
                <span className="a-bb-kelime"><span className={vurgu ? "vurgu" : undefined} style={{ "--k": n++ }}>{k}</span></span>
              </React.Fragment>
            ))}
          </span>
        ))}
      </Etiket>
      {alt ? <p className="a-bb-alt" style={{ "--k": n }}>{alt}</p> : null}
      {children}
    </header>
  );
};

// ------------------------------------------------------------------ imleç izleyen yüzey
// Öğeye --mx / --my (0–1, imlecin konumu) ve --ic (0–1, etkileşim gücü) yazar; değerler yumuşakça (lerp) yaklaşır,
// böylece CSS'teki eğilme, yelpaze ve ışık her karede pürüzsüz akar. Dokunmatik ekranda --ic, öğe ekranın ortasına
// gelince 1 olur (kaydırdıkça karolar kendiliğinden "açılır").
export const useImlec = (ref) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const h = { x: 0.5, y: 0.5, i: 0 }, s = { x: 0.5, y: 0.5, i: 0 };
    let kare = 0;
    const yaz = () => { el.style.setProperty("--mx", s.x.toFixed(4)); el.style.setProperty("--my", s.y.toFixed(4)); el.style.setProperty("--ic", s.i.toFixed(4)); };
    const don = () => {
      s.x += (h.x - s.x) * 0.12; s.y += (h.y - s.y) * 0.12; s.i += (h.i - s.i) * 0.085;
      yaz();
      kare = Math.abs(h.x - s.x) + Math.abs(h.y - s.y) + Math.abs(h.i - s.i) > 0.0008 ? requestAnimationFrame(don) : 0;
    };
    const iste = () => { if (!kare) kare = requestAnimationFrame(don); };
    yaz();
    if (window.matchMedia("(hover: hover)").matches) {
      const hareket = (e) => { const r = el.getBoundingClientRect(); h.x = (e.clientX - r.left) / r.width; h.y = (e.clientY - r.top) / r.height; h.i = 1; iste(); };
      const cik = () => { h.x = 0.5; h.y = 0.5; h.i = 0; iste(); };
      el.addEventListener("pointermove", hareket, { passive: true });
      el.addEventListener("pointerleave", cik);
      return () => { cancelAnimationFrame(kare); el.removeEventListener("pointermove", hareket); el.removeEventListener("pointerleave", cik); };
    }
    const io = new IntersectionObserver(([e]) => { h.i = e.isIntersecting ? 1 : 0; iste(); }, { rootMargin: "-30% 0px -30% 0px" });
    io.observe(el);
    return () => { cancelAnimationFrame(kare); io.disconnect(); };
  }, [ref]);
};

// yerel menü: ürün sayfalarındaki gibi yapışık ince çubuk
export const YerelMenu = ({ ad, baglar, eylem }) => (
  <nav className="a-yerel" aria-label={ad}>
    <div className="a-yerel-ic">
      <span className="a-yerel-ad">{ad}</span>
      <div className="a-yerel-sag">
        {baglar.map(([hedef, yazi]) => (
          <a key={hedef} href={hedef} onClick={(e) => { e.preventDefault(); kaydir(hedef); }}>{yazi}</a>
        ))}
        {eylem}
      </div>
    </div>
  </nav>
);

// ------------------------------------------------------------------ yana kaydırılan şerit (telefon)
// useYanSira: kaydırılan kabın içinde şu an hangi öğenin başta durduğunu verir (CSS "order" ile dizilse bile görsel
// sıraya göre) ve o öğeye kaydıran git(j). YanIpucu: altında noktalar ve kayan ok ile "Kaydır" yazısı; kullanıcı bir kez
// kaydırınca yazı söner, noktalar kalır. dugme=false: aria-hidden bir görselin içinde (noktalar düğme olmaz).
export const useYanSira = (ref) => {
  const [sira, setSira] = useState(0);
  const [kaydi, setKaydi] = useState(false);
  // öğelerin kabın içeriğine göre sol kenarı (offsetParent'tan bağımsız), soldan sağa sıralı
  const ogeler = () => {
    const el = ref.current;
    if (!el) return [];
    const kok = el.getBoundingClientRect().left - el.scrollLeft;
    return [...el.children].filter((c) => c.offsetWidth > 0)
      .map((c) => ({ c, x: c.getBoundingClientRect().left - kok })).sort((a, b) => a.x - b.x);
  };
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let kare = 0;
    const olc = () => {
      kare = 0;
      const liste = ogeler();
      if (!liste.length) return;
      const pay = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
      const sol = el.scrollLeft + pay;
      let en = 0;
      liste.forEach((o, j) => { if (Math.abs(o.x - sol) < Math.abs(liste[en].x - sol)) en = j; });
      // en sağa varınca son öğe (son öğe başa gelemeyebilir)
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) en = liste.length - 1;
      setSira(en);
      if (en > 0 || el.scrollLeft > 40) setKaydi(true);
    };
    const dinle = () => { if (!kare) kare = requestAnimationFrame(olc); };
    el.addEventListener("scroll", dinle, { passive: true });
    olc();
    return () => { el.removeEventListener("scroll", dinle); cancelAnimationFrame(kare); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
  const git = (j) => {
    const el = ref.current;
    const o = ogeler()[j];
    if (!el || !o) return;
    const pay = parseFloat(getComputedStyle(el).scrollPaddingInlineStart) || 0;
    const azalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: o.x - pay, behavior: azalt ? "auto" : "smooth" });
  };
  return { sira, kaydi, git };
};

export const YanIpucu = ({ n, sira, kaydi, git, yazi, etiketler, dugme = true, className = "" }) => (
  <div className={`a-yan-ipucu${kaydi ? " kaydi" : ""} ${className}`}>
    <span className="a-yan-yazi" aria-hidden="true">{yazi}<svg viewBox="0 0 16 16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" /></svg></span>
    <span className="a-yan-noktalar">
      {Array.from({ length: n }, (_, j) => (dugme
        ? <button key={j} type="button" className={j === sira ? "simdi" : ""} onClick={() => git(j)} aria-label={etiketler?.[j] || String(j + 1)} aria-current={j === sira ? "true" : undefined}><i /></button>
        : <i key={j} className={j === sira ? "simdi" : ""} />))}
    </span>
  </div>
);
