// Oda: orman. Ağaçlardaki gözler hep birlikte, Mors alfabesiyle bir kelime kırpar. Kelime ve dizeler şifreli pakette.
(() => {
  "use strict";
  window.ODA = window.ODA || {};
  window.ODA.orman = function (V) {
  const el = (t, o) => { const e = document.createElement(t); if (o) for (const k in o) { if (k === "metin") e.textContent = o[k]; else e.setAttribute(k, o[k]); } return e; };

  const MESAJ = V.mesaj;
  const BIRIM = 260;               // Mors birimi, ms
  const KAPAN = 75, ACIL = 150;    // göz kapanma / açılma süresi, ms
  const ILK_BEKLE = 6500, TEKRAR_BEKLE = 5200;

  const MORS = { a:".-", b:"-...", c:"-.-.", d:"-..", e:".", f:"..-.", g:"--.", h:"....", i:"..", j:".---",
    k:"-.-", l:".-..", m:"--", n:"-.", o:"---", p:".--.", q:"--.-", r:".-.", s:"...", t:"-", u:"..-",
    v:"...-", w:".--", x:"-..-", y:"-.--", z:"--..", "0":"-----", "1":".----", "2":"..---", "3":"...--",
    "4":"....-", "5":".....", "6":"-....", "7":"--...", "8":"---..", "9":"----." };

  // Kapalı kalma aralıkları [başlangıç, bitiş] (ms, döngü başına göre)
  const araliklar = []; let t = ILK_BEKLE;
  for (const harf of MESAJ) {
    const kod = MORS[harf] || "";
    [...kod].forEach((s, i) => {
      const d = (s === "." ? 1 : 3) * BIRIM;
      araliklar.push([t, t + d]); t += d;
      if (i < kod.length - 1) t += BIRIM;
    });
    t += 3 * BIRIM;
  }
  const DONGU = t + TEKRAR_BEKLE;

  const yumusak = x => x * x * (3 - 2 * x);
  function kapalilik(ms) {
    const m = ms < DONGU ? ms : ILK_BEKLE + (ms - DONGU) % (DONGU - ILK_BEKLE);
    let c = 0;
    for (const [a, b] of araliklar) {
      if (m < a || m > b + ACIL) continue;
      const v = m <= b ? Math.min(1, (m - a) / KAPAN) : 1 - (m - b) / ACIL;
      c = Math.max(c, yumusak(Math.max(0, Math.min(1, v))));
    }
    return c;
  }

  const tuval = el("canvas", { id: "selva", "aria-hidden": "true" });
  const verso = el("main", { class: "verso", id: "verso" });
  V.dizeler.forEach(s => verso.appendChild(el("p", { metin: s })));
  document.body.append(tuval, verso);
  const ctx = tuval.getContext("2d", { alpha: false });
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const yukle = src => new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = src; });

  let W = 0, H = 0, oran = 1;
  function boyutla() {
    oran = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.min(Math.round(innerWidth * oran), 2400);
    H = Math.round(W * innerHeight / innerWidth);
    tuval.width = W; tuval.height = H;
    vinyetYap();
  }

  // Vinyet
  const vinyet = document.createElement("canvas");
  function vinyetYap() {
    vinyet.width = W; vinyet.height = H;
    const v = vinyet.getContext("2d");
    const g = v.createRadialGradient(W * .42, H * .48, Math.min(W, H) * .22, W * .5, H * .5, Math.max(W, H) * .78);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.78)");
    v.fillStyle = g; v.fillRect(0, 0, W, H);
  }

  // Film greni
  const grenler = Array.from({ length: 5 }, () => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d"), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  });

  // Yağmur
  const damlalar = Array.from({ length: azHareket ? 0 : 150 }, () => yeniDamla(true));
  function yeniDamla(ilk) {
    const yakin = Math.random() < .12;
    return { x: Math.random() * 1.2 - .1, y: ilk ? Math.random() : -Math.random() * .3,
      h: (yakin ? .09 : .025) + Math.random() * .04, v: (yakin ? 2.6 : 1.4) + Math.random() * .8,
      a: yakin ? .22 + Math.random() * .18 : .06 + Math.random() * .12, w: yakin ? 2.2 : 1 };
  }

  let resim, katY, katK, t0 = 0, onceki = 0, flas = 0, sonrakiFlas = 9000;

  function ciz(simdi) {
    if (!t0) t0 = simdi;
    const ms = simdi - t0, dt = Math.min(.05, (simdi - (onceki || simdi)) / 1000); onceki = simdi;

    // Resmi kapla + çok yavaş yaklaşma
    const yak = azHareket ? 1.03 : 1.03 + .05 * yumusak(Math.min(1, ms / 120000));
    const s = Math.max(W / resim.width, H / resim.height) * yak;
    const rw = resim.width * s, rh = resim.height * s;
    const rx = (W - rw) * .45, ry = (H - rh) * .5;

    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.drawImage(resim, rx, ry, rw, rh);

    const c = kapalilik(ms);
    if (c > 0) {
      const y = Math.min(1, c * 2), k = Math.max(0, c * 2 - 1);
      ctx.globalAlpha = y; ctx.drawImage(katY, rx, ry, rw, rh);
      if (k > 0) { ctx.globalAlpha = k; ctx.drawImage(katK, rx, ry, rw, rh); }
      ctx.globalAlpha = 1;
    }

    // Fotokapan flaşı: ara sıra parlayıp söner
    if (!azHareket && ms > sonrakiFlas) { flas = 1; sonrakiFlas = ms + 7000 + Math.random() * 9000; }
    const titre = .06 + .025 * Math.sin(ms / 97) * Math.sin(ms / 331);
    ctx.fillStyle = `rgba(0,0,0,${Math.max(0, titre - flas * .1)})`; ctx.fillRect(0, 0, W, H);
    if (flas > .01) { ctx.globalCompositeOperation = "screen"; ctx.fillStyle = `rgba(210,220,235,${flas * .16})`; ctx.fillRect(0, 0, W, H); flas *= Math.pow(.02, dt); }

    // Yağmur
    ctx.globalCompositeOperation = "screen"; ctx.strokeStyle = "#dfe6ee"; ctx.lineCap = "round";
    for (const d of damlalar) {
      d.y += d.v * dt; d.x += d.v * dt * .04;
      if (d.y - d.h > 1) Object.assign(d, yeniDamla(false));
      ctx.globalAlpha = d.a * (1 + flas * 1.5); ctx.lineWidth = d.w * oran;
      ctx.beginPath(); ctx.moveTo(d.x * W, (d.y - d.h) * H); ctx.lineTo((d.x + d.h * .04) * W, d.y * H); ctx.stroke();
    }

    // Gren + vinyet
    ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = .16;
    const gp = ctx.createPattern(grenler[(Math.random() * grenler.length) | 0], "repeat");
    ctx.save(); ctx.translate(Math.random() * 256, Math.random() * 256); ctx.fillStyle = gp; ctx.fillRect(-256, -256, W + 512, H + 512); ctx.restore();
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.drawImage(vinyet, 0, 0);

    requestAnimationFrame(ciz);
  }

  // Ses: ilk dokunuşta yağmur ve çok alçak bir uğultu (düğme yok)
  let ses = null;
  function sesiAc() {
    if (ses) return;
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)(); ses = a;
      const uz = a.sampleRate * 2, tampon = a.createBuffer(1, uz, a.sampleRate), v = tampon.getChannelData(0);
      for (let i = 0; i < uz; i++) v[i] = Math.random() * 2 - 1;
      const gurultu = a.createBufferSource(); gurultu.buffer = tampon; gurultu.loop = true;
      const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2400; bp.Q.value = .5;
      const yg = a.createGain(); yg.gain.value = 0;
      gurultu.connect(bp).connect(yg).connect(a.destination); gurultu.start();
      yg.gain.linearRampToValueAtTime(.05, a.currentTime + 4);
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = 41;
      const og = a.createGain(); og.gain.value = 0; o.connect(og).connect(a.destination); o.start();
      og.gain.linearRampToValueAtTime(.06, a.currentTime + 6);
    } catch (_) { /* ses yoksa sessiz devam */ }
  }
  addEventListener("pointerdown", sesiAc, { once: true });
  addEventListener("keydown", sesiAc, { once: true });

  // Dizeler sırayla belirir, sonra söner ama kaybolmaz
  const satirlar = [...document.querySelectorAll("#verso p")];
  satirlar.forEach((p, i) => setTimeout(() => p.classList.add("gor"), 3500 + i * 2600));
  setTimeout(() => document.getElementById("verso").classList.add("sonuk"), 3500 + satirlar.length * 2600 + 9000);

  Promise.all(V.resim.map(r => yukle(KASA.dosya(r)))).then(([a, b, k]) => {
    resim = a; katY = b; katK = k;
    boyutla(); addEventListener("resize", boyutla);
    requestAnimationFrame(ciz);
    requestAnimationFrame(() => tuval.classList.add("acik"));
  });
  };
})();
