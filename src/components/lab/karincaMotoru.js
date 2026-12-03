// karincaMotoru.js — A.N.T.S (Perabayt) karınca çizim motoru. A.N.T.S uygulamasındaki
// web/karinca_cizim.js dosyasından AYNEN alındı (Pera motoru: gerçek anatomi, tripod yürüyüş,
// dünya uzayında sabit ayaklar, erişim sınırlı bacaklar, dirsekli antenler).
// Sitedeki bütün karıncalar bu motorla çizilir; eski elips karıncalar kaldırıldı.
// Güncellerken kaynağı A.N.T.S deposundan kopyala, burada elle değiştirme.
/* eslint-disable */

// karinca_cizim.js — Pera'nın karınca motorundan taşınan ÇİZİM katmanı
// (anatomi sprite'ı, tripod bacak mekaniği, gövde çizimi). Davranış A.N.T.S'e ait.

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
// Sabit "rastgele": aynı sayı için hep aynı 0-1 değeri. Gruplar her karede
// aynı yerde dursun diye gerekiyor (Math.random olsa titrerlerdi).
const _oran = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const lerpAci = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

// ---- Renk paletleri (akan gradyan) ----
// SİYAH KARINCA. Tek düz siyah yerine üç kademeli koyu
// gradyan: gövde boyunca hafif bir ton kayması kalıyor, yoksa karıncalar
// yapıştırma gibi duruyor. Gerçek karınca da tam siyah değil, koyu kahve-siyah.
const K_GRADYAN = ["#0e0e10", "#1d1d1f", "#2b2b30"];
// GECEDE SİYAH OLAMAZ: koyu zeminde siyah karınca kaybolur, yalnızca
// ışık vurgusu kalır (büyütülmüş görüntüde ölçüldü — karınca değil üç nokta
// görünüyordu). Gece karıncası "aydan aydınlanmış siyah": kömür grisi gövde,
// açık kontur. Renk yok, yani hâlâ siyah karınca hissi var.
const K_GECE = ["#44454a", "#53555b", "#63656c"];
// DURUM ARTIK RENKLE DEĞİL, TONLA anlatılıyor. Karıncalar siyah olduğu için
// zeytine/kehribara atlamak "siyah karınca" kararını bozuyordu. İşlerken
// gövdeye çok hafif sıcak bir kül tonu geliyor (kehribar değil, ısınmış siyah);
// dinlerken karıncalar bir tık AÇILIYOR, yani uyanmış gibi görünüyorlar.
// Durumu ayrıca rozet, kenar ışığı ve davranış (gruplaşma) söylüyor.
const K_AMBER = ["#241a12", "#35271b", "#463526"];
// Dinlerken: aynı siyah, bir tık açılmış. Koloni tempoyu değiştirmiyor
// (telaşlı koşuşturma yerine) — tepkiyi TON veriyor.
const K_DINLE = ["#26262b", "#333339", "#414149"];
const K_DINLE_GECE = ["#5a5c64", "#6a6d76", "#7b7e88"];
const K_BEYAZ = ["#ffffff", "#ffe4e6", "#ffffff"];
const K_SIYAH = ["#111827", "#000000", "#2b2b2b"];

function hexRgb(hex) {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function karistir(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t),
          Math.round(a[1] + (b[1] - a[1]) * t),
          Math.round(a[2] + (b[2] - a[2]) * t)];
}
const rgbYazi = (c) => `rgb(${c[0]},${c[1]},${c[2]})`;
const rgbaYazi = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

// Gradyan üzerinde t (0-1) konumundaki renk. Sprite önbelleği şişmesin diye
// 12 kademeye yuvarlanır: göz farkı görmez, bellek yarıya iner.
function gradyanRengi(palet, t) {
  const n = palet.length;
  const k = Math.round((((t % 1) + 1) % 1) * 12) / 12;
  const seg = k * n;
  const i = Math.floor(seg) % n;
  const f = seg - Math.floor(seg);
  return karistir(hexRgb(palet[i]), hexRgb(palet[(i + 1) % n]), f);
}

// ============================================================
//  Gövde sprite'ı — perabayt.com'daki antSprite.js'ten taşındı.
//  Neden sprite: gövdenin gölgeli/parlak çizimi pahalı. Renk başına bir kez
//  çizip önbelleğe alıyoruz; 80 karınca için her karede yeniden çizmek yerine
//  hazır resmi basıyoruz.
// ============================================================
const _spriteler = new Map();
const BEYAZ_RGB = [255, 255, 255];
const ISIK_X = -0.5, ISIK_Y = -0.78;      // ışık yönü (sol üst)

function _bolum(g, cx, cy, rx, ry, taban, kenar) {
  const hx = cx + ISIK_X * rx * 0.5, hy = cy + ISIK_Y * ry * 0.5;
  const gr = g.createRadialGradient(hx, hy, 0.2, cx, cy, Math.max(rx, ry) * 1.3);
  gr.addColorStop(0, rgbYazi(karistir(taban, BEYAZ_RGB, 0.55)));
  gr.addColorStop(0.42, rgbYazi(taban));
  gr.addColorStop(0.82, rgbYazi(karistir(taban, kenar, 0.6)));
  gr.addColorStop(1, rgbYazi(karistir(taban, kenar, 0.92)));
  g.fillStyle = gr;
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.fill();
  g.lineWidth = 0.18;
  g.strokeStyle = rgbaYazi(karistir(taban, kenar, 0.95), 0.5);
  g.stroke();
  g.beginPath(); g.ellipse(hx, hy, rx * 0.26, ry * 0.26, 0, 0, TAU);
  g.fillStyle = rgbaYazi(BEYAZ_RGB, 0.45); g.fill();
}

