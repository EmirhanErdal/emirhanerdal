// Oda: koridor. Adres çubuğu harf harf başka biçimlere girer, bir an başka bir kelime olur, geri döner. Biçimler şifreli pakette.
(() => {
  "use strict";
  window.ODA = window.ODA || {};
  window.ODA.koridor = function (V) {
  const el = (t, o) => { const e = document.createElement(t); if (o) for (const k in o) { if (k === "metin") e.textContent = o[k]; else e.setAttribute(k, o[k]); } return e; };

  const BAS = location.pathname.replace(/^\/+|\/+$/g, "");
  const YOL = V.yol;
  const ADIM = 150;                                   // harf başına ms
  const BEKLE_ILK = 14000, BEKLE_ARA = 1800, BEKLE_SON = 1400, BEKLE_DONUS = 16000;

  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const rastgeleHarf = () => "abcdefghilmnopqrstuvz"[(Math.random() * 21) | 0];

  let sesTiss = () => {};
  function goster(s) {
    try { history.replaceState(null, "", "/" + s); } catch (_) { /* bazı tarayıcılar sınırlar */ }
    document.title = s;
  }

  // a'dan b'ye harf harf dönüşüm: rastgele sırayla konumlar değişir, arada anlamsız ara biçimler oluşur
  async function donustur(a, b) {
    let cur = [...a];
    const hedef = [...b];
    // uzunluk eşitle: kısa olan, yılanın kuyruğu gibi harf harf uzar/kısalır
    while (cur.length !== hedef.length) {
      if (cur.length < hedef.length) cur.push(rastgeleHarf()); else cur.pop();
      goster(cur.join("")); sesTiss(.5); await bekle(ADIM);
    }
    const sira = [...cur.keys()].sort(() => Math.random() - .5);
    for (const i of sira) {
      if (cur[i] === hedef[i]) continue;
      if (Math.random() < .45) { cur[i] = rastgeleHarf(); goster(cur.join("")); sesTiss(.35); await bekle(ADIM * .7); }
      cur[i] = hedef[i]; goster(cur.join("")); sesTiss(.6); await bekle(ADIM);
    }
    goster(b);
  }

  async function dongu() {
    goster(BAS);
    await bekle(BEKLE_ILK);
    for (;;) {
      let simdi = BAS;
      for (let i = 0; i < YOL.length; i++) {
        await donustur(simdi, YOL[i]); simdi = YOL[i];
        await bekle(i === YOL.length - 1 ? BEKLE_SON : BEKLE_ARA);
      }
      await donustur(simdi, BAS);
      await bekle(BEKLE_DONUS);
    }
  }

  // --- görüntü ---
  const video = el("video", { id: "koridor", src: KASA.dosya(V.video), poster: KASA.dosya(V.poster), muted: "", playsinline: "", loop: "", autoplay: "", preload: "auto", "aria-hidden": "true" });
  video.muted = true;
  const verso = el("main", { class: "verso", id: "verso" });
  V.dizeler.forEach(t => verso.appendChild(el("p", { metin: t })));
  document.body.append(video, el("canvas", { id: "gren", "aria-hidden": "true" }), verso);
  const ac = () => video.classList.add("acik");
  if (video.readyState >= 2) ac(); else { video.addEventListener("loadeddata", ac, { once: true }); setTimeout(ac, 1500); }
  video.play().catch(() => {});

  const gren = document.getElementById("gren"), gctx = gren.getContext("2d");
  const kareler = Array.from({ length: 6 }, () => {
    const c = document.createElement("canvas"); c.width = c.height = 220;
    const g = c.getContext("2d"), d = g.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  });
  function grenBoyut() { gren.width = Math.ceil(innerWidth / 2); gren.height = Math.ceil(innerHeight / 2); }
  grenBoyut(); addEventListener("resize", grenBoyut);
  let son = 0;
  (function grenCiz(t) {
    if (t - son > 42) {
      son = t;
      gctx.fillStyle = gctx.createPattern(kareler[(Math.random() * 6) | 0], "repeat");
      gctx.save(); gctx.translate(-Math.random() * 220, -Math.random() * 220); gctx.fillRect(0, 0, gren.width + 220, gren.height + 220); gctx.restore();
    }
    requestAnimationFrame(grenCiz);
  })(0);

  // --- dizeler ---
  const satirlar = [...document.querySelectorAll("#verso p")];
  satirlar.forEach((p, i) => setTimeout(() => p.classList.add("gor"), 4000 + i * 2600));
  setTimeout(() => document.getElementById("verso").classList.add("sonuk"), 4000 + satirlar.length * 2600 + 9000);

  // --- ses: ilk dokunuşta alçak uğultu; her harf dönüşünde yılan tıslaması ---
  addEventListener("pointerdown", sesiAc, { once: true });
  addEventListener("keydown", sesiAc, { once: true });
  function sesiAc() {
    try {
      const a = new (window.AudioContext || window.webkitAudioContext)();
      const o = a.createOscillator(); o.type = "sine"; o.frequency.value = 46;
      const og = a.createGain(); og.gain.value = 0; o.connect(og).connect(a.destination); o.start();
      og.gain.linearRampToValueAtTime(.07, a.currentTime + 5);
      const b = a.createBuffer(1, a.sampleRate, a.sampleRate), v = b.getChannelData(0);
      for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
      const g = a.createBufferSource(); g.buffer = b; g.loop = true;
      const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 6200; bp.Q.value = 1.4;
      const tg = a.createGain(); tg.gain.value = 0; g.connect(bp).connect(tg).connect(a.destination); g.start();
      sesTiss = guc => {
        const t = a.currentTime; tg.gain.cancelScheduledValues(t);
        tg.gain.setValueAtTime(tg.gain.value, t); tg.gain.linearRampToValueAtTime(.05 * guc, t + .03);
        tg.gain.exponentialRampToValueAtTime(.0005, t + .22);
      };
    } catch (_) { /* sessiz */ }
  }

  dongu();
  };
})();
