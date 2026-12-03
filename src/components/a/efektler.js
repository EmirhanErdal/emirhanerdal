// Terminal komutlarının sayfaya dokunan etkileri: karıncalar, yerçekimi, kod yağmuru, konfeti, koyu tema, ses.
// Hepsi kendi kendini temizler; hareket azaltılmışsa görsel etkiler çalışmaz (terminal bunu söyler).
import { karincaCiz } from "@/components/lab/karincaMotoru";
import kaynak from "./Terminal.jsx?raw";

export const hareketAzalt = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const lerpAci = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

const tamEkranTuval = (z = 90) => {
  const t = document.createElement("canvas");
  Object.assign(t.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", zIndex: String(z), pointerEvents: "none" });
  document.body.appendChild(t);
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const boyut = () => { t.width = Math.round(innerWidth * dpr); t.height = Math.round(innerHeight * dpr); };
  boyut();
  const c = t.getContext("2d");
  return { t, c, dpr, boyut };
};

// ------------------------------------------------------------------ karıncalar: kenarlardan girer, imlece koşar, sonra çıkar
let karincaAcik = false;
export const karincalar = (adet = 14, sure = 22000) => {
  if (karincaAcik) return false;
  karincaAcik = true;
  const { t, c, dpr, boyut } = tamEkranTuval(90);
  const W = () => innerWidth, H = () => innerHeight;
  const kenar = () => {
    const s = Math.floor(rnd(0, 4));
    return s === 0 ? { x: -30, y: rnd(0, H()) } : s === 1 ? { x: W() + 30, y: rnd(0, H()) } : s === 2 ? { x: rnd(0, W()), y: -30 } : { x: rnd(0, W()), y: H() + 30 };
  };
  const liste = Array.from({ length: adet }, (_, i) => ({ ...kenar(), aci: 0, olcek: rnd(1.4, 1.9), hiz: rnd(1.6, 2.4), yuva: (i / adet) * Math.PI * 2, gezi: null, cikis: kenar() }));
  const imlec = { x: W() / 2, y: H() / 2, var: false };
  const hareket = (e) => { imlec.x = e.clientX; imlec.y = e.clientY; imlec.var = true; };
  window.addEventListener("pointermove", hareket, { passive: true });
  window.addEventListener("resize", boyut);
  const bas = performance.now();
  let kare = 0, raf = 0;
  const dongu = () => {
    kare++;
    const gecen = performance.now() - bas, cik = gecen > sure;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W(), H());
    let iceride = 0;
    const koyuTema = document.documentElement.dataset.tema === "koyu";
    const labR = document.querySelector(".a-lab")?.getBoundingClientRect();
    for (const k of liste) {
      let hx, hy;
      if (cik) { hx = k.cikis.x; hy = k.cikis.y; }
      else if (imlec.var) { const a = k.yuva + kare * 0.004, r = 34 + 12 * k.olcek; hx = imlec.x + Math.cos(a) * r; hy = imlec.y + Math.sin(a) * r; }
      else {
        if (!k.gezi || Math.hypot(k.gezi.x - k.x, k.gezi.y - k.y) < 12) k.gezi = { x: rnd(40, W() - 40), y: rnd(40, H() - 40) };
        hx = k.gezi.x; hy = k.gezi.y;
      }
      const dx = hx - k.x, dy = hy - k.y, d = Math.hypot(dx, dy);
      if (d > 1.5) {
        k.aci = lerpAci(k.aci, Math.atan2(dy, dx) + (d > 60 ? Math.sin(kare * 0.09 + k.yuva * 3) * 0.25 : 0), 0.12);
        const adim = Math.min(d, cik ? k.hiz * 1.6 : d > 50 ? k.hiz : Math.max(0.25, d * 0.05));
        k.x += Math.cos(k.aci) * adim; k.y += Math.sin(k.aci) * adim;
      } else if (imlec.var) k.aci = lerpAci(k.aci, Math.atan2(imlec.y - k.y, imlec.x - k.x), 0.2);
      if (k.x > -40 && k.x < W() + 40 && k.y > -40 && k.y < H() + 40) iceride++;
      const koyuMu = koyuTema || (labR && k.x > labR.left && k.x < labR.right && k.y > labR.top && k.y < labR.bottom);
      karincaCiz(c, k, { renk: koyuMu ? "gece" : "siyah", bekle: d <= 1.5 });
    }
    if (cik && iceride === 0) { temizle(); return; }
    raf = requestAnimationFrame(dongu);
  };
  const temizle = () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", hareket); window.removeEventListener("resize", boyut); t.remove(); karincaAcik = false; };
  raf = requestAnimationFrame(dongu);
  return true;
};