// Karın (gaster) çizgileri: gerçek karıncanın karnındaki halkalar. Bunlar
// olmadan karın "boncuk" gibi duruyor; halkalar böcek hissini veriyor.
function _halkalar(g, cx, cy, rx, ry, taban, kenar) {
  g.save();
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, TAU); g.clip();
  for (let bx = cx - rx * 0.45; bx < cx + rx * 0.8; bx += rx * 0.32) {
    g.strokeStyle = rgbaYazi(karistir(taban, kenar, 0.75), 0.35);
    g.lineWidth = 0.2;
    g.beginPath();
    g.moveTo(bx, cy - ry);
    g.quadraticCurveTo(bx + 0.45, cy, bx, cy + ry);
    g.stroke();
  }
  g.restore();
}

// GERÇEK KARINCA ANATOMİSİ (yerel birim: +x ileri, karınca boyu ~22 birim)
//  - Baş: arkası geniş, önü daralan; yanlarda petek gözler, önde çeneler.
//  - Göğüs (mesosoma): hafif kamburlu iki parça; ALTI BACAĞIN TAMAMI buradan
//    çıkar — karıncanın ayırt edici özelliği bu.
//  - Petiol: göğüs ile karın arasındaki İNCE BEL + üstündeki küçük düğüm.
//    Karıncayı böcekten ayıran en belirgin işaret budur.
//  - Karın (gaster): iri, arkaya doğru sivrilen damla; üstünde halkalar.
function govdeSprite(taban, kenar) {
  const anahtar = taban.join(",") + "|" + kenar.join(",");
  const hazir = _spriteler.get(anahtar);
  if (hazir) return hazir;
  const X0 = -13, Y0 = -8, GEN = 26, YUK = 16, U = 10;   // U: sprite çözünürlüğü
  const cv = document.createElement("canvas");
  cv.width = GEN * U; cv.height = YUK * U;
  const g = cv.getContext("2d");
  g.translate(-X0 * U, -Y0 * U);
  g.scale(U, U);
  g.lineJoin = "round"; g.lineCap = "round";

  const koyu = karistir(taban, kenar, 0.85);

  // 1) Karnın arkaya sivrilen ucu (damla şekli için gövdeden önce)
  g.fillStyle = rgbYazi(karistir(taban, kenar, 0.5));
  g.beginPath();
  g.moveTo(-7, -2.2); g.quadraticCurveTo(-12.4, 0, -7, 2.2); g.closePath(); g.fill();

  // 2) İnce bel: göğüsle karnı bağlayan sap
  g.strokeStyle = rgbYazi(koyu);
  g.lineWidth = 0.9;
  g.beginPath(); g.moveTo(-1.6, 0); g.lineTo(-4.2, 0); g.stroke();

  // 3) Karın (gaster) + halkalar
  _bolum(g, -7.4, 0, 4.3, 3.25, taban, kenar);
  _halkalar(g, -7.4, 0, 4.3, 3.25, taban, kenar);

  // 4) Petiol düğümü (belin üstündeki tümsek)
  _bolum(g, -3.4, 0, 1.05, 0.95, taban, kenar);

  // 5) Göğüs: arka parça (propodeum) + kamburlu ön parça (pronotum)
  _bolum(g, -0.7, 0, 2.1, 1.75, taban, kenar);
  _bolum(g, 2.1, -0.15, 2.4, 2.0, taban, kenar);

  // 6) Baş: arkası geniş, önü hafif daralan yuvarlak üçgen
  g.save();
  const bg = g.createRadialGradient(6.2, -0.9, 0.2, 6.6, 0, 3.6);
  bg.addColorStop(0, rgbYazi(karistir(taban, BEYAZ_RGB, 0.5)));
  bg.addColorStop(0.45, rgbYazi(taban));
  bg.addColorStop(1, rgbYazi(karistir(taban, kenar, 0.9)));
  g.fillStyle = bg;
  // Baş bilinçli olarak İRİ: gerçek karıncada baş neredeyse karın kadar
  // geniştir; küçük çizilince kafası kaybolup böcek gibi duruyordu.
  g.beginPath();
  g.moveTo(4.3, -2.95);
  g.quadraticCurveTo(8.4, -2.9, 9.4, -1.3);    // sol üst -> ön köşe
  g.quadraticCurveTo(10.1, 0, 9.4, 1.3);       // ön (ağız bölgesi)
  g.quadraticCurveTo(8.4, 2.9, 4.3, 2.95);     // ön -> sağ alt
  g.quadraticCurveTo(3.2, 0, 4.3, -2.95);      // arka kenar (ense)
  g.closePath(); g.fill();
  g.lineWidth = 0.16; g.strokeStyle = rgbaYazi(koyu, 0.5); g.stroke();
  g.restore();

  // 7) Çeneler (mandibula): önde birbirine bakan iki kıskaç
  g.strokeStyle = rgbYazi(koyu);
  g.lineWidth = 0.42;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(9.4, s * 1.0);
    g.quadraticCurveTo(11.2, s * 1.75, 11.7, s * 0.35);   // içe kıvrılan kıskaç
    g.stroke();
  }

  // 8) Petek gözler: başın yanlarında, çevresi açık halkalı (koyu kafada
  // kaybolmasın) ve üstünde ışık noktası
  for (const s of [-1, 1]) {
    g.fillStyle = rgbaYazi(karistir(taban, BEYAZ_RGB, 0.35), 0.55);
    g.beginPath(); g.ellipse(6.9, s * 1.95, 1.25, 1.02, s * 0.25, 0, TAU); g.fill();
    g.fillStyle = rgbYazi(karistir(koyu, [0, 0, 0], 0.45));
    g.beginPath(); g.ellipse(6.9, s * 1.95, 0.95, 0.75, s * 0.25, 0, TAU); g.fill();
    g.fillStyle = rgbaYazi(BEYAZ_RGB, 0.6);
    g.beginPath(); g.arc(6.6, s * 2.1 - 0.3, 0.26, 0, TAU); g.fill();
  }

  const spr = { tuval: cv, x0: X0, y0: Y0, gen: GEN, yuk: YUK };
  _spriteler.set(anahtar, spr);
  return spr;
}

