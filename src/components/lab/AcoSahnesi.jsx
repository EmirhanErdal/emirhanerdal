import React, { useEffect, useRef } from "react";
import { karincaCiz } from "@/components/lab/karincaMotoru";

// Teknoloji açılışı: gerçek bir yapay zeka algoritması olan Karınca Kolonisi Optimizasyonu'nun (ACO)
// canlı hâli. Düğümlerden oluşan bir ağda karıncalar yuvadan yiyeceğe yol arar: her kavşakta bir
// sonraki kenarı feromon ve kısalığa göre olasılıkla seçer, aynı düğüme dönmez. Yiyeceğe varan
// karınca geldiği yoldan geri dönerken yolun kısalığıyla orantılı feromon bırakır; feromon zamanla
// uçar. Böylece kısa yollar güçlenir ve koloni en kısa yolu birlikte bulur. Bulunan en iyi yol yeşil
// çizilir. Bir düğüme tıklamak yiyeceği oraya taşır, koloni yeni yolu arar.
// Hareket azaltma açıksa tek kare; ekran dışındayken durur.

const rnd = (a, b) => a + Math.random() * (b - a);
const ALFA = 1.4, BETA = 1.2, YON = 2.2, BUHAR = 0.996, Q = 400;
// En iyi yol bu kadar varış boyunca kısalmazsa koloni o yolda karar kılar: yeni yola çıkan her karınca onu izler
const YAKINSAMA = 25;