// ------------------------------------------------------------------ yerçekimi: görünen parçalar düşer, sonra yerine döner
let dusuyor = false;
export const yercekimi = async (secici, sure = 6500) => {
  if (dusuyor) return false;
  dusuyor = true;
  const { Engine, Bodies, Composite, Body } = (await import("matter-js")).default;
  const els = [...document.querySelectorAll(secici)].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.width < innerWidth * 1.2;
  });
  const motor = Engine.create({ gravity: { y: 1.5 } });
  const W = innerWidth, H = innerHeight, k = 200;
  Composite.add(motor.world, [
    Bodies.rectangle(W / 2, H + k / 2, W * 3, k, { isStatic: true }),
    Bodies.rectangle(-k / 2, H / 2, k, H * 4, { isStatic: true }),
    Bodies.rectangle(W + k / 2, H / 2, k, H * 4, { isStatic: true }),
  ]);
  const parcalar = els.map((el) => {
    const r = el.getBoundingClientRect();
    const b = Bodies.rectangle(r.left + r.width / 2, r.top + r.height / 2, Math.max(8, r.width), Math.max(8, r.height), { restitution: 0.32, friction: 0.5, frictionAir: 0.012, chamfer: { radius: Math.min(12, r.height / 3) } });
    Body.setAngularVelocity(b, rnd(-0.06, 0.06));
    Body.setVelocity(b, { x: rnd(-4, 4), y: rnd(-9, -3) });
    Composite.add(motor.world, b);
    const onceki = { transform: el.style.transform, transition: el.style.transition, willChange: el.style.willChange, display: el.style.display };
    if (getComputedStyle(el).display === "inline") el.style.display = "inline-block";  // satır içi öğe dönüşüm almaz
    el.style.transition = "none"; el.style.willChange = "transform";
    return { el, b, x0: b.position.x, y0: b.position.y, onceki };
  });
  const kok = document.documentElement;
  const tasma = kok.style.overflow;
  kok.style.overflow = "hidden";
  let raf = 0, son = performance.now();
  const bas = son;
  await new Promise((coz) => {
    const dongu = (t) => {
      // matter-js 16.7 ms'den uzun adımda uyarı verir ve kararsızlaşır: uzun kareyi eşit alt adımlara böl
      const dt = Math.min(32, Math.max(0, t - son)), n = Math.max(1, Math.ceil(dt / 16.6));
      for (let i = 0; i < n; i++) Engine.update(motor, dt / n);
      son = t;
      for (const p of parcalar) p.el.style.transform = `translate(${p.b.position.x - p.x0}px, ${p.b.position.y - p.y0}px) rotate(${p.b.angle}rad)`;
      if (t - bas < sure) raf = requestAnimationFrame(dongu); else coz();
    };
    raf = requestAnimationFrame(dongu);
  });
  cancelAnimationFrame(raf);
  for (const p of parcalar) { p.el.style.transition = "transform 1.1s cubic-bezier(0.28, 0.11, 0.32, 1)"; p.el.style.transform = p.onceki.transform || ""; }
  await new Promise((r) => setTimeout(r, 1150));
  for (const p of parcalar) { p.el.style.transition = p.onceki.transition; p.el.style.willChange = p.onceki.willChange; p.el.style.display = p.onceki.display; }
  kok.style.overflow = tasma;
  dusuyor = false;
  return parcalar.length;
};