// Yumuşak gölge (temas hissi) — bir kez üretilir.
function golgeSprite() {
  const cv = document.createElement("canvas");
  cv.width = 64; cv.height = 64;
  const g = cv.getContext("2d");
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(0,0,0,0.9)");
  gr.addColorStop(0.5, "rgba(0,0,0,0.3)");
  gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return cv;
}

// ============================================================
//  Bacaklar: tripod yürüyüş, ayaklar dünya uzayında sabit
// ============================================================
// Kalçalar: ALTISI DA GÖĞÜSTEN çıkar (x ≈ -1.5..3). Eskiden bacaklar gövde
// boyunca dağılmıştı; karınca değil böcek karikatürü gibi duruyordu.
// Sıra: ön-sol, orta-sol, arka-sol, ön-sağ, orta-sağ, arka-sağ.
const KALCA = [[3.0, 1.7], [0.8, 2.0], [-1.3, 1.7],
               [3.0, -1.7], [0.8, -2.0], [-1.3, -1.7]];
// Nötr ayak yerleri: ön bacaklar ÖNE, orta bacaklar YANA, arka bacaklar ARKAYA
// açılır — gerçek karıncanın duruşu bu.
const DINLENME = [[8.6, 4.6], [0.6, 7.0], [-7.6, 5.2],
                  [8.6, -4.6], [0.6, -7.0], [-7.6, -5.2]];
// Tripod: ön-sol + arka-sol + orta-sağ birlikte basar, diğer üçü havada.
const BACAK_GRUBU = [0, 1, 0, 1, 0, 1];

// AZAMİ ERİŞİM: her bacağın kalçadan dinlenme noktasına olan doğal uzunluğu.
// NEDEN GEREK: ayaklar DÜNYA uzayında sabit duruyor,
// gövde uzaklaşınca uyluk-diz-bilek zinciri sınırsız uzuyordu ve karınca
// örümceğe dönüyordu. Gerçek bacak uzayamaz — belli bir noktada tamamen
// gerilir ve o kadar. Buradaki sayı o sınır: doğal uzunluk x 1,18.
const ERISIM = KALCA.map((kalca, i) => Math.hypot(
  DINLENME[i][0] - kalca[0], DINLENME[i][1] - kalca[1]) * 1.18);

function ayaklariGuncelle(k) {
  const s = k.olcek, cosA = Math.cos(k.aci), sinA = Math.sin(k.aci);
  const dunyaya = (lx, ly) => ({
    x: k.x + (lx * cosA - ly * sinA) * s,
    y: k.y + (lx * sinA + ly * cosA) * s,
  });
  if (!k.ayaklar) {
    k.ayaklar = KALCA.map((_, i) => {
      const n = dunyaya(DINLENME[i][0], DINLENME[i][1]);
      return { x: n.x, y: n.y, hal: "basili", t: 0, bx: 0, by: 0, hx: 0, hy: 0 };
    });
  }
  // KOŞU DURUŞU: karınca hızlıysa (formasyona yetişirken 7 px/kare) yere
  // basan ayak mekaniği bırakılır ve ayaklar her karede gövdenin yanına
  // hizalanır. Neden: gövde ayaktan hızlı gidince bacaklar arkada uzun ince
  // izler bırakıyordu (ekran görüntüsünde görüldü) — koşan böcekte bacaklar
  // zaten gövdeyle birlikte gider.
  if (k.hiz > 3) {
    for (let i = 0; i < 6; i++) {
      const n = dunyaya(DINLENME[i][0] + Math.sin(k.adim + i) * 1.6, DINLENME[i][1]);
      k.ayaklar[i].x = n.x; k.ayaklar[i].y = n.y;
      k.ayaklar[i].hal = "basili";
    }
    return;
  }
  // ADIM ve KOPMA küçültüldü: 7/16 iken ayak gövdeden 6-7 piksel geride
  // kalabiliyordu ve 9 piksellik karıncada bu bacağı iki katına çıkarıyordu
  // (karınca örümcek gibi duruyordu). Erken adım = kısa bacak.
  const ADIM = s * 4.4;        // ayak bu kadar geride kalınca adım atar
  const KOPMA = s * 8.5;       // bundan fazla geride kalırsa ayak ışınlanır
  const yuruyor = k.hiz > 0.06;
  const havada = [0, 0];
  for (let i = 0; i < 6; i++) if (k.ayaklar[i].hal === "havada") havada[BACAK_GRUBU[i]]++;
  for (let i = 0; i < 6; i++) {
    const a = k.ayaklar[i];
    const n = dunyaya(DINLENME[i][0], DINLENME[i][1]);
    if (a.hal === "havada") {
      a.t += 1 / 6;
      const e = a.t < 0.5 ? 2 * a.t * a.t : 1 - Math.pow(-2 * a.t + 2, 2) / 2;
      a.x = a.bx + (a.hx - a.bx) * e;
      a.y = a.by + (a.hy - a.by) * e;
      if (a.t >= 1) { a.hal = "basili"; a.x = a.hx; a.y = a.hy; }
    } else {
      const d = Math.hypot(n.x - a.x, n.y - a.y);
      if (d > KOPMA) { a.x = n.x; a.y = n.y; }
      else if (yuruyor && d > ADIM && havada[1 - BACAK_GRUBU[i]] === 0) {
        a.bx = a.x; a.by = a.y;
        a.hx = n.x + cosA * ADIM * 0.5;
        a.hy = n.y + sinA * ADIM * 0.5;
        a.t = 0; a.hal = "havada";
        havada[BACAK_GRUBU[i]]++;
      }
    }
  }
}

