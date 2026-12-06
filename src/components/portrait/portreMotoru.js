// Portre motoru (/ben-kimim açılışı): varlıkları yükler, insan gibi davranan bir bakış modeli çalıştırır ve
// portreyi WebGL2 ile çizer (WebGL2 yoksa 2D tuvale sade bir yedek).
//
// Varlıklar (public/portre, ~/LivePortrait/paketle.py üretir; 21×15 baş pozu, 1192×1600):
//   b/r_c.webp  taban kare (arka planı saydam, orijinal fotoğrafın ayrıntısıyla netleştirilmiş)
//   p/r_c.webp  yama atlası: göz kırpma k1 (yarı kapalı) ve k3 (kapalı); kaynak fotoğrafın Flow düzenlemelerinden
//   f/r_c.webp  akış atlası: sağ ve alt komşu poza kaba akış + göz bölgesinde 8 göz yönü akışı ve komşulara ince akış
//
// Çizim: baş pozu sürekli bir değerdir. İçinde bulunduğu hücrenin dört köşe karesi, pozlar arası akışla aynı
// noktaya bükülüp karıştırılır: kareler hizalandığı için karışım bulanıklaştırmaz, geçiş kesintisizdir.
// Gözler baştan bağımsızdır: net taban, göz içi akışla (8 yönden iki komşusunun ağırlıklı toplamı) bükülür;
// yama karıştırılmadığı için göz bebeği net kalır ve yön kesintisiz değiştiği için titremez. Pozlar arası
// karışımda göz bölgesi ince (yarım çözünürlüklü) akışla hizalanır.
//
// Sayfada: tuval, gövde tabanının (public/portre/govde_alt.webp, 1610×1700) içindeki fotoğraf karesine (201, 0,
// 1192×1600) oturur; baş hareketleri yalnız başa uygulanır, gövde tabandan gelir (kıpırdamaz).
//
// Davranış: gözler hedefe hızla sıçrar, baş arkadan yavaşça gelir; bakarken küçük göz sıçramaları; baş hiç
// tam durmaz (salınım), nefes alır; göz kırpma düzensiz aralıklarla, büyük bakış değişimlerinde ve bazen art
// arda; dönerken baş hafifçe yana yatar; imleç yüzün üstündeyken merakla öne eğilir; uzun boşta dalıp gider;
// imleç pencereden çıkınca izleyiciye döner.

const KOK = "/portre/";
// dosyalar aynı adla güncellenir: adres içerik özetini taşır (vite.config.js), eski önbellek kullanılmaz
const SURUM = `?v=${import.meta.env.VITE_PORTRE_SURUM}`;
// yalnız geliştirmede, ölçüm için: ?olcum → göz kırpma kapalı (titreme ölçümünü bozmasın)
const OLCUM = import.meta.env.DEV && typeof location !== "undefined" && location.search.includes("olcum");
// ?rapor: gerçek tarayıcıda (Safari) kullanıcının kendi hareketiyle 20 sn ölçüm; özet yerel rapor sunucusuna
// (:4499) gönderilir. Yalnız geliştirmede; normal kullanımda kapalı.
const RAPOR = import.meta.env.DEV && typeof location !== "undefined" && location.search.includes("rapor");
const IST = { kare: 0, eksik: 0, hicbiri: 0, yuklenen: 0, yukleMs: 0, dongMs: 0, kareler: [] };
if (RAPOR && typeof window !== "undefined") window.__portreIst = IST;

const sinirla = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
// kırpma katmanları arasında saydam geçiş kısa tutulur: uzun çapraz geçişte yarı saydam kapak ve altından görünen
// iris "hayalet" gibi duruyordu; her kare çoğunlukla tek bir gerçek göz hâli gösterir (0.0001: yamayı yine yükle)
const kirpmaGecis = (x) => { if (x <= 0) return 0; const u = Math.min(1, Math.max(0, (x - 0.3) / 0.4)); return Math.max(0.0001, u * u * (3 - 2 * u)); };
const rastgele = (a, b) => a + Math.random() * (b - a);
const yay = (s, hedef, w, dt) => {
  // kritik sönümlü yay (s: { x, v }). Yarı örtük Euler yalnız w·dt < 1 iken kararlı: hızlı göz yayı (w 48) 48 fps'nin
  // altında (yavaş cihaz, takılan kare) salınıp patlıyordu, bakış sıçrıyordu. Adım w·h ≤ 0.5 olacak biçimde bölünür.
  const n = Math.max(1, Math.ceil((w * dt) / 0.5));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    const ivme = w * w * (hedef - s.x) - 2 * w * s.v;
    s.v += ivme * h;
    s.x += s.v * h;
  }
};
// yumuşak, tekrar etmeyen gürültü (birkaç sinüs toplamı)
const gurultu = (t, tohum) =>
  (Math.sin(t * 0.31 + tohum) + Math.sin(t * 0.53 + tohum * 2.1) * 0.6 + Math.sin(t * 0.97 + tohum * 3.7) * 0.3) / 1.9;

// ------------------------------------------------------------------ WebGL
const KOSE_SAYISI = 4;
const VS = `#version 300 es
out vec2 vUv;
void main() {
  // tek üçgenle tüm ekran; vUv: kare koordinatı (0,0 sol üst)
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  vUv = vec2(p.x, 1.0 - p.y);
}`;

const FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 renk;
uniform sampler2D uB0, uB1, uB2, uB3, uP0, uP1, uP2, uP3, uF0, uF1, uF2, uF3;
uniform vec2 uKes;          // hücre içindeki kesir (sütun, satır)
uniform vec4 uAg;           // dört köşenin ağırlığı
uniform vec4 uDonus;        // yatma açısı (rad), ölçek, dikey kayma, -
uniform vec2 uPivot;
uniform float uPozAkis;     // 1: köşe 0'ın komşu akışı var
uniform vec2 uKod;          // akış kodlama katsayıları (poz, göz)
uniform vec2 uBoyut;        // kare boyutu (piksel)
uniform vec4 uFR, uFD;      // köşe 0 akış atlasında sağ/alt akış bölgesi (uv)
uniform vec2 uGoz;          // göz hareketi: iki komşu yönün ağırlığı (0..1)
uniform vec4 uBR[4];        // göz kırpma dikdörtgeni (kare uv)
uniform vec4 uGR[4];        // göz dikdörtgeni (kare uv)
uniform vec4 uAB[4];        // atlasta yarı kapalı (k1) kırpma yaması (uv; z=0 → kırpma yok)
uniform vec4 uAB3[4];       // atlasta kapalı (k3) kırpma yaması (uv)
uniform vec2 uKir;          // kırpma ağırlıkları: x k1, y k3 (kapanırken k1 belirir, sonra k3 onun üstüne gelir)
uniform vec4 uFG1[4];       // akış atlasında 1. yönün göz akışı (uv)
uniform vec4 uFG2[4];       // akış atlasında 2. yönün göz akışı (uv)
uniform vec4 uFRg, uFDg;    // köşe 0: göz dikdörtgeninde sağ/alt komşuya ince akış (uv; z=0 → yok)

vec2 akis(sampler2D t, vec2 uv, float k) {
  vec2 v = texture(t, uv).rg * 255.0 - 128.0;
  return v / k / uBoyut;
}
bool icinde(vec2 l) { return l.x >= 0.0 && l.y >= 0.0 && l.x <= 1.0 && l.y <= 1.0; }
float kenar(vec2 l) {
  vec2 m = smoothstep(vec2(0.0), vec2(0.14, 0.26), l) * smoothstep(vec2(0.0), vec2(0.14, 0.26), 1.0 - l);
  return m.x * m.y;
}