// ------------------------------------------------------------------ kod yağmuru: bu terminalin kendi kaynak kodu
let yagiyor = false;
export const kodYagmuru = (sure = 6500) => {
  if (yagiyor) return false;
  yagiyor = true;
  const { t, c, dpr, boyut } = tamEkranTuval(95);
  t.style.pointerEvents = "auto"; t.style.cursor = "pointer"; t.style.background = "#000"; t.style.opacity = "0"; t.style.transition = "opacity 0.5s";
  requestAnimationFrame(() => { t.style.opacity = "1"; });
  const KOD = kaynak.replace(/\s+/g, "");
  const boy = 16;
  let sutun = [], raf = 0, bitti = false;
  const kur = () => { boyut(); sutun = Array.from({ length: Math.ceil(innerWidth / boy) }, () => rnd(-40, 0)); };
  kur();
  const renkler = ["#0894ff", "#c959dd", "#ff2e54", "#ff9004"];
  const bas = performance.now();
  let i = 0;
  const dongu = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = "rgba(0, 0, 0, 0.09)"; c.fillRect(0, 0, innerWidth, innerHeight);
    c.font = `600 ${boy - 2}px ui-monospace, "SF Mono", Menlo, Consolas, monospace`;
    sutun.forEach((y, x) => {
      const renk = renkler[Math.min(3, Math.floor((x / sutun.length) * 4))];
      c.fillStyle = Math.random() < 0.04 ? "#fff" : renk;
      c.fillText(KOD[(i++ * 7) % KOD.length], x * boy, y * boy);
      sutun[x] = y * boy > innerHeight && Math.random() > 0.975 ? 0 : y + 1;
    });
    const gecen = performance.now() - bas;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!bitti && gecen > sure) bitir();
    raf = requestAnimationFrame(dongu);
  };
  const bitir = () => {
    if (bitti) return;
    bitti = true;
    t.style.opacity = "0";
    setTimeout(() => { cancelAnimationFrame(raf); t.remove(); window.removeEventListener("keydown", tus); window.removeEventListener("resize", kur); yagiyor = false; }, 550);
  };
  const tus = (e) => { if (e.key === "Escape") bitir(); };
  t.addEventListener("click", bitir);
  window.addEventListener("keydown", tus);
  window.addEventListener("resize", kur);
  raf = requestAnimationFrame(dongu);
  return true;
};

// ------------------------------------------------------------------ konfeti: daireler ve şeritler (yıldız ya da kare yok)
export const konfeti = (x = innerWidth / 2, y = innerHeight / 2) => {
  const { t, c, dpr } = tamEkranTuval(96);
  const renk = ["#0894ff", "#c959dd", "#ff2e54", "#ff9004", "#30d158"];
  const p = Array.from({ length: 140 }, () => {
    const a = rnd(-Math.PI, 0), v = rnd(6, 17);
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: rnd(3, 6), renk: renk[Math.floor(rnd(0, renk.length))], serit: Math.random() < 0.45, aci: rnd(0, 6.28), donus: rnd(-0.3, 0.3) };
  });
  const bas = performance.now();
  let raf = 0;
  const dongu = (tz) => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, innerWidth, innerHeight);
    for (const q of p) {
      q.vy += 0.32; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.aci += q.donus;
      c.fillStyle = q.renk; c.strokeStyle = q.renk;
      if (q.serit) { c.lineWidth = 2.4; c.lineCap = "round"; c.beginPath(); c.moveTo(q.x - Math.cos(q.aci) * 7, q.y - Math.sin(q.aci) * 7); c.lineTo(q.x + Math.cos(q.aci) * 7, q.y + Math.sin(q.aci) * 7); c.stroke(); }
      else { c.beginPath(); c.arc(q.x, q.y, q.r, 0, 6.28); c.fill(); }
    }
    if (tz - bas < 4200) raf = requestAnimationFrame(dongu); else { cancelAnimationFrame(raf); t.remove(); }
  };
  raf = requestAnimationFrame(dongu);
};

// ------------------------------------------------------------------ tema
export const temaYap = (koyu) => {
  const k = document.documentElement;
  if (koyu) k.dataset.tema = "koyu"; else delete k.dataset.tema;
};