function bacaklariCiz(c, k, cizgi, detay, kat = 1) {
  if (!k.ayaklar) return;
  const s = k.olcek, cosA = Math.cos(k.aci), sinA = Math.sin(k.aci);
  const dunyaya = (lx, ly) => ({
    x: k.x + (lx * cosA - ly * sinA) * s,
    y: k.y + (lx * sinA + ly * cosA) * s,
  });
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = cizgi;
  // Bacaklar ÜÇ yol halinde çizilir: uyluk (kalın), baldır (ince), tarsus
  // (en ince ayak ucu). Neden yol birleştirme: her bacak için ayrı stroke()
  // çağırmak 80 karıncada karede ~960 çizim demekti, CPU'yu yiyordu.
  // Kalınlıklar bilinçli olarak İNCE: gerçek karıncanın bacağı gövde boyunun
  // yüzde biri kadardır; kalın çizince yıldız/örümcek gibi duruyordu (denendi).
  // Kalınlık NEDEN doğrusal değil: gerçek karıncada bacak, gövde boyunun
  // ~%1'i kadar incedir. Uygulamada karınca ~9 piksel olduğu için o oran
  // çizilemez (0,1 piksel). Bu yüzden "büyükte gerçek oran, küçükte görünür
  // en ince çizgi" formülü: max(taban, s * kat).
  const dizler = [], bilekler = [], uclar = [];
  c.lineWidth = Math.max(0.55, s * 0.6) * kat;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = k.ayaklar[i];
    const kalca = dunyaya(KALCA[i][0], KALCA[i][1]);
    // ERİŞİM SINIRI: ayak dünyada nerede olursa olsun, ÇİZİLEN uç kalçadan
    // en fazla bacak boyu kadar uzakta olabilir. Bacak tam gerilir ve orada
    // durur; sınırsız uzayıp örümcek bacağına dönmez.
    let ux = a.x, uy = a.y;
    const ex = ux - kalca.x, ey = uy - kalca.y;
    const uzak = Math.hypot(ex, ey);
    const azami = ERISIM[i] * s;
    if (uzak > azami && uzak > 0.001) {
      ux = kalca.x + (ex / uzak) * azami;
      uy = kalca.y + (ey / uzak) * azami;
    }
    uclar.push(ux, uy);
    const yan = KALCA[i][1] >= 0 ? 1 : -1;
    const kalkis = a.hal === "havada" ? 1.8 : 1.0;   // adım atan bacak daha bükülür
    const buk = s * 1.3 * kalkis;      // diz belirgin olsun: bacak zikzak yapsın
    const dx = (kalca.x + ux) / 2 - sinA * yan * buk;
    const dy = (kalca.y + uy) / 2 + cosA * yan * buk;
    dizler.push(dx, dy);
    bilekler.push(dx + (ux - dx) * 0.72, dy + (uy - dy) * 0.72);
    c.moveTo(kalca.x, kalca.y); c.lineTo(dx, dy);
  }
  c.stroke();
  c.lineWidth = Math.max(0.45, s * 0.42) * kat;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.moveTo(dizler[i * 2], dizler[i * 2 + 1]);
    c.lineTo(bilekler[i * 2], bilekler[i * 2 + 1]);
  }
  c.stroke();
  c.lineWidth = Math.max(0.35, s * 0.3) * kat;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    c.moveTo(bilekler[i * 2], bilekler[i * 2 + 1]);
    // Gerçek ayak değil, ERİŞİMLE SINIRLANMIŞ uç çizilir
    c.lineTo(uclar[i * 2], uclar[i * 2 + 1]);
  }
  c.stroke();
  if (detay) {                                       // diz eklemleri (tek yol)
    c.fillStyle = cizgi;
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const r = Math.max(0.4, s * 0.45);
      c.moveTo(dizler[i * 2] + r, dizler[i * 2 + 1]);
      c.arc(dizler[i * 2], dizler[i * 2 + 1], r, 0, TAU);
    }
    c.fill();
  }
}

function govdeCiz(c, k, taban, kenar, yukVar) {
  const sq = Math.sin(k.adim) * 0.06;                // adım sıkışması
  c.save();
  c.translate(k.x, k.y);
  c.rotate(k.aci);
  c.scale(k.olcek * (1 + sq), k.olcek * (1 - sq));
  const spr = govdeSprite(taban, kenar);
  c.drawImage(spr.tuval, spr.x0, spr.y0, spr.gen, spr.yuk);
  // Antenler: başın önünden çıkan DİRSEKLİ çift (dip kısmı = scape, sonrası
  // funiculus), uçlarında hafif topuz. Sürekli süpürerek yoklarlar;
  // selamlaşırken telaşlanır. Karıncayı karınca yapan detaylardan biri.
  const sup = Math.sin(k.adim * 0.55 + k.faz) * 1.2
            + (k.selam > 0 ? Math.sin(k.adim * 3) * 1.5 : 0);
  c.strokeStyle = rgbYazi(kenar);
  c.lineWidth = 0.85; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  c.moveTo(8.2, 1.1); c.lineTo(10.4, 2.6); c.lineTo(13.2, 3.6 + sup);
  c.moveTo(8.2, -1.1); c.lineTo(10.4, -2.6); c.lineTo(13.2, -3.6 - sup);
  c.stroke();
  c.fillStyle = rgbYazi(kenar);
  c.beginPath();
  c.arc(13.2, 3.6 + sup, 0.55, 0, TAU);
  c.moveTo(13.75, -3.6 - sup);
  c.arc(13.2, -3.6 - sup, 0.55, 0, TAU);
  c.fill();
  if (yukVar) {                                      // çenesinde taşıdığı kırıntı
    c.fillStyle = "rgba(92,110,20,0.95)";
    c.beginPath(); c.arc(11.6, 0, 1.7, 0, TAU); c.fill();
  }
  c.restore();
}

