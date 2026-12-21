// Oda: buz. Donmuş gölde son dizenin son kelimesi eksik; doğru kelime son paketi açar, buz çatlar, gökyüzü açılır.
(() => {
  "use strict";
  window.ODA = window.ODA || {};
  const el = (t, o) => { const e = document.createElement(t); if (o) for (const k in o) { if (k === "metin") e.textContent = o[k]; else e.setAttribute(k, o[k]); } return e; };
  const sonKat = () => {
    const ct = el("canvas", { id: "catlak", "aria-hidden": "true" }), gk = el("canvas", { id: "gok", "aria-hidden": "true" });
    const cikis = el("div", { class: "cikis", id: "cikis", "aria-live": "polite" });
    cikis.append(el("p", { class: "dize", id: "dize" }), el("p", { class: "imza", id: "imza" }));
    document.body.append(ct, gk, cikis);
  };

  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  function boyut(c) { const o = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * o; c.height = innerHeight * o; return o; }

  // --- gökyüzü: yalnız yuvarlak ışık noktaları ---
  async function gokyuzu(S, dogrudan) {
    const gk = document.getElementById("gok"), g = gk.getContext("2d"), o = boyut(gk);
    const say = Math.round(gk.width * gk.height / (o * o * 2600));
    const isik = Array.from({ length: say }, () => ({
      x: Math.random(), y: Math.random(), r: (Math.random() ** 3 * 1.5 + .35) * o,
      p: Math.random() * Math.PI * 2, h: .4 + Math.random() * 1.6, a: .25 + Math.random() * .75
    }));
    gk.classList.add("acik");
    (function ciz(t) {
      g.fillStyle = "#000"; g.fillRect(0, 0, gk.width, gk.height);
      const kay = azHareket ? 0 : t * .000004;
      for (const s of isik) {
        const al = s.a * (.65 + .35 * Math.sin(t * .001 * s.h + s.p));
        g.globalAlpha = al; g.fillStyle = "#f4f2ea";
        g.beginPath(); g.arc(((s.x + kay) % 1) * gk.width, s.y * gk.height, s.r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      requestAnimationFrame(ciz);
    })(0);
    try { history.replaceState(null, "", "/" + S.adres); } catch (_) {}
    document.title = S.baslik;
    document.getElementById("dize").textContent = S.dize;
    document.getElementById("imza").textContent = S.imza;
    await bekle(dogrudan ? 1800 : 2600); document.getElementById("dize").classList.add("gor");
    await bekle(5200); document.getElementById("imza").classList.add("gor");
    ruzgarKis();
  }

  // --- ses ---
  let a = null, ruzgar = null;
  function sesiAc() {
    if (a) return;
    try {
      a = new (window.AudioContext || window.webkitAudioContext)();
      const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), v = b.getChannelData(0);
      for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
      const n = a.createBufferSource(); n.buffer = b; n.loop = true;
      const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 700; bp.Q.value = .8;
      const lfo = a.createOscillator(); lfo.frequency.value = .07; const lg = a.createGain(); lg.gain.value = 380;
      lfo.connect(lg).connect(bp.frequency); lfo.start();
      ruzgar = a.createGain(); ruzgar.gain.value = 0; n.connect(bp).connect(ruzgar).connect(a.destination); n.start();
      ruzgar.gain.linearRampToValueAtTime(.06, a.currentTime + 5);
    } catch (_) { a = null; }
  }
  function kirilmaSesi(guc) {
    if (!a) return;
    const t = a.currentTime, uz = .6 + guc * .9;
    const b = a.createBuffer(1, a.sampleRate * uz, a.sampleRate), v = b.getChannelData(0);
    for (let i = 0; i < v.length; i++) { const k = i / v.length; v[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 3) * (Math.random() < .03 ? 3 : 1); }
    const s = a.createBufferSource(); s.buffer = b;
    const hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
    const gg = a.createGain(); gg.gain.value = .35 * guc;
    s.connect(hp).connect(gg).connect(a.destination); s.start(t);
  }
  function ruzgarKis() { if (a && ruzgar) ruzgar.gain.linearRampToValueAtTime(.015, a.currentTime + 8); }

  // son: doğru kelimeyle açılan paket; adres doğrudan o kelimeyse yalnız gökyüzü
  window.ODA.son = function (S) {
    sonKat(); gokyuzu(S, true);
    addEventListener("pointerdown", sesiAc, { once: true }); addEventListener("keydown", sesiAc, { once: true });
  };

  window.ODA.buz = function (V) {
  const UZ = V.uzunluk;

  const buz = el("div", { class: "buz", id: "buz" });
  const video = el("video", { id: "gol", src: KASA.dosya(V.video), poster: KASA.dosya(V.poster), muted: "", playsinline: "", preload: "auto", "aria-hidden": "true" });
  video.muted = true;
  const verso = el("main", { class: "verso", id: "verso" });
  V.dizeler.forEach(t => verso.appendChild(el("p", { metin: t })));
  const bosluk = el("span", { class: "bosluk", id: "bosluk" });
  const son = el("p", { class: "son", metin: V.yarim }); son.appendChild(bosluk); verso.appendChild(son);
  buz.append(video, el("div", { class: "kiraz", "aria-hidden": "true" }), verso);
  document.body.appendChild(buz);
  sonKat();
  const klavye = el("input", { id: "klavye", class: "klavye", type: "text", maxlength: "12", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "parola" });
  document.body.appendChild(klavye);
  const satirlar = [...verso.querySelectorAll("p")];

  let hazir = false, bitti = false;

  // --- görüntü: bir kez oynar, son karede (bakışta) donar ---
  const ac = () => video.classList.add("acik");
  if (video.readyState >= 2) ac(); else { video.addEventListener("loadeddata", ac, { once: true }); setTimeout(ac, 1500); }
  video.addEventListener("ended", () => { video.pause(); });
  setTimeout(() => video.play().catch(() => {}), 1800);

  // --- dizeler ---
  function boslukCiz() {
    const v = klavye.value.toLowerCase().replace(/[^a-zà-ù]/g, "").slice(0, UZ);
    bosluk.textContent = (v + "_".repeat(Math.max(0, UZ - v.length)));
  }
  boslukCiz();
  (async () => {
    await bekle(5000);
    for (const p of satirlar) { p.classList.add("gor"); await bekle(p.classList.contains("son") ? 0 : 2300); }
    await bekle(1500);
    hazir = true; klavye.focus({ preventScroll: true });
  })();

  // --- giriş ---
  klavye.addEventListener("input", () => {
    if (!hazir || bitti) { klavye.value = ""; return; }
    sesiAc();
    bosluk.classList.remove("yanlis");
    const v = klavye.value.toLowerCase().replace(/[^a-zà-ù]/g, "");
    klavye.value = v.slice(0, UZ);
    boslukCiz();
    if (v.length >= UZ) dene(v.slice(0, UZ));
  });
  klavye.addEventListener("keydown", e => { if (e.key === "Enter" && klavye.value) dene(klavye.value.toLowerCase()); });
  addEventListener("pointerdown", () => { sesiAc(); setTimeout(() => klavye.focus({ preventScroll: true }), 0); });
  addEventListener("keydown", e => { if (document.activeElement !== klavye && !e.metaKey && !e.ctrlKey) klavye.focus({ preventScroll: true }); });

  let deniyor = false;
  async function dene(v) {
    if (bitti || deniyor) return;
    deniyor = true;
    const S = await KASA.ac(v, "son");
    deniyor = false;
    if (S) { bitti = true; klavye.blur(); bosluk.classList.add("dogru"); catla(S); return; }
    // yanlış: harfler buz gibi kırılıp dökülür
    kirilmaSesi(.25);
    bosluk.classList.add("yanlis");
    await bekle(900);
    klavye.value = ""; bosluk.classList.remove("yanlis"); boslukCiz();
  }

  // --- çatlak ---
  const ct = document.getElementById("catlak"), cx = ct.getContext("2d");

  async function catla(S) {
    const o = boyut(ct);
    const r = bosluk.getBoundingClientRect();
    const x0 = (r.left + r.width / 2) * o, y0 = (r.top + r.height / 2) * o;
    const kollar = [];
    const dal = (x, y, a, uz, kal, d) => {
      const n = 6 + (Math.random() * 6 | 0), noktalar = [[x, y]];
      for (let i = 0; i < n; i++) {
        a += (Math.random() - .5) * .7; x += Math.cos(a) * uz / n; y += Math.sin(a) * uz / n; noktalar.push([x, y]);
        if (d < 3 && Math.random() < .28) dal(x, y, a + (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .6), uz * .55, kal * .7, d + 1);
      }
      kollar.push({ noktalar, kal, d });
    };
    const kolSay = 9 + (Math.random() * 4 | 0), boy = Math.hypot(ct.width, ct.height) * .55;
    for (let i = 0; i < kolSay; i++) dal(x0, y0, (i / kolSay) * Math.PI * 2 + Math.random() * .4, boy * (.5 + Math.random() * .6), 2.4 * o, 0);

    kirilmaSesi(1);
    const sure = azHareket ? 200 : 1400, t0 = performance.now();
    await new Promise(bit => {
      (function ciz(t) {
        const k = Math.min(1, (t - t0) / sure);
        cx.clearRect(0, 0, ct.width, ct.height);
        cx.lineCap = "round"; cx.lineJoin = "round";
        for (const kol of kollar) {
          const ilerle = Math.max(0, Math.min(1, k * 1.4 - kol.d * .18));
          const m = Math.max(1, Math.floor(kol.noktalar.length * ilerle));
          cx.beginPath(); cx.moveTo(...kol.noktalar[0]);
          for (let i = 1; i < m; i++) cx.lineTo(...kol.noktalar[i]);
          cx.strokeStyle = "rgba(200,235,255,.25)"; cx.lineWidth = kol.kal * 4; cx.stroke();
          cx.strokeStyle = "rgba(245,252,255,.95)"; cx.lineWidth = kol.kal; cx.stroke();
        }
        if (k < 1) requestAnimationFrame(ciz); else bit();
      })(t0);
    });
    await bekle(600);
    kirilmaSesi(.7);
    document.getElementById("buz").classList.add("git");
    ct.style.transition = "opacity 1.6s ease"; ct.style.opacity = "0";
    await bekle(1800);
    gokyuzu(S);
  }

  };
})();
