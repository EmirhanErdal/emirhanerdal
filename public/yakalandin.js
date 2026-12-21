// Giriş: bütün tuzak adreslerinde aynı sahne. Karanlıkta kehribar bir göz açılır, seni izler, kırpar;
// sonra izlemeyi bırakıp dik bakar ve göz bebeğinin içine düşülür. Simsiyah ekranda tek kelime kalır:
// "speranza", gerçekçi bir sinyal bozulmasıyla bozulup durur. Bozulmaların arasında kapının son dizesi
// ve bir Roma rakamı görünür; adres çubuğu o rakama döner. Oyun oradan başlar.
// Bütün yazılar Dante'nin İtalyanca aslıdır. innerHTML yok (Trusted Types), satır içi stil yok (yalnız CSSOM).
(function () {
  "use strict";

  var KELIME = "speranza";
  var DIZE = "Lasciate ogne speranza, voi ch’intrate.";
  var RAKAM = "i";

  var azalt = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var el = function (t, s, m) { var e = document.createElement(t); if (s) e.className = s; if (m != null) e.textContent = m; return e; };
  var bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  document.title = KELIME;

  // ------------------------------------------------------------------ ses (WebAudio; ilk dokunuşta açılır, düğme yok)
  var Ses = (function () {
    var ctx = null, acik = false, ana = null, drone = null, hisir = null, kalpZ = 0;
    var hazir = function () {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
        ctx = new AC(); ana = ctx.createGain(); ana.gain.value = 0.9; ana.connect(ctx.destination);
      }
      if (ctx.state === "suspended") ctx.resume();
      return true;
    };
    var ton = function (f, sure, tip, ses, kay, gec) {
      if (!acik || !hazir()) return;
      var t = ctx.currentTime + (gec || 0), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = tip || "sine"; o.frequency.setValueAtTime(f, t); if (kay) o.frequency.exponentialRampToValueAtTime(kay, t + sure);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(ses || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
      o.connect(g); g.connect(ana); o.start(t); o.stop(t + sure + 0.05);
    };
    var gurultu = function (sure, ses, frek, gec, tip) {
      if (!acik || !hazir()) return;
      var n = Math.floor(ctx.sampleRate * sure), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      var s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = tip || "lowpass"; f.frequency.value = frek || 800; g.gain.value = ses || 0.4;
      s.buffer = b; s.connect(f); f.connect(g); g.connect(ana); s.start(ctx.currentTime + (gec || 0));
    };
    var droneAc = function () {
      if (drone || !hazir()) return;
      var f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = "lowpass"; f.frequency.value = 160; f.Q.value = 6; g.gain.value = 0;
      g.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 3);
      [41.2, 41.5, 61.8].forEach(function (hz) { var o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz; o.connect(f); o.start(); });
      var l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.07; lg.gain.value = 70; l.connect(lg); lg.connect(f.frequency); l.start();
      f.connect(g); g.connect(ana); drone = g;
      // yayın hışırtısı: sürekli, çok kısık; bozulmalarda kabarır
      var n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      var s = ctx.createBufferSource(); s.buffer = b; s.loop = true;
      var hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 2200;
      hisir = ctx.createGain(); hisir.gain.value = 0; s.connect(hp); hp.connect(hisir); hisir.connect(ana); s.start();
    };
    var ac = function () { if (acik) return; acik = true; if (hazir()) droneAc(); };
    window.addEventListener("pointerdown", ac, { once: true });
    window.addEventListener("keydown", ac, { once: true });
    return {
      kalp: function (z) { if (z - kalpZ < 900) return; kalpZ = z; ton(58, 0.22, "sine", 0.5, 38); ton(52, 0.2, "sine", 0.35, 36, 0.24); },
      kirp: function () { gurultu(0.05, 0.08, 2400); },
      dus: function () { ton(70, 3.2, "sine", 0.7, 24); gurultu(3, 0.35, 260); },
      hisirAc: function (v) { if (hisir && ctx) hisir.gain.setTargetAtTime(v, ctx.currentTime, 0.6); },
      bozul: function (guc) {
        if (!acik || !hisir || !ctx) return;
        var t = ctx.currentTime; hisir.gain.cancelScheduledValues(t);
        hisir.gain.setValueAtTime(0.012 + guc * 0.16, t); hisir.gain.exponentialRampToValueAtTime(0.012, t + 0.18 + guc * 0.3);
        if (guc > 0.7) ton(50 + Math.random() * 40, 0.25, "square", 0.03);
      },
    };
  })();

  // ------------------------------------------------------------------ göz (WebGL)
  // ölçüler özgün fotoğrafa göre (2272×1817): iris merkezi, yarıçaplar, göz kapağı eğrileri y = a·x² + b·x + c
  var IMG = [2272, 1817], MERKEZ = [1130, 900], RI = 330, RP = 114;
  var UST = [0.0008316742, -1.7965158371, 1544.1040724], ALT = [-0.0003587484, 0.7033716957, 901.2758497];
  var tv = document.getElementById("goz");
  var gl = null;
  try { gl = tv.getContext("webgl", { antialias: false, alpha: false, premultipliedAlpha: false }); } catch (e) { gl = null; }

  var VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  // göz kırpma: Flow'da aynı fotoğraftan üretilen "açıktan kapalıya" videonun 15 karesi, renkleri fotoğrafa eşlenmiş,
  // 3×5 ızgara halinde tek dokuda (kirp.webp). Kutu, karelerin fotoğraftaki yeri (piksel).
  var KUTU = [150, 300, 1970, 1030], KARE = 15, SUT = 3, SAT = 5;
  var FS = [
    "precision highp float;",
    "uniform sampler2D T,V;uniform vec2 R,I,M,E,G;uniform float S,D,Z,H,F,Q,KA,KB,KM,KW;uniform vec3 U,A;uniform vec4 B;",
    "const float RI=" + RI.toFixed(1) + ";const float RP=" + RP.toFixed(1) + ";",
    "float q(vec3 c,float x){return c.x*x*x+c.y*x+c.z;}",
    "float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}",
    // ekran noktasından fotoğraftaki örnek noktasına: bakış (iris kayar, akı esner) ve göz bebeği
    "vec2 kaynak(vec2 ip){",
    "  float t=q(U,ip.x),b=q(A,ip.x),e=min(ip.y-t,b-ip.y);",
    "  if(e>0.){",
    "    float d=length(ip-(M+G));float w=1.-smoothstep(RI*1.02,RI*2.2,d);",
    "    ip.x-=G.x*w*smoothstep(0.,8.,e);ip.y-=G.y*w*smoothstep(0.,90.,e);",
    "    vec2 qq=ip-M;float r=length(qq);",
    "    if(r<RI){float p2=RP*D;float rs=r<p2?r*RP/p2:RP+(r-p2)*(RI-RP)/(RI-p2);ip=M+qq*(rs/max(r,.001));}",
    "  }",
    "  return ip;}",
    "vec3 kare(float i,vec2 l){vec2 h=vec2(mod(i," + SUT + ".),floor(i/" + SUT + ".));return texture2D(V,(h+clamp(l,.002,.998))/vec2(" + SUT + ".," + SAT + ".)).rgb;}",
    "vec3 renk(vec2 ip){vec2 s=kaynak(ip);vec2 uv=s/I;",
    "  float kenar=smoothstep(0.,.05,uv.x)*smoothstep(1.,.95,uv.x)*smoothstep(0.,.05,uv.y)*smoothstep(1.,.95,uv.y);",
    "  vec3 c=texture2D(T,clamp(uv,0.,1.)).rgb;",
    "  if(KW>0.){vec2 l=(s-B.xy)/B.zw;",
    "    float m=smoothstep(0.,.1,l.x)*smoothstep(1.,.9,l.x)*smoothstep(0.,.13,l.y)*smoothstep(1.,.88,l.y);",
    "    if(m>0.){vec3 k=mix(kare(KA,l),kare(KB,l),KM);c=mix(c,k,KW*m);}}",
    "  return c*kenar;}",
    "void main(){",
    "  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);",
    "  vec2 ip=(p-E)/S+M;",
    "  vec3 c;",
    "  if(H>.02){vec2 ca=vec2(H*8.,0.)/S;c=vec3(renk(ip+ca).r,renk(ip).g,renk(ip-ca).b);}else c=renk(ip);",
    "  float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.08);c=pow(c,vec3(1.1));",
    "  c.r+=Q*.05*l;c*=1.+H*.3;",
    "  vec2 n=(p-.5*R)/R.y;c*=1.-smoothstep(.38,1.1,length(n*vec2(.85,1.)));",
    "  c+=(h(p+fract(Z*.7)*97.)-.5)*.035;",
    "  gl_FragColor=vec4(c*F,1.);}",
  ].join("\n");

  var Gk = null; // gl durum
  var yukle = function (yol) { var r = new Image(); r.decoding = "async"; r.src = yol; return r; };
  var resim = yukle("/goz.webp"), kirpRes = yukle("/kirp.webp");

  var kur = function () {
    if (!gl) return false;
    var derle = function (tip, kod) { var s = gl.createShader(tip); gl.shaderSource(s, kod); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    var v = derle(gl.VERTEX_SHADER, VS), f = derle(gl.FRAGMENT_SHADER, FS); if (!v || !f) return false;
    var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
    gl.useProgram(pr);
    var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var doku = function (birim, kaynakResim) {
      gl.activeTexture(gl.TEXTURE0 + birim);
      var tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (kaynakResim.complete && kaynakResim.naturalWidth) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, kaynakResim);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(3));
      return tx;
    };
    doku(0, resim);
    var kTx = doku(1, kirpRes);
    // kırpma dokusu sonradan gelirse yerine koy
    if (!(kirpRes.complete && kirpRes.naturalWidth)) kirpRes.addEventListener("load", function () { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, kTx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, kirpRes); kirpHazir = true; }, { once: true });
    else kirpHazir = true;
    var u = {}; "T V R I M E G S D Z H F Q KA KB KM KW U A B".split(" ").forEach(function (n) { u[n] = gl.getUniformLocation(pr, n); });
    gl.uniform1i(u.T, 0); gl.uniform1i(u.V, 1); gl.uniform2f(u.I, IMG[0], IMG[1]); gl.uniform2f(u.M, MERKEZ[0], MERKEZ[1]);
    gl.uniform3f(u.U, UST[0], UST[1], UST[2]); gl.uniform3f(u.A, ALT[0], ALT[1], ALT[2]);
    gl.uniform4f(u.B, KUTU[0], KUTU[1], KUTU[2], KUTU[3]);
    Gk = u; return true;
  };
  var kirpHazir = false;

  // yedek: WebGL yoksa resmi düz çiz
  var c2 = null;

  // durum: bakış (fotoğraf pikseli), göz bebeği, kapak, zum, sarsıntı, kararma
  var S = { gx: 0, gy: 0, vx: 0, vy: 0, hx: 0, hy: 0, d: 0.75, dH: 1.0, k: 1, kH: 0, zoom: 1, zoomH: 1, h: 0, f: 0, fH: 0, q: 0 };
  var W = 0, H = 0, DPR = 1, gozX = 0, gozY = 0, olcek = 1;
  var takip = true, kirpSerbest = true, merkez = false, zoomHiz = 1.5;
  var isaret = null, sonHareket = -1e9, sonSakkad = 0, sonKirp = 0, kirpBas = -1, kirpSure = 1, kis = 0, sonrakiKirp = 3000;

  var olc = function () {
    DPR = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight;
    tv.width = Math.round(W * DPR); tv.height = Math.round(H * DPR);
    gozX = W / 2; gozY = H * (W < H ? 0.36 : 0.4);
    var ortu = Math.max(W / IMG[0], H / IMG[1]);
    olcek = Math.min(ortu, (W * 1.22) / 1500); // göz genişliği ekranı fazla taşmasın
    if (gl) gl.viewport(0, 0, tv.width, tv.height);
  };
  window.addEventListener("resize", olc);
  window.addEventListener("pointermove", function (e) { isaret = [e.clientX, e.clientY]; sonHareket = performance.now(); });
  window.addEventListener("pointerdown", function (e) { isaret = [e.clientX, e.clientY]; sonHareket = performance.now(); });

  // gerçek göz kırpma eğrisi: kapanış ~90 ms hızlanarak, kısa kapalı kalış, açılış ~250 ms yavaşlayarak
  var kirp = function (yavas) { kirpBas = performance.now(); kirpSure = yavas || 1; Ses.kirp(); };
  var kirpEgri = function (ms) {
    ms /= kirpSure;
    if (ms < 90) return Math.pow(ms / 90, 1.7);
    if (ms < 135) return 1;
    var u = (ms - 135) / 250; return u >= 1 ? -1 : Math.pow(1 - u, 2.2);
  };

  var sonZ = performance.now();
  var dongu = function (z) {
    var dt = Math.min(0.05, (z - sonZ) / 1000); sonZ = z;
    // bakış hedefi: imleç varsa ona, yoksa doğrudan sana; arada küçük sıçramalar
    var hx = 0, hy = 0;
    if (takip && isaret && z - sonHareket < 3500) {
      var nx = (isaret[0] - gozX) / (W * 0.5), ny = (isaret[1] - gozY) / (H * 0.5);
      hx = Math.max(-1, Math.min(1, nx)) * 112; hy = Math.max(-1, Math.min(1, ny)) * 44;
    } else if (takip && z - sonSakkad > 900 + Math.random() * 2500) {
      sonSakkad = z; S.hx = (Math.random() - 0.5) * (Math.random() < 0.25 ? 120 : 22); S.hy = (Math.random() - 0.5) * 16;
    }
    if (takip && isaret && z - sonHareket < 3500) { S.hx = hx; S.hy = hy; }
    else if (!takip) { S.hx = 0; S.hy = 0; }
    else if (z - sonSakkad > 700 && Math.abs(S.hx) > 30) { S.hx *= 0.2; }
    if (azalt) { S.gx = S.hx; S.gy = S.hy; }
    else {
      var kk = 260, sn = 2 * Math.sqrt(kk) * 0.92;
      S.vx += ((S.hx - S.gx) * kk - S.vx * sn) * dt; S.vy += ((S.hy - S.gy) * kk - S.vy * sn) * dt;
      S.gx += S.vx * dt; S.gy += S.vy * dt;
    }
    // göz kırpma: kendiliğinden 3-7 saniyede bir
    if (kirpSerbest && !azalt && S.kH === 0 && kirpBas < 0 && z - sonKirp > sonrakiKirp) {
      sonKirp = z; sonrakiKirp = 2200 + Math.random() * 4200; kirp();
      if (Math.random() < 0.15) setTimeout(function () { kirp(); }, 430); // ara sıra çift kırpma
    }
    var kb = 0;
    if (kirpBas > 0) { kb = kirpEgri(z - kirpBas); if (kb < 0) { kirpBas = -1; kb = 0; } }
    S.k += ((S.kH) - S.k) * Math.min(1, dt * 1.6);
    var kapak = Math.max(S.k, kb, kis);
    S.d += (S.dH - S.d) * Math.min(1, dt * 3);
    // göz bebeği hiç durmaz (hippus), bakış da tam sabit kalmaz (mikro kayma)
    var bebek = S.d * (1 + 0.022 * Math.sin(z / 1000 * 1.7) + 0.012 * Math.sin(z / 1000 * 3.3 + 1));
    var titX = Math.sin(z / 1000 * 2.3) * 1.4 + Math.sin(z / 1000 * 7.1) * 0.6, titY = Math.sin(z / 1000 * 1.9 + 2) * 0.9;
    S.zoom += (S.zoomH - S.zoom) * Math.min(1, dt * zoomHiz);
    if (merkez) { gozX += (W / 2 - gozX) * Math.min(1, dt * 1.2); gozY += (H / 2 - gozY) * Math.min(1, dt * 1.2); }
    S.zoomH += dt * 0.0035;
    S.h *= Math.pow(0.02, dt);
    S.f += (S.fH - S.f) * Math.min(1, dt * 1.2);
    S.q = 0.5 + 0.5 * Math.sin(z / 1000 * 6.6);
    if (S.f > 0.5 && Math.sin(z / 1000 * 6.6) > 0.98) Ses.kalp(z);

    if (Gk) {
      var u = Gk;
      gl.uniform2f(u.R, tv.width, tv.height);
      gl.uniform2f(u.E, gozX * DPR, gozY * DPR);
      gl.uniform1f(u.S, olcek * S.zoom * DPR);
      var ki = Math.min(1, Math.max(0, kapak)) * (KARE - 1), ka = Math.floor(ki);
      var yat = 1 - Math.min(1, Math.max(0, (ki - 9) / 5)), dik = 1 - Math.min(1, ki / 5);
      gl.uniform2f(u.G, (S.gx + titX) * yat, (S.gy + titY) * dik);
      gl.uniform1f(u.D, bebek);
      gl.uniform1f(u.KA, ka); gl.uniform1f(u.KB, Math.min(KARE - 1, ka + 1)); gl.uniform1f(u.KM, ki - ka);
      gl.uniform1f(u.KW, kirpHazir ? Math.min(1, ki / 0.8) : 0);
      gl.uniform1f(u.Z, z / 1000); gl.uniform1f(u.H, S.h); gl.uniform1f(u.F, S.f); gl.uniform1f(u.Q, S.q * S.f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else if (c2 && resim.complete) {
      c2.setTransform(DPR, 0, 0, DPR, 0, 0); c2.fillStyle = "#000"; c2.fillRect(0, 0, W, H);
      var s = olcek * S.zoom; c2.globalAlpha = S.f;
      c2.drawImage(resim, gozX - MERKEZ[0] * s, gozY - MERKEZ[1] * s, IMG[0] * s, IMG[1] * s); c2.globalAlpha = 1;
    }
    requestAnimationFrame(dongu);
  };

  // ------------------------------------------------------------------ bozuk yayın: siyah ekranda tek kelime
  var bt = document.getElementById("bozuk"), bc = bt.getContext("2d"), sozEl = document.getElementById("soz");
  var BW = 0, BH = 0, bozukluk = 0.1, bozHedef = 0.1, yazi = KELIME, yaziTur = "k", kayY = 0, bozAcik = false;
  var bOlc = function () { var o = Math.min(window.devicePixelRatio || 1, 1.5); BW = Math.round(innerWidth * o); BH = Math.round(innerHeight * o); bt.width = BW; bt.height = BH; };
  window.addEventListener("resize", function () { if (bozAcik) bOlc(); });
  var gren = [0, 1, 2, 3].map(function () {
    var c = el("canvas"); c.width = c.height = 180; var g = c.getContext("2d"), d = g.createImageData(180, 180);
    for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  });
  var yaziCiz = function () {
    var o = BW / innerWidth, boy;
    if (yaziTur === "r") boy = Math.min(BW, BH) * 0.42;
    else if (yaziTur === "d") boy = Math.min(BW / 22, 40 * o);
    else boy = Math.min(BW / 9, 64 * o);
    bc.font = (yaziTur === "r" ? "400 " : "italic 400 ") + boy + "px Georgia, 'Times New Roman', serif";
    bc.textAlign = "center"; bc.textBaseline = "middle";
    var x = BW / 2, y = BH / 2 + kayY;
    var ayr = bozukluk * 9 * o + 0.8 * o;
    bc.globalCompositeOperation = "lighter";
    bc.fillStyle = "rgba(255,40,40,.85)"; bc.fillText(yazi, x - ayr, y);
    bc.fillStyle = "rgba(40,255,120,.85)"; bc.fillText(yazi, x, y);
    bc.fillStyle = "rgba(60,90,255,.85)"; bc.fillText(yazi, x + ayr, y);
    bc.globalCompositeOperation = "source-over";
  };
  var bCiz = function () {
    bozukluk += (bozHedef - bozukluk) * 0.22;
    var b = azalt ? 0 : bozukluk;
    bc.globalAlpha = 1; bc.fillStyle = "#000"; bc.fillRect(0, 0, BW, BH);
    // dikey kayma (senkron kaybı) yalnız güçlü bozulmada
    if (b > 0.6 && Math.random() < 0.25) kayY = (Math.random() - 0.5) * BH * 0.3; else kayY *= 0.55;
    // tüp ışıması
    var ig = bc.createRadialGradient(BW / 2, BH / 2, 0, BW / 2, BH / 2, Math.max(BW, BH) * 0.7);
    ig.addColorStop(0, "rgba(70,72,80," + (0.10 + b * 0.10) + ")"); ig.addColorStop(1, "rgba(0,0,0,0)");
    bc.fillStyle = ig; bc.fillRect(0, 0, BW, BH);
    // sinyal kesilmesi: bir iki karelik boşluk
    if (!(b > 0.75 && Math.random() < 0.12)) yaziCiz();
    if (b > 0.02) {
      // yatay yırtılmalar
      var bant = 1 + Math.floor(b * 9);
      for (var i = 0; i < bant; i++) {
        if (Math.random() > 0.3 + b * 0.6) continue;
        var y = Math.random() * BH, h = 2 + Math.random() * (6 + b * 70), dx = (Math.random() - 0.5) * (4 + b * 160);
        bc.drawImage(bt, 0, y, BW, h, dx, y, BW, h);
      }
      // parlak tarama çizgisi
      if (Math.random() < b * 0.5) { bc.fillStyle = "rgba(255,255,255," + (0.05 + Math.random() * 0.12) + ")"; bc.fillRect(0, Math.random() * BH, BW, 1 + Math.random() * 3); }
    }
    // gren, tarama satırları, titreşim
    bc.globalCompositeOperation = "overlay"; bc.globalAlpha = 0.22 + b * 0.35;
    var gp = bc.createPattern(gren[(Math.random() * 4) | 0], "repeat");
    bc.save(); bc.translate(Math.random() * 180, Math.random() * 180); bc.fillStyle = gp; bc.fillRect(-180, -180, BW + 360, BH + 360); bc.restore();
    bc.globalCompositeOperation = "source-over"; bc.globalAlpha = 1;
    bc.fillStyle = "rgba(0,0,0,.28)"; for (var s = 0; s < BH; s += 3) bc.fillRect(0, s, BW, 1);
    bc.fillStyle = "rgba(0,0,0," + (0.04 + Math.random() * 0.05) + ")"; bc.fillRect(0, 0, BW, BH);
    requestAnimationFrame(bCiz);
  };
  var goster = function (metin, tur) { yazi = metin; yaziTur = tur || "k"; sozEl.textContent = metin; };
  var sars = async function (guc, sure) { bozHedef = guc; Ses.bozul(guc); await bekle(sure); bozHedef = 0.1; };

  var bozukYayin = async function () {
    bOlc(); bozAcik = true; document.body.classList.add("yayin"); requestAnimationFrame(bCiz);
    Ses.hisirAc(0.012);
    await bekle(2600);
    var adres = false;
    for (var tur = 0; ; tur++) {
      // kelime kendi kendine bozulup durur
      var n = 3 + ((Math.random() * 3) | 0);
      for (var i = 0; i < n; i++) { await bekle(900 + Math.random() * 2600); await sars(0.35 + Math.random() * 0.4, 120 + Math.random() * 260); }
      // büyük bozulma: arkasından kapının son dizesi görünür
      await sars(1, 380);
      goster(DIZE, "d"); bozHedef = 0.22; await bekle(azalt ? 3200 : 2300);
      await sars(1, 300);
      goster(KELIME);
      if (tur % 2 === 1 || !adres) {
        // bir an Roma rakamı yanıp söner; adres çubuğu ona döner
        await bekle(1800 + Math.random() * 1500);
        bozHedef = 1; Ses.bozul(1); await bekle(140);
        goster(RAKAM, "r"); bozHedef = 0.55; await bekle(azalt ? 900 : 220);
        bozHedef = 1; Ses.bozul(1); await bekle(110);
        goster(KELIME); bozHedef = 0.1;
        if (!adres) { adres = true; try { history.replaceState(null, "", "/" + RAKAM); } catch (e) { /* yok */ } document.title = RAKAM; }
      }
    }
  };

  // ------------------------------------------------------------------ akış
  var istek = document.getElementById("istek");
  var yol = "/";
  try { yol = decodeURIComponent(location.pathname + location.search) || "/"; } catch (e) { yol = location.pathname || "/"; }
  if (yol.length > 38) yol = yol.slice(0, 37) + "…";
  var yazIstek = function () {
    var b = el("b"); istek.appendChild(document.createTextNode("GET ")); istek.appendChild(b);
    if (azalt) { b.textContent = yol; return Promise.resolve(); }
    return new Promise(function (r) { var i = 0; (function adim() { b.textContent = yol.slice(0, ++i); if (i < yol.length) setTimeout(adim, 38); else r(); })(); });
  };

  var basla = async function () {
    olc();
    if (!(gl && kur())) { gl = null; var yeni = el("canvas"); yeni.id = "goz"; yeni.setAttribute("aria-hidden", "true"); tv.replaceWith(yeni); tv = yeni; olc(); c2 = tv.getContext("2d"); }
    requestAnimationFrame(dongu);

    await bekle(500);
    await yazIstek();
    await bekle(400);
    // göz karanlıkta kapalı belirir, yavaşça açılır, seni izler
    S.k = 1; S.kH = 1; S.fH = 1;
    await bekle(1300);
    S.kH = 0; S.dH = 1.3;
    await bekle(azalt ? 4000 : 11000);
    // izlemeyi bırakır: dik bakış, kırpmaz
    istek.classList.add("git");
    takip = false; kirpSerbest = false; S.dH = 0.6;
    await bekle(2600);
    // göz bebeği açılır, içine çekilirsin
    S.dH = 1.9; merkez = true;
    await bekle(1200);
    Ses.dus();
    if (azalt) { S.fH = 0; await bekle(1500); }
    else {
      zoomHiz = 0.55; S.zoomH = 3.2; await bekle(1600);
      zoomHiz = 1.1; S.zoomH = 16; S.fH = 0.0; await bekle(2400);
    }
    document.body.classList.add("dustu");
    await bekle(1200);
    bozukYayin();
  };

  // adres bir odanın anahtarıysa kasa odayı kurar; değilse giriş başlar
  var giris = function () {
    if (resim.complete && resim.naturalWidth) basla();
    else { resim.addEventListener("load", basla, { once: true }); resim.addEventListener("error", basla, { once: true }); }
  };
  if (window.KASA) window.KASA.karar.then(function (oda) { if (!oda) giris(); }, giris); else giris();
})();