// ============================================================
//  Site sürücüsü: bileşenin kendi karınca nesnesini (x, y, açı, ölçek)
//  motorun karıncasına çevirir. Hız, adım ve ayak mekaniği her karede
//  konum farkından hesaplanır; bileşenin hareket mantığı değişmez.
// ============================================================
const PALET_ONBELLEK = new Map();
function paletAl(renk) {
  if (!renk || renk === "siyah") return K_GRADYAN;
  if (renk === "gece") return K_GECE;
  // Renk geçişli (gradyan) karıncalarda renk her karede biraz değişir: kanal başına 8'lik
  // adıma yuvarlanır, yoksa gövde önbelleği sınırsız büyürdü
  const taban = renkCoz(renk).map((v) => Math.min(255, Math.round(v / 8) * 8));
  const anahtar = taban.join(",");
  const hazir = PALET_ONBELLEK.get(anahtar);
  if (hazir) return hazir;
  const onaltili = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  const p = [onaltili(karistir(taban, [0, 0, 0], 0.35)), onaltili(taban), onaltili(karistir(taban, BEYAZ_RGB, 0.12))];
  PALET_ONBELLEK.set(anahtar, p);
  return p;
}
function renkCoz(c) {
  if (typeof c !== "string") return [30, 30, 32];
  if (c[0] === "#") {
    let h = c.slice(1);
    if (h.length === 3) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const m = c.match(/(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/);
  return m ? [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])] : [30, 30, 32];
}
let _golge = null;

/**
 * Sitedeki renkli karıncalar için makine karınca paleti. Biçim A.N.T.S'in makine karıncası
 * (zırhlı baş/göğüs, dikişli karın, eklemli bacak, göz bandı, anten ışığı); RENK karıncanın
 * kendi rengi: bütün parçalar o rengin açık ve koyu tonlarından türetilir.
 * @param {number[]} taban  [r,g,b], 8'lik adıma yuvarlanmış
 * @param {boolean} koyuZemin  gece paleti (koyu zeminde açık kenar, yoksa koyu kenar)
 */
function tekRenkPalet(taban, koyuZemin) {
  const SIYAH = [0, 0, 0];
  const acik = (t) => karistir(taban, BEYAZ_RGB, t), koyu = (t) => karistir(taban, SIYAH, t);
  // Çok açık renkte (beyaz karınca) koyuya doğru, çok koyu renkte (siyah karınca) açığa doğru ayrım yapılır
  const parlaklik = (taban[0] * 0.299 + taban[1] * 0.587 + taban[2] * 0.114) / 255;
  const isik = parlaklik > 0.85 ? taban : acik(parlaklik < 0.2 ? 0.3 : 0.4);
  const kenar = parlaklik > 0.85 ? koyu(0.45) : koyu(parlaklik < 0.2 ? 0.2 : 0.55);
  const karinTaban = parlaklik > 0.85 ? koyu(0.08) : parlaklik < 0.2 ? acik(0.06) : koyu(0.12);
  const metalTaban = parlaklik > 0.85 ? koyu(0.25) : parlaklik < 0.2 ? acik(0.18) : koyu(0.3);
  const bacak = koyuZemin ? acik(0.2) : (parlaklik < 0.2 ? taban : koyu(0.35));
  return {
    zirh: [isik, taban, kenar],
    karin: [acik(0.3), karinTaban, koyu(0.5)],
    metal: [acik(0.55), metalTaban, koyu(0.55)],
    goz: parlaklik > 0.85 ? koyu(0.35) : acik(0.72),
    led: parlaklik > 0.85 ? koyu(0.3) : acik(0.5),
    bacak: rgbaYazi(bacak, 0.95),
    eklem: rgbaYazi(parlaklik > 0.85 ? koyu(0.2) : acik(parlaklik < 0.2 ? 0.35 : 0.45), 1),
  };
}
const _tekRenkPaletler = new Map();
function tekRenkAl(renk, koyuZemin) {
  const taban = renk.map((v) => Math.min(255, Math.round(v / 8) * 8));
  const anahtar = "tek|" + taban.join(",") + (koyuZemin ? "|g" : "");
  let p = _tekRenkPaletler.get(anahtar);
  if (!p) {
    if (_tekRenkPaletler.size > 96) _tekRenkPaletler.clear();
    p = tekRenkPalet(taban, koyuZemin);
    _tekRenkPaletler.set(anahtar, p);
  }
  return { anahtar, p };
}

/** Sitenin eski karınca ölçeği (gövde ~17 birim) motorun ölçeğine (~22 birim). */
export const OLCEK_UYUMU = 0.8;

/**
 * Bir karıncayı çizer. `durum` her karınca için KALICI bir nesnedir (bileşenin kendi
 * karınca nesnesi olabilir): motor durumunu onun üstünde (__motor) tutar.
 * @param {CanvasRenderingContext2D} c
 * @param {object} durum   { x, y, aci, olcek } — her karede güncellenir
 * @param {object} [s]     { renk: "#hex" | "siyah" | "gece" | "mekanik" | "mekanik-gece", golge: true, yuk: false, bekle: false, alfa: 1 }
 *   "mekanik": A.N.T.S'in renkli makine karıncası (mavi zırh, turuncu karın, çelik bacak): A.N.T.S sayfası.
 *   Öbür renkler de AYNI makine biçiminde çizilir, yalnızca rengi o karıncanın kendi rengidir.
 */
