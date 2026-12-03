// Lab deneylerinin ortak altyapısı: tuval boyutlama (devicePixelRatio en çok 2), yalnız ekranda görünürken çalışan
// requestAnimationFrame döngüsü (IntersectionObserver + sekme gizlenince durur), tema değişince renkleri yeniden okuma
// ve hareket azaltma tercihi. Her deney sahneKur() ile kurulur, unmount'ta s.yok() ile her şey temizlenir.

export const azHareketMi = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// a.css değişkenleri tuvalin bulunduğu yerden okunur: açık ve koyu temada doğru renk gelir
export const renkOku = (el) => {
  const s = getComputedStyle(el);
  const v = (ad, yedek) => s.getPropertyValue(ad).trim() || yedek;
  return {
    zemin: v("--a-zemin", "#ffffff"), gri: v("--a-gri", "#f5f5f7"), gri2: v("--a-gri-2", "#e8e8ed"),
    yazi: v("--a-yazi", "#1d1d1f"), ikincil: v("--a-ikincil", "#6e6e73"), ucuncu: v("--a-ucuncu", "#86868b"),
    cizgi: v("--a-cizgi", "#d2d2d7"), mavi: v("--a-mavi", "#0071e3"),
    font: v("--a-font", "system-ui, sans-serif"), mono: v("--a-mono", "monospace"),
    koyu: document.documentElement.getAttribute("data-tema") === "koyu",
  };
};

// "#0071e3" → [0, 113, 227]
export const rgb = (renk) => {
  let h = String(renk).trim();
  if (h.startsWith("rgb")) return h.replace(/[^\d.,]/g, "").split(",").slice(0, 3).map(Number);
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((x) => x + x).join("");
  const n = parseInt(h.slice(0, 6), 16) || 0;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgba = (renk, a) => { const [r, g, b] = rgb(renk); return `rgba(${r},${g},${b},${a})`; };
// İki renk arasında doğrusal karışım (0 → a, 1 → b)
export const karis = (a, b, t) => { const x = rgb(a), y = rgb(b); return x.map((v, i) => Math.round(v + (y[i] - v) * t)); };

// İmlecin tuval içindeki CSS piksel konumu
export const konum = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

export const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * Tuvali kurar ve görünürlüğe bağlı bir çizim döngüsü başlatır.
 *  boyut(s)  : tuval boyutu değişince (s.W, s.H CSS pikseli)
 *  adim(dt)  : her karede durum güncellemesi; false dönerse döngü uyur (s.uyandir() ile yeniden başlar)
 *  ciz(s)    : çizim
 *  tema(s)   : tema değişince (s.renk yenilendikten sonra)
 *  gorunurluk(v): tuval ekrana girince/çıkınca
 *  otomatik  : hareket azaltma kapalıysa döngü kendiliğinden başlasın mı
 *  enFazlaDpr: ağır deneyler için daha düşük bir üst sınır
 */
export function sahneKur(tuval, { boyut, adim, ciz, tema, gorunurluk, otomatik = true, enFazlaDpr = 2, baglam = "2d" } = {}) {
  const c = baglam ? tuval.getContext(baglam) : null;
  const kap = tuval.parentElement;
  const s = { c, tuval, W: 0, H: 0, dpr: 1, renk: renkOku(tuval), az: azHareketMi(), t: 0 };
  let raf = 0, gorunur = false, uyanik = false, son = 0, bitti = false;

  const kare = (zaman) => {
    raf = 0;
    if (bitti || !gorunur || document.hidden || !uyanik) { son = 0; return; }
    const dt = son ? Math.min(0.05, (zaman - son) / 1000) : 1 / 60;
    son = zaman; s.t += dt;
    const devam = adim ? adim(dt, s) : true;
    if (ciz) ciz(s);
    if (devam === false) { uyanik = false; son = 0; return; }
    raf = requestAnimationFrame(kare);
  };
  const tetikle = () => { if (!bitti && !raf && uyanik && gorunur && !document.hidden) raf = requestAnimationFrame(kare); };
  s.uyandir = () => { uyanik = true; tetikle(); };
  s.uyut = () => { uyanik = false; };
  s.uyanikMi = () => uyanik;
  s.cizdir = () => { if (ciz && s.W) ciz(s); };

  const olc = () => {
    const r = kap.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, enFazlaDpr);
    const W = Math.max(1, Math.round(r.width)), H = Math.max(1, Math.round(r.height));
    if (W === s.W && H === s.H && dpr === s.dpr) return;
    s.W = W; s.H = H; s.dpr = dpr;
    tuval.width = Math.round(W * dpr); tuval.height = Math.round(H * dpr);
    if (c && baglam === "2d") c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (boyut) boyut(s);
    if (ciz) ciz(s);
  };
  const ro = new ResizeObserver(olc);
  ro.observe(kap);
  const io = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; if (gorunurluk) gorunurluk(gorunur); if (gorunur) tetikle(); }, { rootMargin: "80px" });
  io.observe(tuval);
  const sekme = () => { if (!document.hidden) tetikle(); };
  document.addEventListener("visibilitychange", sekme);
  const mo = new MutationObserver(() => { s.renk = renkOku(tuval); if (tema) tema(s); if (ciz && s.W) ciz(s); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });

  olc();
  if (otomatik && !s.az) s.uyandir();
  s.yok = () => {
    bitti = true; cancelAnimationFrame(raf); raf = 0;
    ro.disconnect(); io.disconnect(); mo.disconnect();
    document.removeEventListener("visibilitychange", sekme);
  };
  return s;
}

// Görünürlük gözlemcisi: CSS/WAAPI tabanlı deneyler için (tuvalsiz)
export function gorunurlukIzle(el, cb) {
  let gorunur = false;
  const bildir = () => cb(gorunur && !document.hidden);
  const io = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; bildir(); }, { rootMargin: "40px" });
  io.observe(el);
  document.addEventListener("visibilitychange", bildir);
  return () => { io.disconnect(); document.removeEventListener("visibilitychange", bildir); };
}
