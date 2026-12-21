// Oda: yayın. Bozuk bir yayında dizeler bozulup gider, geride kızıl harfler kalır. Dizeler ve işaretler şifreli pakette.
(() => {
  "use strict";
  window.ODA = window.ODA || {};
  window.ODA.yayin = function (V) {
  const el = (t, o) => { const e = document.createElement(t); if (o) for (const k in o) { if (k === "metin") e.textContent = o[k]; else e.setAttribute(k, o[k]); } return e; };

  const DIZELER = V.dizeler;

  const video = el("video", { id: "nehir", src: KASA.dosya(V.video), poster: KASA.dosya(V.poster), muted: "", playsinline: "", loop: "", preload: "auto", "aria-hidden": "true" });
  video.muted = true;
  const tuval = el("canvas", { id: "yayin", "aria-hidden": "true" });
  const kap = el("main", { class: "konusma", id: "konusma", "aria-live": "polite" });
  document.body.append(video, tuval, kap, el("div", { class: "tarama", "aria-hidden": "true" }));
  const ctx = tuval.getContext("2d", { alpha: false });
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = ms => new Promise(r => setTimeout(r, ms));

  // --- dizeleri kur ---
  const satirlar = DIZELER.map(([metin, ...isaretler], i) => {
    const p = document.createElement("p");
    p.className = "s" + (i === 0 ? " bas" : "");
    p.setAttribute("data-t", metin);
    const kizil = new Set();
    for (const is of isaretler) {
      if (!is) continue;
      const [kelime, sira] = is;
      const re = new RegExp("(^|[\\s’'])" + kelime + "(?=[\\s,.:;!]|$)");
      const m = re.exec(metin);
      if (m) kizil.add(m.index + m[1].length + sira);
    }
    [...metin].forEach((ch, j) => {
      const s = document.createElement("span");
      s.textContent = ch;
      if (kizil.has(j)) s.className = "kizil";
      p.appendChild(s);
    });
    kap.appendChild(p);
    return p;
  });

  // --- yayın bozukluğu seviyesi (metin bozulurken yükselir) ---
  let bozuk = 0, hedefBozuk = .08;
  const sinyal = v => { hedefBozuk = v; };

  async function dize(p, kalma) {
    p.classList.add("var", "boz"); sinyal(1); cizirti(.6);
    await bekle(azHareket ? 200 : 520 + Math.random() * 250);
    p.classList.remove("boz"); sinyal(.08);
    await bekle(kalma);
    p.classList.add("boz"); sinyal(.85); cizirti(.45);
    await bekle(azHareket ? 200 : 600);
    p.classList.remove("boz", "var"); p.classList.add("gitti"); sinyal(.08);
  }

  async function dongu() {
    await bekle(3500);
    for (;;) {
      await dize(satirlar[0], 2300);
      await bekle(1100);
      for (const p of satirlar.slice(1)) { await dize(p, 2700); await bekle(900); }
      await bekle(15000);
      kap.classList.add("son"); await bekle(5500);
      satirlar.forEach(p => p.classList.remove("gitti", "var", "boz")); kap.classList.remove("son");
      await bekle(4000);
    }
  }

  // --- yayın: videoyu tuvale bozarak çiz ---
  let W = 0, H = 0;
  function boyutla() {
    const o = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.min(Math.round(innerWidth * o), 1920); H = Math.round(W * innerHeight / innerWidth);
    tuval.width = W; tuval.height = H;
  }
  const gren = Array.from({ length: 4 }, () => {
    const c = document.createElement("canvas"); c.width = c.height = 200;
    const g = c.getContext("2d"), d = g.createImageData(200, 200);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  });
  let kayma = 0;
  function ciz() {
    bozuk += (hedefBozuk - bozuk) * .25;
    const kaynak = video.readyState >= 2 ? video : poster;
    const kw = kaynak.videoWidth || kaynak.naturalWidth || 1280, kh = kaynak.videoHeight || kaynak.naturalHeight || 720;
    const s = Math.max(W / kw, H / kh) * 1.04, rw = kw * s, rh = kh * s, rx = (W - rw) / 2, ry = (H - rh) / 2;

    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.filter = "saturate(.55) contrast(1.08) brightness(.92)";
    // dikey kayma (yayın senkron kaybı) yalnız güçlü bozulmada
    if (!azHareket && bozuk > .6 && Math.random() < .3) kayma = (Math.random() - .5) * H * .12; else kayma *= .6;
    ctx.drawImage(kaynak, rx, ry + kayma, rw, rh);
    if (Math.abs(kayma) > 2) ctx.drawImage(kaynak, rx, ry + kayma - Math.sign(kayma) * rh, rw, rh);
    ctx.filter = "none";

    if (!azHareket) {
      // yatay yırtılmalar
      const bant = 1 + Math.floor(bozuk * 7 + (Math.random() < .04 ? 2 : 0));
      for (let i = 0; i < bant; i++) {
        if (Math.random() > .35 + bozuk * .6) continue;
        const y = Math.random() * H, h = 2 + Math.random() * (8 + bozuk * 50), dx = (Math.random() - .5) * (6 + bozuk * 90);
        ctx.drawImage(tuval, 0, y, W, h, dx, y, W, h);
      }
      // renk ayrışması
      if (bozuk > .3) {
        ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = bozuk * .22;
        ctx.drawImage(tuval, (Math.random() * 10 + 4) * bozuk, 0);
      }
    }
    // gren ve hafif titreme
    ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = .18 + bozuk * .25;
    const gp = ctx.createPattern(gren[(Math.random() * 4) | 0], "repeat");
    ctx.save(); ctx.translate(Math.random() * 200, Math.random() * 200); ctx.fillStyle = gp; ctx.fillRect(-200, -200, W + 400, H + 400); ctx.restore();
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(0,0,0,${.05 + Math.random() * .04 + bozuk * .1})`; ctx.fillRect(0, 0, W, H);
    requestAnimationFrame(ciz);
  }

  // --- ses: ilk dokunuşta nehir uğultusu + yayın cızırtısı ---
  let ses = null, cizGain = null;
  function sesiAc() {
    if (ses) return;
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)(); ses = a;
      const n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), v = b.getChannelData(0);
      let son = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; son = (son + .02 * w) / 1.02; v[i] = son * 3.5; }
      const nehir = a.createBufferSource(); nehir.buffer = b; nehir.loop = true;
      const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      const ng = a.createGain(); ng.gain.value = 0; nehir.connect(lp).connect(ng).connect(a.destination); nehir.start();
      ng.gain.linearRampToValueAtTime(.35, a.currentTime + 5);
      const b2 = a.createBuffer(1, a.sampleRate, a.sampleRate), v2 = b2.getChannelData(0);
      for (let i = 0; i < v2.length; i++) v2[i] = Math.random() * 2 - 1;
      const hisir = a.createBufferSource(); hisir.buffer = b2; hisir.loop = true;
      const hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 1800;
      cizGain = a.createGain(); cizGain.gain.value = .012; hisir.connect(hp).connect(cizGain).connect(a.destination); hisir.start();
    } catch (_) { /* sessiz devam */ }
  }
  function cizirti(guc) {
    if (!ses || !cizGain) return;
    const t = ses.currentTime; cizGain.gain.cancelScheduledValues(t);
    cizGain.gain.setValueAtTime(.012 + guc * .14, t); cizGain.gain.exponentialRampToValueAtTime(.012, t + .5);
  }
  addEventListener("pointerdown", sesiAc, { once: true });
  addEventListener("keydown", sesiAc, { once: true });

  // --- başlat ---
  const poster = new Image(); poster.src = KASA.dosya(V.poster);
  boyutla(); addEventListener("resize", boyutla);
  const basla = () => { requestAnimationFrame(ciz); requestAnimationFrame(() => tuval.classList.add("acik")); };
  poster.onload = basla;
  video.play().catch(() => {});
  dongu();
  };
})();