export function karincaCiz(c, durum, s = {}) {
  const olcek = (durum.olcek ?? 1) * OLCEK_UYUMU;
  let k = durum.__motor;
  if (!k) {
    k = durum.__motor = { x: durum.x, y: durum.y, aci: durum.aci ?? 0, olcek, adim: rnd(0, 10), faz: rnd(0, TAU), hiz: 0, selam: 0, ayaklar: null };
  }
  const yol = Math.hypot(durum.x - k.x, durum.y - k.y);
  if (yol > 60 * olcek + 30) k.ayaklar = null;                // ışınlandı (sayfa değişti, yeniden doğdu): ayaklar yeniden kurulsun
  k.hiz = k.hiz * 0.6 + yol * 0.4;
  k.x = durum.x; k.y = durum.y; k.aci = durum.aci ?? k.aci; k.olcek = olcek;
  k.selam = durum.selam ?? 0;
  k.adim += Math.max(s.bekle ? 0.015 : 0.1, yol * 0.3);
  ayaklariGuncelle(k);

  if (s.renk === "mekanik" || s.renk === "mekanik-gece") {
    const tema = s.renk === "mekanik-gece" ? "gece" : "kagit";
    const alfaM = s.alfa ?? 1, oncekiM = c.globalAlpha;
    if (s.golge !== false) {
      _golge ??= golgeSprite();
      c.globalAlpha = (tema === "gece" ? 0.3 : 0.18) * alfaM;
      c.drawImage(_golge, k.x - 10 * olcek, k.y - 6 * olcek + 1.5, 20 * olcek, 12 * olcek);
    }
    c.globalAlpha = alfaM;
    mekanikBacaklar(c, k, MK_PALET[tema], olcek > 0.6);
    mekanikGovde(c, k, tema, !!s.yuk);
    c.globalAlpha = oncekiM;
    return;
  }
  // Sitenin bütün karıncaları A.N.T.S makine karıncası biçiminde; RENK her karıncanın kendi rengi
  // (siyah, gece grisi, marka yeşili, ürün rengi, renk geçişi) olarak kalır.
  const palet = paletAl(s.renk);
  const gece = s.renk === "gece";
  const renk = gradyanRengi(palet, k.faz / TAU + performance.now() * 0.00012);
  const ozel = tekRenkAl(renk, gece);
  const alfa = s.alfa ?? 1;
  const onceki = c.globalAlpha;
  if (s.golge !== false) {
    _golge ??= golgeSprite();
    c.globalAlpha = 0.16 * alfa;
    c.drawImage(_golge, k.x - 10 * olcek, k.y - 6 * olcek + 1.5, 20 * olcek, 12 * olcek);
  }
  c.globalAlpha = alfa;
  mekanikBacaklar(c, k, ozel.p, olcek > 0.6);
  mekanikGovde(c, k, null, !!s.yuk, ozel);
  c.globalAlpha = onceki;
}

/** Karıncanın ayaklarını sıfırlar (ör. yeniden konumlandırıldığında). */
export function karincaSifirla(durum) { if (durum.__motor) durum.__motor.ayaklar = null; }

// ============================================================
//  MEKANİK KARINCA (A.N.T.S 0.5 tasarımı) — A.N.T.S karinca_cizim.js ile aynı
//  Koloni artık makine: mavi metal zırhlı baş ve göğüs, turuncu enerji
//  karnı, çelik eklemli bacaklar, parlayan göz bandı ve anten ucunda ışık.
//  Anatomi (bacak kalçaları, bel, baş) gerçek karıncadaki yerinde kalır:
//  makine olsa da uzaktan bakınca "karınca" okunmalı.
// ============================================================
const MK_PALET = {
  // gündüz (açık zemin): daha doygun, koyu kenarlı — açık zeminde kaybolmasın
  kagit: {
    zirh: [[124, 176, 255], [37, 99, 235], [12, 42, 120]],     // ışık, taban, kenar
    karin: [[255, 196, 140], [255, 116, 26], [150, 52, 6]],
    metal: [[214, 222, 234], [118, 131, 150], [44, 52, 66]],
    goz: [94, 234, 255], led: [255, 150, 60], bacak: "rgba(58,68,86,.95)", eklem: "rgba(170,182,200,1)",
  },
  // gece (koyu zemin): biraz daha açık zırh ve parlak eklemler — koyuda seçilsin
  gece: {
    zirh: [[150, 196, 255], [56, 122, 255], [16, 50, 140]],
    karin: [[255, 206, 150], [255, 128, 40], [170, 62, 10]],
    metal: [[226, 233, 244], [140, 154, 176], [60, 70, 88]],
    goz: [110, 240, 255], led: [255, 160, 70], bacak: "rgba(150,166,190,.95)", eklem: "rgba(220,230,244,1)",
  },
};
const _mkSpriteler = new Map();

// Metal parça: doğrusal ışık (üstten) + ince parlak kenar = işlenmiş metal hissi
function _metalYol(g, yolCiz, renk, parlak = 0.5) {
  const [isik, taban, kenar] = renk;
  g.save();
  yolCiz(g);
  const b = { y0: -8, y1: 8 };
  const gr = g.createLinearGradient(0, b.y0 * 0.45, 0, b.y1 * 0.45);
  gr.addColorStop(0, rgbYazi(karistir(taban, isik, 0.85)));
  gr.addColorStop(0.35, rgbYazi(taban));
  gr.addColorStop(0.7, rgbYazi(karistir(taban, kenar, 0.45)));
  gr.addColorStop(1, rgbYazi(kenar));
  g.fillStyle = gr; g.fill();
  g.lineWidth = 0.22; g.strokeStyle = rgbaYazi(kenar, 0.9); g.stroke();
  g.clip();
  // parlama şeridi: üst kenara yakın ince ışık
  g.fillStyle = rgbaYazi(isik, parlak);
  g.fillRect(-14, -8, 28, 1.1);
  g.restore();
}

