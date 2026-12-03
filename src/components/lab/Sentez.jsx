import React, { useEffect, useRef, useState } from "react";
import { sahneKur, gorunurlukIzle, rgba } from "./ortak";
import { Kaydirici, Secim } from "./Kontroller";

// 14 · Sentezleyici: Web Audio ile çok sesli (polifonik) bir synth. Her nota: osilatör → alçak geçiren filtre →
// zarf (atak/bırakma) → ana ses → analizör. AudioContext yalnız ilk dokunuşta kurulur; o ana kadar hiç ses yoktur.
// Osiloskop, analizörün dalga biçimini sıfır geçişine kilitleyerek (tetikleme) sabit çizer ve yalnız ses çalarken döner.
// Klavye kısayolları (A W S E D F T G Y H U J K O L P) yalnız bu deney ekrandayken ve bir yazı alanında değilken çalışır.

const BEYAZ = [0, 2, 4, 5, 7, 9, 11];
const ISIM = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const TUSLAR = "awsedftgyhujkolp;";
const frekans = (n) => 440 * Math.pow(2, (n - 69) / 12);

const Sentez = ({ m }) => {
  const kokRef = useRef(null), tuvalRef = useRef(null), klavyeRef = useRef(null);
  const ses = useRef({ ctx: null, ana: null, analiz: null, sesler: new Map(), sonBirakma: 0 });
  const sahne = useRef(null);
  const [ayar, setAyar] = useState({ dalga: "sawtooth", atak: 0.01, birak: 0.4, filtre: 2400, oktav: 4 });
  const ayarRef = useRef(ayar);
  const [basili, setBasili] = useState(() => new Set());
  const [beyazSayi, setBeyazSayi] = useState(15);
  const degistir = (k, v) => { const y = { ...ayarRef.current, [k]: v }; ayarRef.current = y; setAyar(y); };

  const kur = () => {
    const S = ses.current;
    if (S.ctx) { if (S.ctx.state === "suspended") S.ctx.resume(); return S; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    S.ctx = new AC();
    S.ana = S.ctx.createGain(); S.ana.gain.value = 0.32;
    const sikistir = S.ctx.createDynamicsCompressor();
    S.analiz = S.ctx.createAnalyser(); S.analiz.fftSize = 2048;
    S.ana.connect(sikistir); sikistir.connect(S.analiz); S.analiz.connect(S.ctx.destination);
    S.veri = new Float32Array(S.analiz.fftSize);
    return S;
  };
  const cal = (anahtar, nota) => {
    const S = kur(); if (!S) return;
    if (S.sesler.has(anahtar)) sustur(anahtar);
    const A = ayarRef.current, t = S.ctx.currentTime;
    const osc = S.ctx.createOscillator(), filtre = S.ctx.createBiquadFilter(), zarf = S.ctx.createGain();
    osc.type = A.dalga; osc.frequency.value = frekans(nota);
    filtre.type = "lowpass"; filtre.frequency.value = A.filtre; filtre.Q.value = 3;
    zarf.gain.setValueAtTime(0, t); zarf.gain.linearRampToValueAtTime(0.5, t + A.atak);
    osc.connect(filtre); filtre.connect(zarf); zarf.connect(S.ana);
    osc.start(t);
    S.sesler.set(anahtar, { osc, zarf, nota });
    setBasili((b) => new Set(b).add(nota));
    sahne.current?.uyandir();
  };
  const sustur = (anahtar) => {
    const S = ses.current, v = S.sesler.get(anahtar);
    if (!v) return;
    S.sesler.delete(anahtar);
    const t = S.ctx.currentTime, b = ayarRef.current.birak;
    v.zarf.gain.cancelScheduledValues(t); v.zarf.gain.setValueAtTime(v.zarf.gain.value, t); v.zarf.gain.linearRampToValueAtTime(0, t + b);
    v.osc.stop(t + b + 0.05);
    S.sonBirakma = performance.now() + b * 1000 + 250;
    const kalan = [...S.sesler.values()].some((x) => x.nota === v.nota);
    if (!kalan) setBasili((s) => { const y = new Set(s); y.delete(v.nota); return y; });
  };

  // Effect'ler her zaman en güncel cal/sustur'u kullansın
  const islem = useRef(null);
  useEffect(() => { islem.current = { cal, sustur }; });

  // osiloskop
  useEffect(() => {
    const S = ses.current;
    const sh = sahneKur(tuvalRef.current, {
      otomatik: false,
      adim: () => S.sesler.size > 0 || performance.now() < S.sonBirakma,
      ciz: (s) => {
        const { c, W, H, renk } = s;
        c.clearRect(0, 0, W, H);
        c.strokeStyle = rgba(renk.yazi, 0.08); c.lineWidth = 1; c.beginPath();
        for (let i = 1; i < 8; i++) { const x = Math.round((W * i) / 8) + 0.5; c.moveTo(x, 0); c.lineTo(x, H); }
        for (let i = 1; i < 4; i++) { const y = Math.round((H * i) / 4) + 0.5; c.moveTo(0, y); c.lineTo(W, y); }
        c.stroke();
        c.strokeStyle = renk.mavi; c.lineWidth = 2; c.lineJoin = "round"; c.beginPath();
        if (S.analiz && (S.sesler.size || performance.now() < S.sonBirakma)) {
          S.analiz.getFloatTimeDomainData(S.veri);
          const d = S.veri, N = d.length;
          let bas = 0;
          for (let i = 1; i < N / 2; i++) if (d[i - 1] < 0 && d[i] >= 0) { bas = i; break; }
          const uz = Math.min(N - bas, 1024);
          for (let i = 0; i < uz; i++) { const x = (i / (uz - 1)) * W, y = H / 2 - d[bas + i] * H * 0.42; i ? c.lineTo(x, y) : c.moveTo(x, y); }
        } else { c.moveTo(0, H / 2); c.lineTo(W, H / 2); }
        c.stroke();
      },
    });
    sahne.current = sh;
    const ro = new ResizeObserver(([e]) => { const w = e.contentRect.width; setBeyazSayi(w < 520 ? 8 : 15); });
    ro.observe(klavyeRef.current);
    return () => { sh.yok(); ro.disconnect(); for (const k of [...S.sesler.keys()]) islem.current?.sustur(k); if (S.ctx) S.ctx.close(); S.ctx = null; };
  }, []);

  // bilgisayar klavyesi: yalnız deney ekrandayken
  useEffect(() => {
    let aktif = false;
    const birak = gorunurlukIzle(kokRef.current, (v) => { aktif = v; });
    const yaziAlani = (el) => el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
    const asagi = (e) => {
      if (!aktif || e.repeat || e.ctrlKey || e.metaKey || e.altKey || yaziAlani(e.target)) return;
      const i = TUSLAR.indexOf(e.key.toLowerCase());
      if (i < 0) return;
      e.preventDefault();
      islem.current?.cal(`k${e.code}`, ayarRef.current.oktav * 12 + 12 + i);
    };
    const yukari = (e) => islem.current?.sustur(`k${e.code}`);
    window.addEventListener("keydown", asagi);
    window.addEventListener("keyup", yukari);
    const bulanik = () => { for (const k of [...ses.current.sesler.keys()]) islem.current?.sustur(k); };
    window.addEventListener("blur", bulanik);
    return () => { birak(); window.removeEventListener("keydown", asagi); window.removeEventListener("keyup", yukari); window.removeEventListener("blur", bulanik); };
  }, []);

  const notaAl = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-nota]"); return el && klavyeRef.current.contains(el) ? Number(el.dataset.nota) : null; };
  const isaretci = useRef(new Map());
  const bas = (e) => {
    e.preventDefault();
    klavyeRef.current.setPointerCapture(e.pointerId);
    const n = notaAl(e); if (n == null) return;
    isaretci.current.set(e.pointerId, n); cal(`p${e.pointerId}`, n);
  };
  const hareket = (e) => {
    if (!isaretci.current.has(e.pointerId)) return;
    const n = notaAl(e);
    if (n == null || n === isaretci.current.get(e.pointerId)) return;
    isaretci.current.set(e.pointerId, n); cal(`p${e.pointerId}`, n);
  };
  const kalk = (e) => { isaretci.current.delete(e.pointerId); sustur(`p${e.pointerId}`); };

  const taban = ayar.oktav * 12 + 12;
  const beyazlar = [], siyahlar = [];
  for (let i = 0; i < beyazSayi; i++) {
    const n = taban + Math.floor(i / 7) * 12 + BEYAZ[i % 7];
    beyazlar.push(n);
    if (i < beyazSayi - 1 && [0, 1, 3, 4, 5].includes(i % 7)) siyahlar.push([n + 1, i + 1]);
  }
  const kisayol = (n) => { const i = n - taban; return i >= 0 && i < TUSLAR.length ? TUSLAR[i].toUpperCase() : ""; };

  return (
    <>
      <div ref={kokRef} className="lbd-synth">
        <div className="lbd-sahne lbd-osilo"><canvas ref={tuvalRef} className="lbd-tuval" aria-hidden="true" /></div>
        <div className="lbd-synth-ayar">
          <Secim etiket={m.dalga} deger={ayar.dalga} onChange={(v) => degistir("dalga", v)} secenekler={Object.entries(m.sekiller)} />
          <div className="lbd-kaylar">
            <Kaydirici ad={m.saldiri} min={0.005} max={0.6} adim={0.005} deger={ayar.atak} onChange={(v) => degistir("atak", v)} goster={(v) => `${Math.round(v * 1000)} ms`} />
            <Kaydirici ad={m.birakma} min={0.05} max={2} adim={0.05} deger={ayar.birak} onChange={(v) => degistir("birak", v)} goster={(v) => `${v.toFixed(2)} s`} />
            <Kaydirici ad={m.filtre} min={200} max={8000} adim={50} deger={ayar.filtre} onChange={(v) => degistir("filtre", v)} goster={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v)} />
          </div>
        </div>
      </div>
      <div ref={klavyeRef} className="lbd-klavye" style={{ "--g": `${100 / beyazSayi}%` }}
        onPointerDown={bas} onPointerMove={hareket} onPointerUp={kalk} onPointerCancel={kalk} onContextMenu={(e) => e.preventDefault()}>
        {beyazlar.map((n) => (
          <div key={n} data-nota={n} className={`lbd-tus${basili.has(n) ? " basili" : ""}`}>
            {n % 12 === 0 && <span>{`C${Math.floor(n / 12) - 1}`}</span>}
            {beyazSayi > 8 && <kbd>{kisayol(n)}</kbd>}
          </div>
        ))}
        {siyahlar.map(([n, i]) => (
          <div key={n} data-nota={n} className={`lbd-tus siyah${basili.has(n) ? " basili" : ""}`} style={{ left: `${(i * 100) / beyazSayi}%` }} aria-label={ISIM[n % 12]}>
            {beyazSayi > 8 && <kbd>{kisayol(n)}</kbd>}
          </div>
        ))}
      </div>
      <div className="lbd-arac">
        <p className="lbd-sessiz">{m.ses}</p>
        <div className="lbd-oktav">
          {m.oktav}
          <button type="button" className="lbd-dugme" aria-label="−" onClick={() => degistir("oktav", Math.max(2, ayar.oktav - 1))}>−</button>
          <b>{ayar.oktav}</b>
          <button type="button" className="lbd-dugme" aria-label="+" onClick={() => degistir("oktav", Math.min(6, ayar.oktav + 1))}>+</button>
        </div>
      </div>
    </>
  );
};

export default Sentez;