const AcoSahnesi = ({ onDurum, className = "" }) => {
  const tuvalRef = useRef(null);
  const durumRef = useRef(onDurum);
  useEffect(() => { durumRef.current = onDurum; }, [onDurum]);

  useEffect(() => {
    const tuval = tuvalRef.current;
    const c = tuval.getContext("2d");
    const kap = tuval.parentElement;
    const azHareket = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 1, H = 1, dpr = 1, raf = 0, gorunur = true, kare = 0;
    let dugumler = [], kenarlar = [], komsu = [], karincalar = [];
    let yuva = 0, yem = 0, enIyi = null, enIyiUzun = Infinity, tur = 0, ilkUzun = 0, sonIyilesme = 0;

    const kenarAnahtar = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    const kenarBul = new Map();

    const agKur = () => {
      // Düğümler: titreşimli ızgara (rastgele ama dengeli dağılım), uçlarda yuva ve yiyecek
      const sut = W < 600 ? 6 : 9, sat = W < 600 ? 5 : 5;
      dugumler = [];
      for (let i = 0; i < sut; i++)
        for (let j = 0; j < sat; j++) {
          const x = W * (0.08 + (0.84 * i) / (sut - 1)) + rnd(-1, 1) * (W / sut) * 0.28;
          // Dar ekranda alttaki ölçüm kutusu ağı örtmesin: ağ üst üçte ikide durur
          const yBas = W < 600 ? 0.15 : 0.18, yAlan = W < 600 ? 0.46 : 0.7;
          const y = H * (yBas + (yAlan * j) / (sat - 1)) + rnd(-1, 1) * (H / sat) * (W < 600 ? 0.18 : 0.3);
          dugumler.push({ x, y });
        }
      const solOrta = dugumler.reduce((e, d, i) => (Math.abs(d.y - H / 2) + d.x * 0.6 < Math.abs(dugumler[e].y - H / 2) + dugumler[e].x * 0.6 ? i : e), 0);
      const sagOrta = dugumler.reduce((e, d, i) => (Math.abs(d.y - H / 2) + (W - d.x) * 0.6 < Math.abs(dugumler[e].y - H / 2) + (W - dugumler[e].x) * 0.6 ? i : e), 0);
      yuva = solOrta; yem = sagOrta;
      // Kenarlar: her düğümü en yakın 4 komşusuna bağla
      kenarlar = []; kenarBul.clear();
      dugumler.forEach((d, i) => {
        const yakin = dugumler.map((e, j) => ({ j, d: Math.hypot(e.x - d.x, e.y - d.y) })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 4);
        for (const o of yakin) {
          const k = kenarAnahtar(i, o.j);
          if (!kenarBul.has(k)) { const kn = { a: Math.min(i, o.j), b: Math.max(i, o.j), uzun: o.d, feromon: 0.6 }; kenarBul.set(k, kn); kenarlar.push(kn); }
        }
      });
      komsu = dugumler.map(() => []);
      for (const k of kenarlar) { komsu[k.a].push(k.b); komsu[k.b].push(k.a); }
    };
    const sifirla = () => {
      for (const k of kenarlar) k.feromon = 0.6;
      enIyi = null; enIyiUzun = Infinity; tur = 0; ilkUzun = 0; sonIyilesme = 0;
      for (const k of karincalar) yeniTur(k);
    };
    const yeniTur = (k) => {
      const d = dugumler[yuva];
      k.x = d.x; k.y = d.y; k.yol = [yuva]; k.ziyaret = new Set([yuva]); k.donus = false; k.adim = 0; k.uzun = 0; k.hedef = null;
    };
    const kur = () => {
      const r = kap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      agKur();
      const olcek = Math.max(0.55, Math.min(0.85, W / 1500));
      karincalar = Array.from({ length: W < 600 ? 18 : 30 }, () => ({ aci: 0, olcek: olcek * rnd(0.9, 1.05), hiz: rnd(2.6, 3.4) * Math.max(0.8, W / 1300) }));
      sifirla();
      // Karıncalar aynı anda yola çıkmasın
      karincalar.forEach((k, i) => { k.bekle = i * 6; });
    };
    // Kavşakta seçim: feromon^α · (1/uzunluk)^β, ziyaret edilmemiş komşular arasından
    const sec = (k) => {
      const su = k.yol[k.yol.length - 1];
      // Koloni karar kıldıysa ve karınca en iyi yolun üstündeyse: sapmadan o yoldan devam eder
      if (enIyi && tur - sonIyilesme >= YAKINSAMA && enIyi[k.yol.length - 1] === su && k.yol.every((n, i) => enIyi[i] === n)) {
        return enIyi[k.yol.length] ?? null;
      }
      const adaylar = komsu[su].filter((n) => !k.ziyaret.has(n));
      if (!adaylar.length) return null;
      const F = dugumler[yem], S = dugumler[su];
      const agirlik = adaylar.map((n) => {
        const kn = kenarBul.get(kenarAnahtar(su, n)), N = dugumler[n];
        // Sezgi: kısa kenar ve yiyeceğe yaklaştıran kenar daha çekici (-1: uzaklaştırır, 1: tam yaklaştırır)
        const yaklas = (Math.hypot(F.x - S.x, F.y - S.y) - Math.hypot(F.x - N.x, F.y - N.y)) / kn.uzun;
        return Math.pow(kn.feromon, ALFA) * Math.pow(100 / kn.uzun, BETA) * Math.pow(1.15 + yaklas, YON);
      });
      let r = Math.random() * agirlik.reduce((a, b) => a + b, 0);
      for (let i = 0; i < adaylar.length; i++) { r -= agirlik[i]; if (r <= 0) return adaylar[i]; }
      return adaylar[adaylar.length - 1];
    };
    const ilerle = () => {
      kare++;
      for (const kn of kenarlar) kn.feromon = Math.max(0.2, kn.feromon * BUHAR);   // feromon uçar
      for (const k of karincalar) {
        if (k.bekle > 0) { k.bekle--; continue; }
        if (!k.hedef) {
          if (!k.donus && enIyi && tur - sonIyilesme >= YAKINSAMA && !k.yol.every((n, i) => enIyi[i] === n)) {
            // Koloni karar kıldı ama bu karınca başka bir yolda: kendi izinden yuvaya döner, sonra en iyi yolu izler
            k.donus = true; k.adim = k.yol.length - 1; k.izBirak = false;
          }
          if (!k.donus) {
            const n = sec(k);
            if (n === null) { yeniTur(k); continue; }       // çıkmaz: yuvaya dön, baştan dene
            k.hedef = n;
          } else {
            k.adim--;
            if (k.adim < 0) { yeniTur(k); k.bekle = rnd(0, 20) | 0; continue; }
            k.hedef = k.yol[k.adim];
          }
        }
        const h = dugumler[k.hedef], dx = h.x - k.x, dy = h.y - k.y, d = Math.hypot(dx, dy);
        k.aci = Math.atan2(dy, dx);
        if (d <= k.hiz) {
          k.x = h.x; k.y = h.y;
          if (!k.donus) {
            const onceki = k.yol[k.yol.length - 1];
            k.uzun += kenarBul.get(kenarAnahtar(onceki, k.hedef)).uzun;
            k.yol.push(k.hedef); k.ziyaret.add(k.hedef);
            if (k.hedef === yem) {
              // Yiyecek bulundu: en iyi yol mu? Dönüşte feromon bırakacak
              tur++;
              if (!ilkUzun) ilkUzun = k.uzun;
              if (k.uzun < enIyiUzun) { enIyiUzun = k.uzun; enIyi = [...k.yol]; sonIyilesme = tur; }
              k.donus = true; k.adim = k.yol.length - 1;
              // Yalnızca iyi yollar iz bırakır (en iyinin %25 fazlasına kadar): uzun dolambaçlar ağı boyamasın
              k.izBirak = k.uzun <= enIyiUzun * 1.25;
              // En iyi yol her varışta biraz daha güçlenir (elitist karınca)
              for (let i = 1; i < enIyi.length; i++) kenarBul.get(kenarAnahtar(enIyi[i - 1], enIyi[i])).feromon += (Q * 0.5) / enIyiUzun;
            }
          } else {
            const sonraki = k.yol[k.adim - 1];
            if (sonraki !== undefined && k.izBirak) {
              const kn = kenarBul.get(kenarAnahtar(k.hedef, sonraki));
              kn.feromon += Q / k.uzun;
            }
          }
          k.hedef = null;
        } else { k.x += (dx / d) * k.hiz; k.y += (dy / d) * k.hiz; }
      }
      if (kare % 15 === 0) durumRef.current?.({ tur, enIyi: Math.round(enIyiUzun), ilk: Math.round(ilkUzun) });
    };
    const ciz = () => {
      c.clearRect(0, 0, W, H);
      const enCok = kenarlar.reduce((m, k) => Math.max(m, k.feromon), 1.5);
      c.lineCap = "round";
      for (const k of kenarlar) {
        const A = dugumler[k.a], B = dugumler[k.b];
        c.strokeStyle = "rgba(237,235,227,0.08)"; c.lineWidth = 1;
        c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
        const g = Math.pow(Math.max(0, (k.feromon - 0.2) / Math.max(0.01, enCok - 0.2)), 1.8);
        if (g > 0.02) {
          c.strokeStyle = `rgba(255,107,44,${Math.min(0.95, g)})`; c.lineWidth = 1 + g * 4.5;
          c.beginPath(); c.moveTo(A.x, A.y); c.lineTo(B.x, B.y); c.stroke();
        }
      }
      if (enIyi) {
        c.strokeStyle = "rgba(198,227,92,0.9)"; c.lineWidth = 2; c.setLineDash([6, 6]); c.lineDashOffset = -kare * 0.6;
        c.beginPath(); enIyi.forEach((n, i) => { const d = dugumler[n]; i ? c.lineTo(d.x, d.y) : c.moveTo(d.x, d.y); }); c.stroke();
        c.setLineDash([]);
      }
      dugumler.forEach((d, i) => {
        if (i === yuva || i === yem) return;
        c.fillStyle = "rgba(237,235,227,0.35)"; c.beginPath(); c.arc(d.x, d.y, 2.6, 0, Math.PI * 2); c.fill();
      });
      // Yuva ve yiyecek
      const Y = dugumler[yuva], F = dugumler[yem];
      const g = c.createRadialGradient(Y.x, Y.y, 2, Y.x, Y.y, 26);
      g.addColorStop(0, "rgba(0,0,0,0.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.beginPath(); c.arc(Y.x, Y.y, 26, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(198,227,92,0.5)"; c.lineWidth = 1.2; c.beginPath(); c.arc(Y.x, Y.y, 13, 0, Math.PI * 2); c.stroke();
      const atim = (kare % 90) / 90;
      c.strokeStyle = `rgba(255,154,90,${0.6 * (1 - atim)})`; c.beginPath(); c.arc(F.x, F.y, 10 + atim * 18, 0, Math.PI * 2); c.stroke();
      c.fillStyle = "#e9a352"; c.beginPath(); c.arc(F.x, F.y, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#c27a2e"; c.beginPath(); c.arc(F.x + 2, F.y + 2, 4, 0, Math.PI * 2); c.fill();
      for (const k of karincalar) if (k.bekle <= 0) karincaCiz(c, k, { renk: "mekanik-gece", yuk: k.donus, golge: false });
    };
    const dongu = () => {
      // Ekran dışındayken döngü tamamen durur; yeniden görününce gözlemci başlatır
      if (!gorunur) { raf = 0; return; }
      raf = requestAnimationFrame(dongu);
      if (document.hidden) return;
      ilerle(); ilerle(); ciz();                       // iki adım: arama izlenecek hızda ilerlesin
    };
    // Hareket azaltmada döngü yok: arama önceden koşturulup tek kare çizilir (açılışta, boyut değişince, tıklayınca)
    const onIsit = () => {
      for (let i = 0; i < (azHareket ? 2500 : 60); i++) ilerle();
      ciz();
      if (azHareket) durumRef.current?.({ tur, enIyi: Math.round(enIyiUzun), ilk: Math.round(ilkUzun) });
    };
    kur();
    onIsit();
    if (!azHareket) raf = requestAnimationFrame(dongu);

    // Tıklanan yere en yakın düğüm yeni yiyecek olur (yuva olamaz)
    const tikla = (e) => {
      const r = tuval.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let en = -1, ed = Infinity;
      dugumler.forEach((d, i) => { const m = Math.hypot(d.x - x, d.y - y); if (i !== yuva && m < ed) { ed = m; en = i; } });
      if (en < 0 || en === yem) return;
      yem = en;
      sifirla();
      karincalar.forEach((k, i) => { k.bekle = i * 4; });
      durumRef.current?.({ tur, enIyi: 0, ilk: 0 });
      if (azHareket) onIsit();
    };
    kap.addEventListener("click", tikla);
    // Gözlemcinin ilk (boyut değişmeden gelen) çağrısı ağı sıfırlamasın; yalnız gerçek boyut değişiminde yeniden kur
    const gozlemci = new ResizeObserver(() => {
      const r = kap.getBoundingClientRect();
      if (Math.abs(r.width - W) < 1 && Math.abs(r.height - H) < 1) return;
      kur(); onIsit();
    });
    gozlemci.observe(kap);
    const gorus = new IntersectionObserver(([en]) => { gorunur = en.isIntersecting; if (gorunur && !raf && !azHareket) raf = requestAnimationFrame(dongu); }, { threshold: 0 });
    gorus.observe(tuval);
    if (import.meta.env.DEV) window.__acoAdim = (n = 60) => { for (let i = 0; i < n; i++) ilerle(); ciz(); return { tur, enIyi: Math.round(enIyiUzun), ilk: Math.round(ilkUzun), karar: !!enIyi && tur - sonIyilesme >= YAKINSAMA, yoldaki: enIyi ? karincalar.filter((k) => k.yol.every((m, i) => enIyi[i] === m)).length : 0, toplam: karincalar.length }; };
    return () => { cancelAnimationFrame(raf); gozlemci.disconnect(); gorus.disconnect(); kap.removeEventListener("click", tikla); };
  }, []);

  return <canvas ref={tuvalRef} className={className} aria-hidden="true" />;
};

export default AcoSahnesi;