function mekanikSprite(temaAdi, ton = 0, ozel = null) {
  const anahtar = ozel ? ozel.anahtar : temaAdi + "|" + ton;
  const hazir = _mkSpriteler.get(anahtar);
  if (hazir) return hazir;
  const p = ozel ? ozel.p : MK_PALET[temaAdi] || MK_PALET.kagit;
  // Renk geçişli karıncalar çok sayıda ton üretir: önbellek sınırsız büyümesin
  if (_mkSpriteler.size > 96) _mkSpriteler.clear();
  // Her karınca aynı olmasın: zırh mavisi küçük bir ton kaymasıyla üç çeşit
  const kay = (c) => c.map((v, i) => Math.max(0, Math.min(255, v + [ton * 10, ton * 6, -ton * 4][i])));
  const zirh = p.zirh.map(kay);
  const X0 = -13, Y0 = -8, GEN = 27, YUK = 16, U = 12;
  const cv = document.createElement("canvas");
  cv.width = GEN * U; cv.height = YUK * U;
  const g = cv.getContext("2d");
  g.translate(-X0 * U, -Y0 * U); g.scale(U, U);
  g.lineJoin = "round"; g.lineCap = "round";
  const [mIsik, mTaban, mKenar] = p.metal;

  // 1) Karın (gaster): turuncu enerji hücresi — sivri arka uçlu kapsül, zırh dikişleri
  const karinYol = (c) => {
    c.beginPath();
    c.moveTo(-3.6, -2.7);
    c.bezierCurveTo(-7.2, -3.9, -11.2, -2.8, -12.3, 0);
    c.bezierCurveTo(-11.2, 2.8, -7.2, 3.9, -3.6, 2.7);
    c.quadraticCurveTo(-2.9, 0, -3.6, -2.7);
    c.closePath();
  };
  _metalYol(g, karinYol, p.karin, 0.55);
  g.save(); karinYol(g); g.clip();
  g.strokeStyle = rgbaYazi(p.karin[2], 0.75); g.lineWidth = 0.28;
  for (const x of [-5.6, -7.8, -9.9]) {           // segment dikişleri
    g.beginPath(); g.moveTo(x + 0.5, -4); g.quadraticCurveTo(x - 0.35, 0, x + 0.5, 4); g.stroke();
  }
  // karın üstünde ince mavi şerit: zırhla aynı aileden olduğunu söyler
  g.fillStyle = rgbaYazi(zirh[1], 0.9);
  g.fillRect(-11, -0.32, 7.4, 0.64);
  g.restore();

  // 2) Bel (petiol): çelik mil + iki bilezik
  const belYol = (c) => { c.beginPath(); c.roundRect(-4.3, -0.75, 3.1, 1.5, 0.5); };
  _metalYol(g, belYol, p.metal, 0.6);
  for (const x of [-3.7, -1.9]) {
    g.fillStyle = rgbYazi(mKenar);
    g.beginPath(); g.ellipse(x, 0, 0.32, 0.95, 0, 0, TAU); g.fill();
  }

  // 3) Göğüs: iki mavi zırh plakası, aralarında dikiş; kalça yuvaları çelik
  const gogusArka = (c) => { c.beginPath(); c.moveTo(-1.6, -1.6); c.lineTo(0.6, -2.0); c.lineTo(1.1, 0); c.lineTo(0.6, 2.0); c.lineTo(-1.6, 1.6); c.quadraticCurveTo(-2.1, 0, -1.6, -1.6); c.closePath(); };
  const gogusOn = (c) => { c.beginPath(); c.moveTo(0.9, -2.2); c.lineTo(3.6, -2.35); c.quadraticCurveTo(4.8, -1.2, 4.7, 0); c.quadraticCurveTo(4.8, 1.2, 3.6, 2.35); c.lineTo(0.9, 2.2); c.lineTo(0.5, 0); c.closePath(); };
  _metalYol(g, gogusArka, zirh, 0.45);
  _metalYol(g, gogusOn, zirh, 0.5);
  // perçinler
  g.fillStyle = rgbaYazi(zirh[0], 0.9);
  for (const [x, y] of [[2.9, -1.35], [2.9, 1.35], [-0.5, -1.0], [-0.5, 1.0]]) { g.beginPath(); g.arc(x, y, 0.2, 0, TAU); g.fill(); }
  // kalça yuvaları (bacakların çıktığı yer): koyu çelik halkalar
  for (const [x, y] of [[3.0, 1.9], [0.8, 2.1], [-1.3, 1.8], [3.0, -1.9], [0.8, -2.1], [-1.3, -1.8]]) {
    g.fillStyle = rgbYazi(mKenar); g.beginPath(); g.arc(x, y, 0.55, 0, TAU); g.fill();
    g.fillStyle = rgbYazi(mTaban); g.beginPath(); g.arc(x, y, 0.3, 0, TAU); g.fill();
  }

  // 4) Baş: köşeli zırh (altıgenimsi), önde çelik çeneler, göz bandı
  const basYol = (c) => {
    c.beginPath();
    c.moveTo(4.6, -2.6); c.lineTo(7.6, -3.05); c.lineTo(9.6, -1.7); c.lineTo(10.2, 0);
    c.lineTo(9.6, 1.7); c.lineTo(7.6, 3.05); c.lineTo(4.6, 2.6); c.quadraticCurveTo(3.8, 0, 4.6, -2.6);
    c.closePath();
  };
  // çeneler başın altından çıksın diye önce
  g.strokeStyle = rgbYazi(mKenar); g.lineWidth = 0.55;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(9.5, s * 0.95); g.lineTo(10.9, s * 1.25); g.lineTo(11.4, s * 0.35); g.stroke(); }
  g.strokeStyle = rgbYazi(mIsik); g.lineWidth = 0.2;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(9.7, s * 0.92); g.lineTo(10.8, s * 1.15); g.stroke(); }
  _metalYol(g, basYol, zirh, 0.55);
  // alın dikişi
  g.strokeStyle = rgbaYazi(zirh[2], 0.7); g.lineWidth = 0.2;
  g.beginPath(); g.moveTo(6.2, -2.4); g.lineTo(8.6, 0); g.lineTo(6.2, 2.4); g.stroke();
  // göz bandı: iki yanda parlayan kısa şerit (petek göz yerine sensör)
  for (const s of [-1, 1]) {
    g.save();
    g.shadowColor = rgbaYazi(p.goz, 0.9); g.shadowBlur = 1.6;
    g.fillStyle = rgbYazi(p.goz);
    g.beginPath(); g.ellipse(7.5, s * 2.05, 1.25, 0.55, s * 0.28, 0, TAU); g.fill();
    g.restore();
    g.fillStyle = "rgba(255,255,255,.9)";
    g.beginPath(); g.ellipse(7.2, s * 2.1, 0.45, 0.2, s * 0.28, 0, TAU); g.fill();
  }

  const spr = { tuval: cv, x0: X0, y0: Y0, gen: GEN, yuk: YUK, p };
  _mkSpriteler.set(anahtar, spr);
  return spr;
}

