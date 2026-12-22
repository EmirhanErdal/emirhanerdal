// Kamera görüntüsündeki mavi/sarı farkında yalnız 7,5 Hz'lik değişimi toplar (I/Q), çıkan yazıyı görüntünün üstüne çizer.
(() => {
"use strict";
const $ = (i) => document.getElementById(i), v = $("v"), u = $("u"), soz = $("soz");
const HZ = 7.5, KONTROL = 5.6, TAU = 1, KUTU = 4; // KONTROL: sinyal olmayan frekans, gürültüyü ölçmek için
let say = 0, gw, gh, n, oku, I, Q, KI, KQ, ort, basla, onceki = 0, isaret = 1, guven = 0;
function kur() {
  const k = 480 / Math.min(v.videoWidth, v.videoHeight); gw = Math.floor(v.videoWidth * k / KUTU); gh = Math.floor(v.videoHeight * k / KUTU); n = gw * gh;
  const o = document.createElement("canvas"); o.width = gw * KUTU; o.height = gh * KUTU; oku = o.getContext("2d", { willReadFrequently: true });
  [I, Q, KI, KQ, ort] = Array.from({ length: 5 }, () => new Float32Array(n)); u.width = gw * 4; u.height = gh * 4; basla = 0;
}
const yumusat = (a, r) => { // iki yönde kutu ortalaması
  const b = new Float32Array(n), d = new Float32Array(n);
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { let s = 0, m = 0; for (let i = Math.max(0, x - r); i <= Math.min(gw - 1, x + r); i++) { s += a[y * gw + i]; m++; } b[y * gw + x] = s / m; }
  for (let x = 0; x < gw; x++) for (let y = 0; y < gh; y++) { let s = 0, m = 0; for (let i = Math.max(0, y - r); i <= Math.min(gh - 1, y + r); i++) { s += b[i * gw + x]; m++; } d[y * gw + x] = s / m; }
  return d;
};

function kare(simdi, bilgi) {
  v.requestVideoFrameCallback(kare);
  if (!gw || Math.abs(gw / gh - v.videoWidth / v.videoHeight) > 0.05) kur();
  const t = (bilgi.captureTime ?? simdi) / 1000, dt = Math.min(0.2, Math.max(0.001, t - onceki)); onceki = t; if (!basla) basla = t;
  oku.drawImage(v, 0, 0, gw * KUTU, gh * KUTU); const p = oku.getImageData(0, 0, gw * KUTU, gh * KUTU).data, en = gw * KUTU;
  const a = Math.exp(-dt / TAU), a2 = Math.exp(-dt / 0.25), c = Math.cos(2 * Math.PI * HZ * t), s = Math.sin(2 * Math.PI * HZ * t), kc = Math.cos(2 * Math.PI * KONTROL * t), ks = Math.sin(2 * Math.PI * KONTROL * t);
  for (let y = 0, i = 0; y < gh; y++) for (let x = 0; x < gw; x++, i++) {
    let f = 0; for (let j = 0; j < KUTU; j++) { let q = ((y * KUTU + j) * en + x * KUTU) * 4; for (let k = 0; k < KUTU; k++, q += 4) f += p[q + 2] - (p[q] + p[q + 1]) / 2; }
    f /= KUTU * KUTU; ort[i] = say ? ort[i] * a2 + f * (1 - a2) : f; f -= ort[i];
    I[i] = I[i] * a + f * c * (1 - a); Q[i] = Q[i] * a + f * s * (1 - a); KI[i] = KI[i] * a + f * kc * (1 - a); KQ[i] = KQ[i] * a + f * ks * (1 - a);
  }
  if (++say % 4 === 0 && t - basla > 0.8) ciz();
}
function ciz() {
  const i1 = yumusat(I, 1), q1 = yumusat(Q, 1), k1 = yumusat(KI, 1), k2 = yumusat(KQ, 1);
  let xx = 0, yy = 0, xy = 0, g = 0; for (let i = 0; i < n; i++) { xx += i1[i] ** 2; yy += q1[i] ** 2; xy += i1[i] * q1[i]; g += k1[i] ** 2 + k2[i] ** 2; }
  const aci = Math.atan2(2 * xy, xx - yy) / 2, C = Math.cos(aci), S = Math.sin(aci), guc = Math.sqrt((xx + yy) / n), gurultu = Math.sqrt(g / n);
  guven = guc / gurultu;
  const x = u.getContext("2d"); x.clearRect(0, 0, u.width, u.height);
  if (guven < 3 || guc < 0.2) { // sinyal yokken gürültüden yazı uydurmasın
    const sure = onceki - basla;
    soz.textContent = sure < 8 ? "Boş ekrana tut ve sabit dur." : `Beyaz ekran görüntüyü doldursun, sabit dur. (${(say / sure).toFixed(0)}·${guc.toFixed(2)}·${guven.toFixed(1)})`;
    return;
  }
  // yön: sinyal taşıyan alanın çoğu zemindir, yazı azınlıkta kalan işarettir
  let art = 0, eks = 0; const z = new Float32Array(n); for (let i = 0; i < n; i++) { z[i] = i1[i] * C + q1[i] * S; if (Math.abs(z[i]) > guc * 0.6) z[i] > 0 ? art++ : eks++; }
  isaret = art > eks ? -1 : 1;
  const k = document.createElement("canvas"); k.width = gw; k.height = gh; const im = new ImageData(gw, gh);
  for (let i = 0; i < n; i++) im.data[i * 4 + 3] = 255 / (1 + Math.exp(-(z[i] * isaret / guc - 0.25) * 7));
  k.getContext("2d").putImageData(im, 0, 0); x.imageSmoothingQuality = "high"; x.drawImage(k, 0, 0, u.width, u.height); soz.textContent = "";
}
async function kamera() {
  $("ac").hidden = true;
  try {
    v.srcObject = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
    await v.play(); soz.textContent = "Boş ekrana tut ve sabit dur."; v.requestVideoFrameCallback(kare);
  } catch (e) {
    $("ac").hidden = false;
    soz.textContent = e.name === "NotAllowedError" ? "Yazıyı görmek için kameraya izin ver." : "Kamera açılamadı. Sayfayı Safari'de açıp yeniden dene.";
  }
}
$("ac").onclick = kamera;
kamera();
})();