vec4 kose(sampler2D B, sampler2D P, sampler2D F, int i, vec2 q) {
  // göz hareketi: yama karıştırılmaz (bulanıklaştırır); net taban, iki komşu yönün göz akışlarının
  // ağırlıklı toplamı kadar bükülür → göz bebeği kesintisiz ve net kayar
  vec2 q0 = q;
  if (uGoz.x + uGoz.y > 0.0005) {
    vec4 r = uGR[i];
    vec2 l = (q - r.xy) / r.zw;
    if (icinde(l)) {
      vec2 fe = uGoz.x * akis(F, uFG1[i].xy + l * uFG1[i].zw, uKod.y) + uGoz.y * akis(F, uFG2[i].xy + l * uFG2[i].zw, uKod.y);
      q -= fe * kenar(l);
    }
  }
  vec4 c = texture(B, q);
  // göz kırpma yaması (kapak) bükülmemiş noktadan: göz bebeğinin akışıyla kaymaz. Kapak sürekli iner: açık → yarı
  // (k1 ağırlığı 0→1) → kapalı (k3 ağırlığı 0→1); kare arası ara konumlar hareket bulanıklığı gibi görünür
  if (uAB[i].z > 0.0) {
    vec4 r = uBR[i];
    vec2 l = (q0 - r.xy) / r.zw;
    if (icinde(l)) {
      if (uKir.x > 0.0) { vec4 p = texture(P, uAB[i].xy + l * uAB[i].zw); c = c * (1.0 - p.a * uKir.x) + p * uKir.x; }
      if (uKir.y > 0.0) { vec4 p = texture(P, uAB3[i].xy + l * uAB3[i].zw); c = c * (1.0 - p.a * uKir.y) + p * uKir.y; }
    }
  }
  return c;
}

