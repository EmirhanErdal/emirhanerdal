// Her nokta saniyede 7,5 kez aynı iki renk arasında gidip gelir: biri çok az daha mavi, öteki çok az daha sarı bir beyaz.
// Yazı ile zemin ters sırada, yani zaman ortalaması her noktada aynı ve göz düz beyaz görür. 7,5 Hz: 100 Hz'lik oda
// ışığı 30 karelik kamerada 10 Hz gibi görünür, ondan uzak durmak için; 60, 75 ve 120 Hz ekranda da tam kareye bölünür.
(function () {
  "use strict";
  var HZ = 7.5, YAZI = ["ben", "Emirhan"];
  var MAVI = 0xfffffffe, SARI = 0xfff5ffff; // ABGR: (254,255,255) ve (255,255,245)
  var tuval = document.getElementById("t"), c = tuval.getContext("2d", { alpha: false });
  var w = 0, h = 0, kareler = null, son = -1, sayac = 0;

  function parca(en, boy) { var t = document.createElement("canvas"); t.width = en; t.height = boy; return t; }
  function hazirla() {
    if (!w || !h) return;
    tuval.width = w; tuval.height = h;
    var m = parca(w, h).getContext("2d", { willReadFrequently: true });
    var boy = function (p) { m.font = "900 " + p + "px 'Segoe UI Black', 'Arial Black', system-ui, sans-serif"; };
    boy(100);
    var en = Math.max.apply(null, YAZI.map(function (s) { return m.measureText(s).width; })) / 100;
    var p = Math.min(w * 0.84 / en, h * 0.8 / YAZI.length / 1.1); boy(p);
    m.textAlign = "center"; m.textBaseline = "middle";
    YAZI.forEach(function (s, i) { m.fillText(s, w / 2, h / 2 + (i - (YAZI.length - 1) / 2) * p * 1.1); });
    var d = m.getImageData(0, 0, w, h).data;
    kareler = [true, false].map(function (k) {
      var im = new ImageData(w, h), q = new Uint32Array(im.data.buffer);
      for (var i = 0; i < q.length; i++) q[i] = (d[i * 4 + 3] > 127) === k ? MAVI : SARI; // ara renk yok, kenar da belli olmaz
      var t = parca(w, h); t.getContext("2d").putImageData(im, 0, 0); return t;
    });
    son = -1;
  }
  function kare() {
    requestAnimationFrame(kare);
    var k = Math.floor(performance.now() * HZ * 2 / 1000) % 2;
    if (kareler && k !== son) { son = k; c.drawImage(kareler[k], 0, 0); }
  }
  var olcer = new ResizeObserver(function (l) {
    var k = l[0].devicePixelContentBoxSize && l[0].devicePixelContentBoxSize[0];
    w = k ? k.inlineSize : Math.round(innerWidth * devicePixelRatio); h = k ? k.blockSize : Math.round(innerHeight * devicePixelRatio);
    hazirla();
  });
  try { olcer.observe(tuval, { box: "device-pixel-content-box" }); } catch (e) { olcer.observe(tuval); }

  // Kare kod 15 saniye durur, sonra sayfa boşalır; tıklayınca ya da bir tuşa basınca geri gelir
  function ac() { document.body.classList.add("acik"); clearTimeout(sayac); sayac = setTimeout(kapat, 15000); }
  function kapat() { clearTimeout(sayac); document.body.classList.remove("acik"); }
  function degis() { if (document.body.classList.contains("acik")) kapat(); else ac(); }
  addEventListener("click", degis);
  addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") degis(); });
  ac(); kare();
})();