/** Mekanik karıncanın bacakları: koyu çelik boru + parlak eklem; büyükte iki katman (metal hissi). */
function mekanikBacaklar(c, k, p, detay) {
  if (!detay) { bacaklariCiz(c, k, p.bacak, false); return; }
  // büyükte: koyu çelik dış + açık çelik iç = işlenmiş metal boru
  bacaklariCiz(c, k, p.bacak, false, 1.55);
  bacaklariCiz(c, k, p.eklem, false, 0.55);
  if (!k.ayaklar) return;
  const s = k.olcek, cosA = Math.cos(k.aci), sinA = Math.sin(k.aci);
  // Diz eklemleri: bacaklariCiz'in hesapladığı dizlerle aynı formül (yeniden hesap, ayrı katman)
  c.fillStyle = p.eklem;
  c.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = k.ayaklar[i];
    const kx = k.x + (KALCA[i][0] * cosA - KALCA[i][1] * sinA) * s;
    const ky = k.y + (KALCA[i][0] * sinA + KALCA[i][1] * cosA) * s;
    let ux = a.x, uy = a.y;
    const ex = ux - kx, ey = uy - ky, uzak = Math.hypot(ex, ey), azami = ERISIM[i] * s;
    if (uzak > azami && uzak > 0.001) { ux = kx + (ex / uzak) * azami; uy = ky + (ey / uzak) * azami; }
    const yan = KALCA[i][1] >= 0 ? 1 : -1;
    const buk = s * 1.3 * (a.hal === "havada" ? 1.8 : 1.0);
    const dx = (kx + ux) / 2 - sinA * yan * buk, dy = (ky + uy) / 2 + cosA * yan * buk;
    const r = Math.max(0.5, s * 0.62);
    c.moveTo(dx + r, dy); c.arc(dx, dy, r, 0, TAU);
  }
  c.fill();
  c.strokeStyle = p.bacak; c.lineWidth = Math.max(0.3, s * 0.22); c.stroke();
}

/** Mekanik gövde + antenler (anten ucunda turuncu ışık). */
function mekanikGovde(c, k, temaAdi, yukVar, ozel = null) {
  // Tek tip: A.N.T.S uygulamasıyla aynı, her karınca aynı tonda
  const spr = mekanikSprite(temaAdi, 0, ozel);
  const sq = Math.sin(k.adim) * 0.04;
  c.save();
  c.translate(k.x, k.y);
  c.rotate(k.aci);
  c.scale(k.olcek * (1 + sq), k.olcek * (1 - sq));
  // antenler önce: başın altından çıksın
  const sup = Math.sin(k.adim * 0.55 + k.faz) * 1.1 + (k.selam > 0 ? Math.sin(k.adim * 3) * 1.4 : 0);
  const m = spr.p.metal;
  c.strokeStyle = rgbYazi(m[2]); c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(9.2, 1.0); c.lineTo(11.0, 2.7); c.lineTo(13.6, 3.5 + sup);
  c.moveTo(9.2, -1.0); c.lineTo(11.0, -2.7); c.lineTo(13.6, -3.5 - sup);
  c.stroke();
  c.fillStyle = rgbYazi(m[0]);
  c.beginPath(); c.arc(11.0, 2.7, 0.42, 0, TAU); c.moveTo(11.42, -2.7); c.arc(11.0, -2.7, 0.42, 0, TAU); c.fill();
  c.drawImage(spr.tuval, spr.x0, spr.y0, spr.gen, spr.yuk);
  // anten ucu ışıkları (sprite'ın üstünde, parlasın)
  c.fillStyle = rgbYazi(spr.p.led);
  c.beginPath(); c.arc(13.6, 3.5 + sup, 0.6, 0, TAU); c.moveTo(14.2, -3.5 - sup); c.arc(13.6, -3.5 - sup, 0.6, 0, TAU); c.fill();
  if (yukVar) {
    c.fillStyle = rgbaYazi(spr.p.goz, 0.95);
    c.beginPath(); c.roundRect(11.0, -1.4, 2.6, 2.8, 0.5); c.fill();
  }
  c.restore();
}