void main() {
  vec2 d = vUv - uPivot - vec2(0.0, uDonus.z);
  float s = sin(-uDonus.x), co = cos(-uDonus.x);
  d = vec2(co * d.x - s * d.y * (uBoyut.y / uBoyut.x), s * d.x * (uBoyut.x / uBoyut.y) + co * d.y);
  // yatma, nefes ve merakla öne eğilme yalnız başa: boyunda yumuşakça söner, gövde yerinde kalır
  vec2 p = mix(vUv, uPivot + d / uDonus.y, 1.0 - smoothstep(0.60, 0.70, vUv.y));
  if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0) { renk = vec4(0.0); return; }
  vec2 fr = vec2(0.0), fd = vec2(0.0);
  if (uPozAkis > 0.5) {
    fr = akis(uF0, uFR.xy + p * uFR.zw, uKod.x);
    fd = akis(uF0, uFD.xy + p * uFD.zw, uKod.x);
    // göz bölgesinde ince akış: köşelerin göz bebekleri üst üste otursun (yoksa karışım bulanıklaşır)
    vec2 l = (p - uGR[0].xy) / uGR[0].zw;
    if (uFRg.z > 0.0 && icinde(l)) {
      float m = kenar(l);
      fr = mix(fr, akis(uF0, uFRg.xy + l * uFRg.zw, uKod.y), m);
      fd = mix(fd, akis(uF0, uFDg.xy + l * uFDg.zw, uKod.y), m);
    }
  }
  vec2 f = uKes;
  vec4 t = vec4(0.0);
  if (uAg.x > 0.0) t += uAg.x * kose(uB0, uP0, uF0, 0, p - (f.x * fr + f.y * fd));
  if (uAg.y > 0.0) t += uAg.y * kose(uB1, uP1, uF1, 1, p - ((f.x - 1.0) * fr + f.y * fd));
  if (uAg.z > 0.0) t += uAg.z * kose(uB2, uP2, uF2, 2, p - (f.x * fr + (f.y - 1.0) * fd));
  if (uAg.w > 0.0) t += uAg.w * kose(uB3, uP3, uF3, 3, p - ((f.x - 1.0) * fr + (f.y - 1.0) * fd));
  // alt ve yanlarda sayfadaki gövde tabanına (govde_alt.webp: aynı fotoğraf, baş bölgesi saydam) yumuşak geçiş
  // saç ve kulak kenarındaki yarı saydam pikseller fotoğrafın açık fonunu taşır: gece temasında açık bir hâle olur.
  // Kenar biraz içeri çekilir (renk ön çarpımlı: oranla birlikte ölçeklenir)
  t *= smoothstep(0.3, 0.95, t.a) / max(t.a, 1e-4);
  renk = t * ((1.0 - smoothstep(0.74, 0.82, vUv.y)) * smoothstep(0.0, 0.07, vUv.x) * smoothstep(0.0, 0.07, 1.0 - vUv.x));
}`;

function glKur(tuval) {
  const gl = tuval.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const derle = (tur, kaynak) => {
    const s = gl.createShader(tur);
    gl.shaderSource(s, kaynak);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, derle(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, derle(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  const u = (ad) => gl.getUniformLocation(prog, ad);
  ["uB", "uP", "uF"].forEach((on, j) => {
    for (let i = 0; i < KOSE_SAYISI; i++) gl.uniform1i(u(`${on}${i}`), j * KOSE_SAYISI + i);
  });
  const yer = {};
  for (const ad of ["uKes", "uAg", "uDonus", "uPivot", "uPozAkis", "uKod", "uBoyut", "uFR", "uFD", "uFRg", "uFDg", "uGoz", "uBR", "uGR", "uAB", "uAB3", "uKir", "uFG1", "uFG2"]) yer[ad] = u(ad);
  // boş doku (eksik köşe için)
  const bos = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, bos);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 0]));
  return { gl, yer, bos };
}

// ------------------------------------------------------------------ önbellek (çözülmüş görüntü / doku, LRU)
// Akıcılık için: (1) aynı anda en çok ES çözme (createImageBitmap, ana iş parçacığı dışında); en son istenen önce
// çözülür (imleç hızla geçerken eski istekler beklemez); (2) doku yüklemesi (texSubImage2D) ana iş parçacığını
// durdurur, bu yüzden çözülen kareler kuyruğa girer ve her karede küçük bir zaman payıyla yüklenir (yukle());
// (3) dokular silinmez, havuza döner ve yeniden kullanılır (Safari'de doku açıp kapamak pahalı ve belleği şişirir).
// Sınır görüntü sayısı değil bellek bütçesidir (bayt): küçük tuvalde (1x ekran) dokular küçük çözüldüğü için çok daha
// fazla poz tutulur; baş daha önce baktığı yöne döndüğünde yeniden çözme / yükleme olmaz (Safari'de ikisi de pahalı).
class Onbellek {
  constructor(sinirBayt, coz, es = 3) {
    this.sinir = sinirBayt;
    this.bayt = 0;
    this.boyut = new Map();       // anahtar -> bayt
    this.coz = coz;               // anahtar -> Promise<ImageBitmap|null>
    this.es = es;
    this.harita = new Map();      // anahtar -> doku (ya da gl yoksa bitmap)
    this.bekleyen = new Set();    // çözülmekte / yükleme kuyruğunda
    this.sira = [];               // çözülmeyi bekleyen anahtarlar (sondaki önce)
    this.calisan = 0;
    this.yuklenecek = [];         // { anahtar, bm, acil }
    this.acil = new Set();
    this.havuz = new Map();       // "GxY" -> [doku]
    this.gl = null;
    this.mpMs = 2;                // megapiksel başına yükleme süresi (ms), ölçülerek güncellenir
  }
  al(anahtar) {
    const v = this.harita.get(anahtar);
    if (v) {
      this.harita.delete(anahtar);
      this.harita.set(anahtar, v);
      return v;
    }
    this.iste(anahtar, true);
    return null;
  }
  // acil olmayan alma (göz kırpma yaması gibi hemen gerekmeyen): yoksa sıraya girer, kare payını zorlamaz
  bak(anahtar) {
    const v = this.harita.get(anahtar);
    if (v) { this.harita.delete(anahtar); this.harita.set(anahtar, v); return v; }
    this.iste(anahtar, false);
    return null;
  }
  iste(anahtar, acil = false) {
    if (acil) this.acil.add(anahtar);
    if (this.harita.has(anahtar)) return;
    if (this.bekleyen.has(anahtar)) {
      if (acil) { const i = this.sira.indexOf(anahtar); if (i >= 0) { this.sira.splice(i, 1); this.sira.push(anahtar); } }
      return;
    }
    this.bekleyen.add(anahtar);
    this.sira.push(anahtar);
    if (this.sira.length > 48) this.bekleyen.delete(this.sira.shift());   // çok eski (imleç çoktan geçti)
    this.pompala();
  }
  pompala() {
    while (this.calisan < this.es && this.sira.length) {
      const anahtar = this.sira.pop();
      this.calisan++;
      this.coz(anahtar).then((bm) => {
        this.calisan--;
        if (!bm) { this.bekleyen.delete(anahtar); this.pompala(); return; }
        this.yuklenecek.push({ anahtar, bm });
        this.pompala();
      }, () => { this.calisan--; this.bekleyen.delete(anahtar); this.pompala(); });
    }
  }
  // her karenin başında: kuyruktaki bitmap'leri zaman payı içinde dokuya çevir. Acil (şu an çizilecek köşe) önce.
  yukle(payMs) {
    if (!this.yuklenecek.length) return 0;
    const t0 = performance.now();
    this.yuklenecek.sort((x, y) => (this.acil.has(x.anahtar) ? 1 : 0) - (this.acil.has(y.anahtar) ? 1 : 0));
    let n = 0;
    while (this.yuklenecek.length) {
      const son = this.yuklenecek[this.yuklenecek.length - 1];
      const acil = this.acil.has(son.anahtar);
      // tahmini süre (megapiksel başına ölçülen ortalama) payı aşacaksa sonraki kareye bırak
      const tahmin = (son.bm.width * son.bm.height / 1e6) * this.mpMs;
      if (n > 0 && performance.now() - t0 + tahmin > (acil ? payMs * 2 : payMs)) break;
      const { anahtar, bm } = this.yuklenecek.pop();
      this.bekleyen.delete(anahtar);
      this.acil.delete(anahtar);
      const t1 = performance.now();
      const bayt = bm.width * bm.height * 4;
      this.harita.set(anahtar, this.gl ? this.dokuya(bm) : bm);
      this.boyut.set(anahtar, bayt);
      this.bayt += bayt;
      this.mpMs = this.mpMs * 0.8 + 0.2 * ((performance.now() - t1) / Math.max(0.05, bm.width * bm.height / 1e6));
      if (this.gl) bm.close?.();
      n++;
      // en az bir karenin ihtiyacı (4 köşe × 3 doku) her zaman kalır
      while (this.bayt > this.sinir && this.harita.size > 12) {
        const [eski, ev] = this.harita.entries().next().value;
        this.harita.delete(eski);
        this.bayt -= this.boyut.get(eski) || 0;
        this.boyut.delete(eski);
        this.birak(ev);
      }
    }
    return n;
  }
  dokuya(bm) {
    const g = this.gl;
    const k = bm.width + "x" + bm.height;
    const liste = this.havuz.get(k);
    let t = liste && liste.pop();
    // bm: ImageBitmap ya da işçiden gelen ham piksel { width, height, veri: Uint8Array }
    const yukle = () => (bm.veri
      ? g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, bm.width, bm.height, g.RGBA, g.UNSIGNED_BYTE, bm.veri)
      : g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, bm));
    if (t) {
      g.bindTexture(g.TEXTURE_2D, t);
      yukle();
      return t;
    }
    t = g.createTexture();
    t.__k = k;
    g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, bm.width, bm.height);
    yukle();
    return t;
  }
  birak(v) {
    if (!this.gl) { v.close?.(); return; }
    const k = v.__k;
    if (!this.havuz.has(k)) this.havuz.set(k, []);
    const l = this.havuz.get(k);
    if (l.length < 4) l.push(v); else this.gl.deleteTexture(v);
  }
  temizle() {
    for (const v of this.harita.values()) { if (this.gl) this.gl.deleteTexture(v); else v.close?.(); }
    for (const l of this.havuz.values()) for (const t of l) this.gl?.deleteTexture(t);
    for (const { bm } of this.yuklenecek) bm.close?.();
    this.harita.clear(); this.havuz.clear(); this.boyut.clear(); this.bayt = 0; this.yuklenecek = []; this.sira = []; this.bekleyen.clear(); this.acil.clear();
  }
}

// ------------------------------------------------------------------ ana giriş
// Dış kancalar (emirhanerdal açılışı): onKare(tuval) her çizilen karede çağrılır (WebGL tamponu o anda okunabilir);
// window "portre-bak" olayı {x, y, sure} (ekran koordinatı) boştayken kısa bir bakış yaptırır; "portre-kilit"
// olayı {aktif} bakışı kameraya kilitler (imleç yok sayılır).
export function portreBaslat({ kap, tuval, mobil = false, onKare = null }) {
  let iptal = false;
  let raf = 0;
  let gorunur = true;
  const bloblar = new Map();
  let A = null;                   // ayarlar.json
  let gl = null;
  let ctx2 = null;
  let kayip = false;              // WebGL bağlamı düştü
  let olcek = 1;                  // çözme ölçeği (küçük tuvalde kareler küçültülerek çözülür)

  // ---------------- yükleme
  const indir = async (yol) => {
    if (bloblar.has(yol)) return;
    try {
      const y = await fetch(KOK + yol + SURUM);
      if (y.ok) bloblar.set(yol, await y.blob());
    } catch { /* yeniden denenmez; o poz atlanır */ }
  };
  const sirayla = async (liste, es = 6) => {
    let i = 0;
    await Promise.all(Array.from({ length: es }, async () => {
      while (i < liste.length && !iptal) await indir(liste[i++]);
    }));
  };

  // Safari'de çözme + piksel hazırlığı arka plan iş parçacığında (portreIsci.js); Chrome'da createImageBitmap zaten
  // ana iş parçacığı dışında ve doku yüklemesi ucuz, orada eski yol kalır. İşçi kurulamazsa da eski yol.
  const webkitMi = typeof navigator !== "undefined" && /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|CriOS|Edg|Android/.test(navigator.userAgent);
  // İki işçi sırayla çalışır (çözme ana iş parçacığını durdurmadığı için aynı anda birden çok çözme serbest)
  let isciler = [], isciNo = 0;
  const isciBekleyen = new Map();
  if (webkitMi && typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined") {
    try {
      for (let i = 0; i < 2; i++) {
        const w = new Worker(new URL("./portreIsci.js", import.meta.url), { type: "module" });
        w.onmessage = (e) => { const c = isciBekleyen.get(e.data.id); isciBekleyen.delete(e.data.id); c?.(e.data); };
        w.onerror = () => { isciler = []; for (const c of isciBekleyen.values()) c({ hata: true }); isciBekleyen.clear(); };
        isciler.push(w);
      }
    } catch { isciler = []; }
  }
  const isciyleCoz = (blob, w, h, carp) => new Promise((coz) => {
    const id = ++isciNo;
    isciBekleyen.set(id, (d) => coz(d.hata ? null : { width: d.w, height: d.h, veri: new Uint8Array(d.veri) }));
    isciler[id % isciler.length].postMessage({ id, blob, w, h, carp });
  });

  const coz = async (yol) => {
    const blob = bloblar.get(yol);
    if (!blob) return null;
    const akisMi = yol.startsWith("f/");
    if (isciler.length && gl) {
      const kb = yol.startsWith("b/") ? [A.gen, A.yuk] : yol.startsWith("p/") ? A.pozlar[yol.slice(2, -5)]?.a : null;
      const kucult = !akisMi && kb && olcek < 0.85;
      const sonuc = await isciyleCoz(blob, kucult ? Math.max(1, Math.round(kb[0] * olcek)) : 0, kucult ? Math.max(1, Math.round(kb[1] * olcek)) : 0, !akisMi);
      if (sonuc) return sonuc;
    }
    const sec = { premultiplyAlpha: akisMi ? "none" : "premultiply", colorSpaceConversion: "none" };
    if (!akisMi && olcek < 0.85) {
      // Kaynak boyutu biliniyorsa doğrudan küçük boyda çöz: Safari'de 1192×1600 bir kareyi tam çözmek ~80 ms, küçük
      // boyda çözmek ~20 ms (çözme ana iş parçacığını da durduruyor). Chrome'da ikisi aynı.
      const kb = yol.startsWith("b/") ? [A.gen, A.yuk] : yol.startsWith("p/") ? A.pozlar[yol.slice(2, -5)]?.a : null;
      if (kb) {
        const w = Math.max(1, Math.round(kb[0] * olcek)), h = Math.max(1, Math.round(kb[1] * olcek));
        return createImageBitmap(blob, { ...sec, resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
      }
      const bm0 = await createImageBitmap(blob, sec);
      const w = Math.max(1, Math.round(bm0.width * olcek));
      const h = Math.max(1, Math.round(bm0.height * olcek));
      const bm = await createImageBitmap(bm0, { ...sec, resizeWidth: w, resizeHeight: h, resizeQuality: "high" });
      bm0.close();
      return bm;
    }
    return createImageBitmap(blob, sec);
  };

  // önbellek bütçesi: masaüstünde 256 MB, telefonda 96 MB doku belleği. 1x ekranda (kareler ~yarı boyda) bu ~70 poz,
  // Retina'da ~25 poz eder (her poz taban + yama + akış dokusu). Eskiden 36 tam boy poz Safari'de ~550 MB tutup
  // GPU belleğini doldurunca sayfayı donduruyordu; bütçe bunun yarısının altında kalır.
  // Safari (WebKit) görüntü çözmenin bir kısmını ana iş parçacığında yapar: aynı anda daha az çözme, karede daha az donma.
  const onbellek = new Onbellek((mobil ? 96 : 256) * 1024 * 1024, async (yol) => {
    const bm = await coz(yol);
    if (!bm || iptal) { bm?.close?.(); return null; }
    return bm;
  }, mobil ? 2 : webkitMi ? 4 : 3);

  // ---------------- durum
  const T = { x: 0, y: 0 };                 // imlecin istediği bakış
  const E = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } };   // gözler
  const H = { x: { x: 0, v: 0 }, y: { x: 0, v: 0 } };   // baş
  const yatma = { x: 0, v: 0 };
  const merak = { x: 0, v: 0 };
  let sonHareket = -Infinity;
  let dokunuyor = false;
  let disarida = false;
  let mikro = { x: 0, y: 0 };
  let sonrakiMikro = 0;
  let bakis = null;                         // boşta kısa bakış / dalma { x, y, bitis }
  let sonrakiBakis = performance.now() + rastgele(7000, 13000);
  let sonrakiDalma = 0;
  let kirpma = null;                        // { bas, cift }
  let sonKirpma = 0;
  let sonrakiKirpma = performance.now() + rastgele(1200, 3000);
  let oncekiT = { x: 0, y: 0 };
  let nefes = Math.random() * 10;
  let onceki = 0;
  let imlecYuzde = false;
  let yamaHazir = false;
  let sonKirpmaCizildi = false;             // (geliştirme ölçümü) son karede kırpma yaması çizildi mi                    // son çizimde dört köşenin kırpma yaması hazır mıydı

  const kirpmaZamanla = (t) => {
    // insanlarda aralıklar düzensiz: başlangıçtan başlangıca 2–6 sn (kırpmanın kendisi ~0.3 sn), kısalar daha sık
    sonrakiKirpma = t + 1700 + Math.pow(Math.random(), 1.35) * 4000;
  };
  const kirpmaBaslat = (t) => {
    if (kirpma || t - sonKirpma < 1500) return;
    if (!yamaHazir) { sonrakiKirpma = t + 300; return; }   // yamalar hazır olunca başla
    kirpma = { bas: t, cift: Math.random() < 0.07 };       // seyrek çift kırpma
  };
  // göz kırpma (ms; seviye 0 açık, 1 yarı kapalı, 2 kapalı): kapanma ~85 (yarıdan geçerek, hızlanarak), kapalı ~50,
  // açılma ~180 (yarıdan geçerek, yavaşlayarak). Gerçek kırpmada kapak hızla iner, daha yavaş kalkar.
  const KIRPMA = [[0, 2, 85, "hiz"], [2, 2, 50], [2, 0, 180, "yav"]];
  const kirpmaSeviyesi = (t) => {
    if (!kirpma) return 0;
    let g = t - kirpma.bas;
    for (const [a, b, sure, tur] of KIRPMA) {
      if (g < sure) {
        let u = g / sure;
        u = tur === "hiz" ? u * u : tur === "yav" ? 1 - (1 - u) * (1 - u) : u;
        return Math.max(0.0001, a + (b - a) * u);
      }
      g -= sure;
    }
    sonKirpma = t;
    if (kirpma.cift) { kirpma = { bas: t + rastgele(80, 140), cift: false }; return 0; }
    kirpma = null;
    kirpmaZamanla(t);
    return 0;
  };

  const yonel = (cx, cy) => {
    const r = kap.getBoundingClientRect();
    const mx = r.left + r.width / 2;
    const my = r.top + r.height * 0.36;      // göz hizası
    T.x = sinirla((cx - mx) / (window.innerWidth * 0.3));
    T.y = sinirla((cy - my) / (window.innerHeight * 0.3));
    imlecYuzde = cx > r.left + r.width * 0.3 && cx < r.left + r.width * 0.7 && cy > r.top + r.height * 0.1 && cy < r.top + r.height * 0.55;
    sonHareket = performance.now();
    disarida = false;
    bakis = null;
  };
  const fare = (e) => { if (e.pointerType === "mouse" || e.pointerType === "pen") yonel(e.clientX, e.clientY); };
  const dokun = (e) => { const t = e.touches[0]; if (t) { dokunuyor = true; yonel(t.clientX, t.clientY); } };
  // parmak kalkınca dokunulan yere bir süre daha bakar (boşta eşiği 2 sn + 1,2 sn), sonra kendi hâline döner;
  // böylece telefonda tek dokunuş da fare gibi "oraya bak" olur
  const birak = (e) => { if (!e.touches.length) { dokunuyor = false; sonHareket = performance.now() + 1200; imlecYuzde = false; } };
  const cikti = (e) => { if (!e.relatedTarget) { disarida = true; imlecYuzde = false; } };
  let kilit = false;
  const disBak = (e) => {
    const { x, y, sure = 1400 } = e.detail || {};
    const r = kap.getBoundingClientRect();
    bakis = { x: sinirla((x - (r.left + r.width / 2)) / (window.innerWidth * 0.3)), y: sinirla((y - (r.top + r.height * 0.36)) / (window.innerHeight * 0.3)), bitis: performance.now() + sure };
  };
  const disKilit = (e) => { kilit = !!e.detail?.aktif; };

  // ---------------- çizim
  const pozAd = (r, c) => `r${r}_c${c}`;
  const hazirMi = (r, c, tur) => onbellek.al(`${tur}/${pozAd(r, c)}.webp`);

  // Hücre hazır mı: dört köşenin hem tabanı hem akışı çözülmüş. Akış göz hareketini de taşır: bir köşenin akışı
  // eksikken çizilirse gözler bir anlığına başın yönüne sıçrıyordu (03.12.2026 ölçüm: 14 sn'de 43 kare). Eksik köşeli
  // hücreye girilmez; baş hazır en yakın hücrede bekler (bekleme), görüntüler gelince yumuşakça devam eder.
  const hucreHazir = (r, c) => {
    const h = onbellek.harita;
    for (const [rr, cc] of [[r, c], [r, c + 1], [r + 1, c], [r + 1, c + 1]]) {
      if (!h.has(`b/${pozAd(rr, cc)}.webp`) || !h.has(`f/${pozAd(rr, cc)}.webp`)) return false;
    }
    return true;
  };
  let gozPay = 1;                   // göz payı: akış eksikken 0, gelince yumuşakça 1'e çıkar
  let tamCizim = false;             // son çizimde dört köşe ve göz akışları hazırdı
  let sonCiz = null;               // (geliştirme ölçümü) son çizimin durumu
  let bekleme = null;               // hedef hücre hazır değilken çizilen (hazır en yakın) konum: { hx, hy }

  const ciz = (t, durum) => {
    const { hx, hy, ex, ey, kirpmaSev, donus, olc, dy } = durum;
    const C = A.sutun, R = A.satir;
    let gx = ((sinirla(hx) + 1) / 2) * (C - 1);
    let gy = ((sinirla(hy) + 1) / 2) * (R - 1);
    let c0 = Math.min(C - 2, Math.floor(gx));
    let r0 = Math.min(R - 2, Math.floor(gy));
    // Hedef hücrenin görüntüleri henüz çözülmediyse en yakın tek kareye atlamak (kademe, geri sıçrama) yerine baş,
    // hazır olan en yakın hücrenin içinde kalır; görüntüler gelince kaldığı yerden yumuşakça devam eder.
    bekleme = null;
    if (!hucreHazir(r0, c0)) {
      for (const [r, c] of [[r0, c0], [r0, c0 + 1], [r0 + 1, c0], [r0 + 1, c0 + 1]]) { onbellek.iste(`b/${pozAd(r, c)}.webp`, true); onbellek.iste(`f/${pozAd(r, c)}.webp`, true); }
      let en = null, enD = Infinity;
      for (let k = 1; k <= 4 && !en; k++) {
        for (let r = Math.max(0, r0 - k); r <= Math.min(R - 2, r0 + k); r++) {
          for (let c = Math.max(0, c0 - k); c <= Math.min(C - 2, c0 + k); c++) {
            if (!hucreHazir(r, c)) continue;
            const px = Math.min(c + 1, Math.max(c, gx)), py = Math.min(r + 1, Math.max(r, gy));
            const d = Math.hypot(px - gx, py - gy);
            if (d < enD) { enD = d; en = [r, c, px, py]; }
          }
        }
      }
      if (en) {
        [r0, c0, gx, gy] = en;
        bekleme = { hx: (gx / (C - 1)) * 2 - 1, hy: (gy / (R - 1)) * 2 - 1 };
        if (RAPOR) { IST.bekleme = (IST.bekleme || 0) + 1; IST.beklemeMax = Math.max(IST.beklemeMax || 0, enD); }
      }
    }
    const fx = gx - c0;
    const fy = gy - r0;
    let koseler = [[r0, c0], [r0, c0 + 1], [r0 + 1, c0], [r0 + 1, c0 + 1]];
    let ag = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
    let kes = [fx, fy];

    // dokular: köşelerin tabanı + yama + akış; komşuları da hazırla
    const tb = koseler.map(([r, c]) => hazirMi(r, c, "b"));
    const tp = koseler.map(([r, c]) => (kirpmaSev ? hazirMi(r, c, "p") : onbellek.bak(`p/${pozAd(r, c)}.webp`)));
    const tf = koseler.map(([r, c]) => hazirMi(r, c, "f"));
    // önceden hazırlık yalnız başın gittiği yönde (eskiden 8 komşunun hepsi: baş gezinirken saniyede yüzlerce doku
    // yükleniyordu, Safari'de takılma yapıyordu)
    const yon = [];
    const vx = H.x.v, vy = H.y.v;
    if (Math.abs(vx) > 0.02) { const c = vx > 0 ? c0 + 2 : c0 - 1; yon.push([r0, c], [r0 + 1, c]); }
    if (Math.abs(vy) > 0.02) { const r = vy > 0 ? r0 + 2 : r0 - 1; yon.push([r, c0], [r, c0 + 1]); }
    for (const [r, c] of yon) {
      if (r >= 0 && c >= 0 && r < R && c < C) for (const tur of ["b", "f", "p"]) onbellek.iste(`${tur}/${pozAd(r, c)}.webp`);
    }
    // çevredeki halka (her yön): imleç ani yön değiştirince de komşu hücre hazır olsun
    for (let r = r0 - 1; r <= r0 + 2; r++) {
      for (let c = c0 - 1; c <= c0 + 2; c++) {
        if (r >= 0 && c >= 0 && r < R && c < C) { onbellek.iste(`b/${pozAd(r, c)}.webp`); onbellek.iste(`f/${pozAd(r, c)}.webp`); }
      }
    }
    let pozAkis = tb.every(Boolean) && tf[0];
    if (RAPOR && !pozAkis) IST.eksik++;
    if (!pozAkis) {
      // eksik var: hazır olan en yakın tek kareyi göster
      const sira = [0, 1, 2, 3].sort((a, b) => ag[b] - ag[a]);
      const i = sira.find((k) => tb[k]);
      let tek = i !== undefined ? i : -1;
      if (tek < 0) {
        // hiçbiri hazır değil: önbellekteki herhangi bir taban (çoğunlukla orta kare)
        if (RAPOR) IST.hicbiri++;
        const yedek = [...onbellek.harita.keys()].find((k) => k.startsWith("b/"));
        if (!yedek) return false;
        const [, r, c] = yedek.match(/r(\d+)_c(\d+)/).map(Number);
        koseler = [[r, c]];
        tb[0] = onbellek.harita.get(yedek); tp[0] = onbellek.harita.get(`p/${pozAd(r, c)}.webp`); tf[0] = null;
      } else {
        koseler = [koseler[tek]];
        tb[0] = tb[tek]; tp[0] = tp[tek]; tf[0] = tf[tek];
      }
      ag = [1, 0, 0, 0];
      kes = [0, 0];
      koseler.length = 1;
    }
    const n = pozAkis ? 4 : 1;
    let yamaTamam = tp.slice(0, n).every(Boolean);
    yamaHazir = yamaTamam;
    let kirpmaCizildi = false;
    if (kirpmaSev && !yamaTamam && n === 4) {
      // kırpma sürerken yaması henüz çözülmemiş köşe devre dışı kalır (yoksa kırpma kesilip yeniden
      // başlamış gibi görünür); akışla hizalı oldukları için kalan köşeler yeterli
      const top = ag.reduce((t2, w, i) => t2 + (tp[i] ? w : 0), 0);
      if (top > 0.05) { ag = ag.map((w, i) => (tp[i] ? w / top : 0)); yamaTamam = true; }
    }
    const gozAkisTamam = tf.slice(0, n).every(Boolean);
    tamCizim = !!pozAkis && gozAkisTamam;
    if (import.meta.env.DEV) sonCiz = { pozAkis: !!pozAkis, goz: gozAkisTamam, n };

    // göz hareketi: göz − baş farkını iki komşu yöne ayrıştır (yön kesintisiz değişir, titreme olmaz).
    // Akış eksikken göz bükülemez (pay 0); akış gelince gözler bir anda değil, yumuşakça yerine döner.
    gozPay += ((gozAkisTamam ? 1 : 0) - gozPay) * Math.min(1, durum.dt * 9);
    const dx = gozAkisTamam ? (ex - hx) * gozPay : 0, dy2 = gozAkisTamam ? (ey - hy) * gozPay : 0;
    let y1 = 0, y2 = 1, e1 = 0, e2 = 0;
    if (Math.hypot(dx, dy2) > 0.0005) {
      const aci = (Math.atan2(dy2, dx) + Math.PI * 2) % (Math.PI * 2);
      y1 = Math.floor(aci / (Math.PI / 4)) % 8;
      y2 = (y1 + 1) % 8;
      const a1 = (y1 * Math.PI) / 4, a2 = (y2 * Math.PI) / 4;
      const u1x = Math.cos(a1), u1y = Math.sin(a1), u2x = Math.cos(a2), u2y = Math.sin(a2);
      const det = u1x * u2y - u1y * u2x;
      e1 = Math.max(0, (dx * u2y - dy2 * u2x) / det) / A.d;
      e2 = Math.max(0, (u1x * dy2 - u1y * dx) / det) / A.d;
      const top = Math.hypot(dx, dy2) / A.d;
      if (top > 1) { e1 /= top; e2 /= top; }      // üretilen aralığın dışına çıkma
    }

    if (gl) {
      const g = gl.gl, Y = gl.yer;
      const W = A.gen, Hh = A.yuk, pad = A.pad;
      // yarım piksel içeriden: komşu bölgeye taşmasın
      const r4 = (x, y, w, h, tw, th) => [(x + 0.5) / tw, (y + 0.5) / th, (w - 1) / tw, (h - 1) / th];
      const satir = (m, i) => r4(0, A.akis[1] + pad + i * (m.ge[1] + pad), m.ge[0], m.ge[1], m.f[0], m.f[1]);
      const BR = [], GR = [], AB = [], AB3 = [], FG1 = [], FG2 = [];
      for (let i = 0; i < 4; i++) {
        const k = koseler[i];
        const m = k && A.pozlar[pozAd(k[0], k[1])];
        if (!m || i >= n) { BR.push(0, 0, 1, 1); GR.push(0, 0, 1, 1); AB.push(0, 0, 0, 0); AB3.push(0, 0, 0, 0); FG1.push(0, 0, 0, 0); FG2.push(0, 0, 0, 0); continue; }
        const [bx, by, bw, bh] = m.b, [gx2, gy2, gw, gh] = m.g, [aw, ah] = m.a;
        BR.push(bx / W, by / Hh, bw / W, bh / Hh);
        GR.push(gx2 / W, gy2 / Hh, gw / W, gh / Hh);
        if (yamaTamam && kirpmaSev && tp[i]) kirpmaCizildi = true;
        if (yamaTamam && kirpmaSev && tp[i]) { AB.push(...r4(0, 0, bw, bh, aw, ah)); AB3.push(...r4(0, bh + pad, bw, bh, aw, ah)); }
        else { AB.push(0, 0, 0, 0); AB3.push(0, 0, 0, 0); }
        FG1.push(...satir(m, y1));
        FG2.push(...satir(m, y2));
      }
      const m0 = A.pozlar[pozAd(koseler[0][0], koseler[0][1])];
      const [fw0, fh0] = m0.f;
      const [aGen, aYuk] = A.akis;
      g.viewport(0, 0, tuval.width, tuval.height);
      for (let i = 0; i < 4; i++) {
        g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, (i < n && tb[i]) || gl.bos);
        g.activeTexture(g.TEXTURE4 + i); g.bindTexture(g.TEXTURE_2D, (i < n && tp[i]) || gl.bos);
        g.activeTexture(g.TEXTURE8 + i); g.bindTexture(g.TEXTURE_2D, (i < n && tf[i]) || gl.bos);
      }
      g.uniform2f(Y.uKes, kes[0], kes[1]);
      g.uniform4f(Y.uAg, ag[0], ag[1], ag[2], ag[3]);
      g.uniform4f(Y.uDonus, donus, olc, dy, 0);
      g.uniform2f(Y.uPivot, 0.5, 0.62);
      g.uniform1f(Y.uPozAkis, pozAkis ? 1 : 0);
      g.uniform2f(Y.uKod, A.k[0], A.k[1]);
      g.uniform2f(Y.uBoyut, W, Hh);
      g.uniform4f(Y.uFR, 0.5 / fw0, 0.5 / fh0, (aGen - 1) / fw0, (aYuk - 1) / fh0);
      g.uniform4f(Y.uFD, (aGen + pad + 0.5) / fw0, 0.5 / fh0, (aGen - 1) / fw0, (aYuk - 1) / fh0);
      const ince = pozAkis && m0.f[1] >= aYuk + pad + 10 * (m0.ge[1] + pad);   // eski paketlerde ince akış yok
      g.uniform4fv(Y.uFRg, ince ? satir(m0, 8) : [0, 0, 0, 0]);
      g.uniform4fv(Y.uFDg, ince ? satir(m0, 9) : [0, 0, 0, 0]);
      g.uniform2f(Y.uGoz, e1, e2);
      g.uniform2f(Y.uKir, kirpmaGecis(Math.min(1, kirpmaSev)), kirpmaGecis(Math.max(0, kirpmaSev - 1)));
      g.uniform4fv(Y.uBR, BR); g.uniform4fv(Y.uGR, GR); g.uniform4fv(Y.uAB, AB); g.uniform4fv(Y.uAB3, AB3); g.uniform4fv(Y.uFG1, FG1); g.uniform4fv(Y.uFG2, FG2);
      g.drawArrays(g.TRIANGLES, 0, 3);
      sonKirpmaCizildi = kirpmaCizildi;
    } else {
      // 2D yedek: en yakın kare + göz kırpma yaması, yatma ve ölçek
      const i = ag.indexOf(Math.max(...ag.slice(0, n)));
      const bm = tb[i] || tb[0];
      if (!bm) return false;
      const k = koseler[i] || koseler[0];
      const w = tuval.width, h = tuval.height;
      ctx2.setTransform(1, 0, 0, 1, 0, 0);
      ctx2.clearRect(0, 0, w, h);
      ctx2.translate(w * 0.5, h * (0.62 + dy));
      ctx2.rotate(donus);
      ctx2.scale(olc, olc);
      ctx2.translate(-w * 0.5, -h * 0.62);
      ctx2.drawImage(bm, 0, 0, w, h);
      const m = A.pozlar[pozAd(k[0], k[1])];
      const at = tp[i];
      if (kirpmaSev && at && m) {
        const [bx, by, bw, bh] = m.b;
        const sx = w / A.gen, sy = h / A.yuk, ao = at.width / m.a[0];
        ctx2.globalAlpha = kirpmaGecis(Math.min(1, kirpmaSev));
        ctx2.drawImage(at, 0, (kirpmaSev < 1.5 ? 0 : 1) * (bh + A.pad) * ao, bw * ao, bh * ao, bx * sx, by * sy, bw * sx, bh * sy);
        ctx2.globalAlpha = 1;
      }
    }
    return true;
  };

  // ---------------- ısınma: sayfa açılınca, imleç oynamadan önce düz bakışın çevresindeki pozlar boşta çözülür
  // (bellek bütçesinin %80'ine kadar); böylece ilk geniş hareketlerde de görüntüler hazır olur.
  let isinmaSira = null, isinma = 0;
  const isindir = () => {
    if (!A || !onbellek.gl && gl) return;
    if (!isinmaSira) {
      const rm = (A.satir - 1) / 2, cm = (A.sutun - 1) / 2, l = [];
      for (let r = 0; r < A.satir; r++) for (let c = 0; c < A.sutun; c++) l.push([r, c, Math.hypot((r - rm) * 1.3, c - cm)]);
      isinmaSira = l.sort((a, b) => a[2] - b[2]);
    }
    if (onbellek.sira.length || onbellek.calisan || onbellek.yuklenecek.length) return;
    if (onbellek.bayt > onbellek.sinir * 0.8 || isinma >= isinmaSira.length) return;
    const [r, c] = isinmaSira[isinma];
    const b = `b/${pozAd(r, c)}.webp`, f = `f/${pozAd(r, c)}.webp`;
    if (!bloblar.has(b) || !bloblar.has(f)) return;      // henüz inmedi
    isinma++;
    onbellek.iste(b); onbellek.iste(f);
  };

  // ---------------- ölçüm (?rapor)
  let raporBas = 0, raporEksik = 0, raporBitti = false;
  const raporKare = (t, t0) => {
    const eksik = IST.eksik - raporEksik; raporEksik = IST.eksik;
    const hareket = t - sonHareket < 150;
    if (!raporBas && hareket) raporBas = t;
    if (!raporBas || raporBitti) return;
    IST.kareler.push([Math.round(t - raporBas), eksik ? 1 : 0, hareket ? 1 : 0, +(performance.now() - t0).toFixed(1), onbellek.harita.size, onbellek.yuklenecek.length, bloblar.size]);
    if (t - raporBas > 20000) {
      raporBitti = true;
      const k = IST.kareler, d = []; for (let i = 1; i < k.length; i++) d.push(k[i][0] - k[i - 1][0]);
      const s2 = [...d].sort((x, y) => x - y), q = (x) => s2[Math.floor(s2.length * x)] || 0;
      const ozet = {
        ua: navigator.userAgent, dpr: devicePixelRatio, tuval: [tuval.width, tuval.height], isci: isciler.length, gl: !!gl, olcek: +olcek.toFixed(2),
        kare: d.length, p50: q(0.5), p95: q(0.95), max: s2.at(-1), uzun33: d.filter((x) => x > 33).length, uzun50: d.filter((x) => x > 50).length,
        eksikKare: k.filter((x) => x[1]).length, hareketliKare: k.filter((x) => x[2]).length, hicbiriHazirDegil: IST.hicbiri,
        dongMsMax: Math.max(...k.map((x) => x[3])), dokuSon: onbellek.harita.size, indirilenBlob: bloblar.size,
        uzunKareler: k.filter((x, i) => i && x[0] - k[i - 1][0] > 33).slice(0, 40).map((x) => ({ t: x[0], ms: x[0] - k[k.indexOf(x) - 1][0], dong: x[3], eksik: x[1], kuyruk: x[5], blob: x[6] })),
      };
      fetch("http://localhost:4499/rapor", { method: "POST", body: JSON.stringify(ozet) }).catch(() => {});
      const not = document.createElement("div");
      not.textContent = "Ölçüm gönderildi ✓";
      Object.assign(not.style, { position: "fixed", left: "50%", bottom: "24px", transform: "translateX(-50%)", zIndex: 9999, background: "#121210", color: "#f3f1ea", padding: "10px 16px", borderRadius: "12px", font: "600 15px system-ui" });
      document.body.appendChild(not);
    }
  };

  // ---------------- döngü
  const dongu = (t) => {
    raf = 0;
    if (iptal || !gorunur || !A) return;
    const dt = Math.min(0.05, onceki ? (t - onceki) / 1000 : 1 / 60);
    onceki = t;
    if (kayip) { raf = requestAnimationFrame(dongu); return; }
    isindir();
    const t0r = RAPOR ? performance.now() : 0;
    const tY = import.meta.env.DEV ? performance.now() : 0;
    const yn = onbellek.yukle(mobil ? 2.5 : 4);
    const yukMs = import.meta.env.DEV ? performance.now() - tY : 0;       // çözülmüş karelerden bu kareye düşen pay kadarını GPU'ya yükle
    if (RAPOR) { IST.kare++; IST.yuklenen += yn; IST.yukleMs += performance.now() - t0r; }
    const sn = t / 1000;

    // --- hedef: imleç, boşta davranışları, pencere dışı
    const bosta = !dokunuyor && t - sonHareket > 2000;
    let hedef = { x: T.x, y: T.y };
    if (kilit || disarida) hedef = { x: 0, y: 0 };
    else if (bosta) {
      const bostaSure = t - Math.max(0, sonHareket);
      if (bakis && t > bakis.bitis) bakis = null;
      if (!bakis && t > sonrakiBakis && Math.hypot(H.x.x, H.y.x) < 0.1) {
        const a = Math.random() * Math.PI * 2, u = rastgele(0.3, 0.6);
        bakis = { x: Math.cos(a) * u, y: Math.sin(a) * u * 0.6, bitis: t + rastgele(600, 1100) };
        sonrakiBakis = t + rastgele(7000, 14000);
      }
      // dalıp gitme: uzun boşta yukarı-yana, yavaşça
      if (!bakis && bostaSure > 14000 && t > sonrakiDalma) {
        bakis = { x: (Math.random() < 0.5 ? -1 : 1) * rastgele(0.35, 0.55), y: rastgele(-0.45, -0.25), bitis: t + rastgele(2200, 4000), dalma: true };
        sonrakiDalma = t + rastgele(12000, 20000);
      }
      hedef = bakis ? { x: bakis.x, y: bakis.y } : { x: 0, y: 0 };
    }

    // --- göz kırpma: büyük bakış değişiminde çoğunlukla kırpar
    const sicrama = Math.hypot(hedef.x - oncekiT.x, hedef.y - oncekiT.y);
    if (sicrama > 0.6 && Math.random() < 0.35 && !OLCUM) kirpmaBaslat(t);
    oncekiT = hedef;
    if (!kirpma && t >= sonrakiKirpma && !OLCUM) kirpmaBaslat(t);
    let kirpmaSev = kirpma && t >= kirpma.bas ? kirpmaSeviyesi(t) : 0;
    // yalnız geliştirmede, denetim görüntüleri için: window.__kirpmaSabit = 1.5 → kırpma bu seviyede sabit (0 açık, 1 yarı, 2 kapalı)
    if (import.meta.env.DEV && window.__kirpmaSabit >= 0) kirpmaSev = window.__kirpmaSabit;

    // --- küçük göz sıçramaları (bakarken)
    if (t > sonrakiMikro) {
      const a = Math.random() * Math.PI * 2, u = rastgele(0.008, 0.03);
      mikro = { x: Math.cos(a) * u, y: Math.sin(a) * u };
      sonrakiMikro = t + rastgele(350, 1200);
    }

    // --- gözler: hedefe hızlı (sıçrama), küçük farkta takip
    const ex = sinirla(hedef.x + mikro.x), ey = sinirla(hedef.y + mikro.y);
    const uzak = Math.hypot(ex - E.x.x, ey - E.y.x) > 0.1;
    const we = uzak ? 48 : 26;
    yay(E.x, ex, we, dt); yay(E.y, ey, we, dt);

    // --- baş: gözleri yavaşça izler, hiç tam durmaz
    const sal = 0.022;
    const bx = sinirla(hedef.x + gurultu(sn, 1.3) * sal);
    const by = sinirla(hedef.y + gurultu(sn, 4.1) * sal * 0.8);
    const wh = bakis?.dalma ? 3.2 : 6.5;
    yay(H.x, bx, wh, dt); yay(H.y, by, wh, dt);

    // --- merak (imleç yüzde), yatma, nefes
    yay(merak, imlecYuzde && !bosta ? 1 : 0, 3, dt);
    const yatmaHedef = (-1.1 * H.x.x + gurultu(sn, 7.7) * 0.5 + merak.x * 1.6 * (T.x >= 0 ? -1 : 1)) * (Math.PI / 180);
    yay(yatma, yatmaHedef, 4, dt);
    nefes += dt * (Math.PI * 2) / 4.3;
    const n = Math.sin(nefes);
    const olc = 1 + 0.0026 * n + 0.016 * merak.x;
    const dy = -0.0016 * n + 0.004 * merak.x;

    const ok = ciz(t, { hx: H.x.x, hy: H.y.x, ex: E.x.x, ey: E.y.x, kirpmaSev, donus: yatma.x, olc, dy, dt });
    if (bekleme) {
      // çizilen konum başın konumu olur: görüntü gelince yay buradan devam eder (sıçrama olmaz)
      H.x.x = bekleme.hx; H.y.x = bekleme.hy;
      H.x.v *= 0.5; H.y.v *= 0.5;
    }
    // tuval ancak ilk tam kare çizilince görünür (öncesinde alttaki sabit fotoğraf durur): açılışta tek kareye düşen,
    // gözleri sıçrayan ilk birkaç kare görünmez
    if (ok && tamCizim && !kap.classList.contains("hazir")) kap.classList.add("hazir");
    if (ok && onKare) onKare(tuval);
    if (RAPOR) raporKare(t, t0r);
    if (import.meta.env.DEV) window.__portre = { t, T: { ...T }, kirpmaVar: !!kirpma, sonrakiKirpma, hx: H.x.x, hy: H.y.x, ex: E.x.x, ey: E.y.x, kirpmaSev, kirpmaCizildi: sonKirpmaCizildi, merak: merak.x, ciz: sonCiz, bekleme: !!bekleme, yn, yukMs, dongMs: performance.now() - t, gl: !!gl, doku: onbellek.harita.size, blob: bloblar.size };
    raf = requestAnimationFrame(dongu);
  };
  const baslat = () => { if (!raf && gorunur && !iptal && A) { onceki = 0; raf = requestAnimationFrame(dongu); } };

  // ---------------- tuval boyutu
  const boyutla = () => {
    if (!A) return;
    const r = kap.getBoundingClientRect();
    const tamDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(tamDpr, 3);
    // tuval ekranın gerçek piksel sayısında çizilir (kareler gerekirse tuvalde büyütülür): tarayıcı tuvali sayfaya
    // yerleştirirken yarım piksellik kaymayla yeniden örnekleyip yüzü buğulu gösteriyordu. Boyut birebir tutunca
    // tarayıcının yumuşatması kapatılır (.keskin: image-rendering pixelated).
    const w = Math.min(2 * A.gen, Math.max(64, Math.round(r.width * dpr)));
    const h = Math.round((w * A.yuk) / A.gen);
    if (tuval.width !== w) { tuval.width = w; tuval.height = h; }
    tuval.classList.toggle("keskin", Math.abs(w - r.width * tamDpr) < 1.5);
    const yeni = Math.min(1, w / A.gen);
    if (Math.abs(yeni - olcek) > 0.1) { olcek = yeni; onbellek.temizle(); }
  };
  const ro = new ResizeObserver(boyutla);
  ro.observe(kap);

  const io = new IntersectionObserver(([g]) => { gorunur = g.isIntersecting && !document.hidden; baslat(); });
  io.observe(kap);
  const sekme = () => { gorunur = !document.hidden; baslat(); };
  document.addEventListener("visibilitychange", sekme);
  window.addEventListener("pointermove", fare, { passive: true });
  document.addEventListener("pointerout", cikti, { passive: true });
  window.addEventListener("touchstart", dokun, { passive: true });
  window.addEventListener("touchmove", dokun, { passive: true });
  window.addEventListener("touchend", birak, { passive: true });
  window.addEventListener("touchcancel", birak, { passive: true });
  window.addEventListener("portre-bak", disBak);
  window.addEventListener("portre-kilit", disKilit);

  (async () => {
    try {
      A = await (await fetch(KOK + "ayarlar.json" + SURUM)).json();
    } catch { return; }
    if (iptal) return;
    try { gl = glKur(tuval); } catch { gl = null; }
    if (gl) {
      onbellek.gl = gl.gl;
      // GPU belleği dolarsa tarayıcı bağlamı düşürebilir: donup kalmak yerine net hareketsiz kareye dön, sonra kur
      tuval.addEventListener("webglcontextlost", (e) => { e.preventDefault(); kayip = true; kap.classList.remove("hazir"); });
      tuval.addEventListener("webglcontextrestored", () => {
        try { gl = glKur(tuval); } catch { return; }
        onbellek.temizle();
        onbellek.gl = gl.gl;
        kayip = false;
        baslat();
      });
    }
    if (!gl) ctx2 = tuval.getContext("2d");
    boyutla();
    const OR = (A.satir - 1) / 2, OC = (A.sutun - 1) / 2;
    const orta = pozAd(OR, OC);
    await sirayla([`b/${orta}.webp`, `p/${orta}.webp`, `f/${orta}.webp`], 3);
    baslat();
    const yakin = ([r, c]) => Math.hypot(r - OR, (c - OC) * 0.75);
    const tum = [];
    for (let r = 0; r < A.satir; r++) for (let c = 0; c < A.sutun; c++) tum.push([r, c]);
    tum.sort((a, b) => yakin(a) - yakin(b));
    // önce tüm tabanlar (seyrek ızgara önce), sonra yamalar ve akışlar (merkezden dışa)
    const seyrek = tum.filter(([r, c]) => r % 2 === 1 && c % 2 === 0);
    await sirayla(seyrek.map(([r, c]) => `b/${pozAd(r, c)}.webp`));
    await sirayla(tum.flatMap(([r, c]) => [`b/${pozAd(r, c)}.webp`, `f/${pozAd(r, c)}.webp`]));
    await sirayla(tum.map(([r, c]) => `p/${pozAd(r, c)}.webp`));
  })();

  return () => {
    iptal = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    document.removeEventListener("visibilitychange", sekme);
    window.removeEventListener("pointermove", fare);
    document.removeEventListener("pointerout", cikti);
    window.removeEventListener("touchstart", dokun);
    window.removeEventListener("touchmove", dokun);
    window.removeEventListener("touchend", birak);
    window.removeEventListener("touchcancel", birak);
    window.removeEventListener("portre-bak", disBak);
    window.removeEventListener("portre-kilit", disKilit);
    onbellek.temizle();
    for (const w of isciler) w.terminate();
    for (const c of isciBekleyen.values()) c({ hata: true });
    isciBekleyen.clear();
  };
}
