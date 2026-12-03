// Yol bulma motoru: dört komşulu ızgarada A*, Dijkstra ve açgözlü en iyi öncelikli arama, ikili yığın (binary heap)
// öncelik kuyruğu ve yinelemeli geri izlemeli labirent üretici. Tuvalden bağımsız, saf fonksiyonlar.

class Yigin {
  constructor() { this.a = []; this.d = []; }
  get bos() { return this.a.length === 0; }
  ekle(anahtar, deger) {
    const a = this.a, d = this.d;
    let i = a.length; a.push(anahtar); d.push(deger);
    while (i > 0) {
      const u = (i - 1) >> 1;
      if (a[u] <= a[i]) break;
      [a[u], a[i]] = [a[i], a[u]]; [d[u], d[i]] = [d[i], d[u]]; i = u;
    }
  }
  al() {
    const a = this.a, d = this.d, sonuc = d[0];
    const sk = a.pop(), sd = d.pop();
    if (a.length) {
      a[0] = sk; d[0] = sd;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l] < a[m]) m = l;
        if (r < a.length && a[r] < a[m]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]]; [d[m], d[i]] = [d[i], d[m]]; i = m;
      }
    }
    return sonuc;
  }
}

/** ara({ sut, sat, duvar, bas, son }, "astar" | "dijkstra" | "acgozlu") → { sira: taranan hücreler sırayla, yol } */
export function ara({ sut, sat, duvar, bas, son }, algo) {
  const N = sut * sat;
  const g = new Float64Array(N).fill(Infinity);
  const onceki = new Int32Array(N).fill(-1);
  const kapali = new Uint8Array(N);
  const sira = [];
  const sx = son % sut, sy = (son / sut) | 0;
  const h = (i) => Math.abs((i % sut) - sx) + Math.abs(((i / sut) | 0) - sy);
  const q = new Yigin();
  g[bas] = 0;
  q.ekle(h(bas), bas);
  while (!q.bos) {
    const i = q.al();
    if (kapali[i]) continue;
    kapali[i] = 1; sira.push(i);
    if (i === son) break;
    const x = i % sut, y = (i / sut) | 0;
    for (let k = 0; k < 4; k++) {
      const nx = x + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = y + (k === 2 ? 1 : k === 3 ? -1 : 0);
      if (nx < 0 || ny < 0 || nx >= sut || ny >= sat) continue;
      const n = ny * sut + nx;
      if (duvar[n] || kapali[n]) continue;
      const yeni = g[i] + 1;
      if (yeni < g[n]) {
        g[n] = yeni; onceki[n] = i;
        // A*'da eşitlikte hedefe yakın olanı öne al (küçük h payı): daha düz yollar ve daha az tarama
        const f = algo === "dijkstra" ? yeni : algo === "acgozlu" ? h(n) : yeni + h(n) * 1.0001;
        q.ekle(f, n);
      }
    }
  }
  const yol = [];
  if (kapali[son]) for (let i = son; i !== -1; i = onceki[i]) yol.push(i);
  yol.reverse();
  return { sira, yol };
}

/** Yinelemeli geri izleme ile labirent: tek sayılı hücreler oda, aradakiler duvar */
export function labirent(sut, sat) {
  const duvar = new Uint8Array(sut * sat).fill(1);
  const ac = (x, y) => { duvar[y * sut + x] = 0; };
  const yigin = [[1, 1]];
  ac(1, 1);
  const yonler = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  while (yigin.length) {
    const [x, y] = yigin[yigin.length - 1];
    const adaylar = yonler.map(([dx, dy]) => [x + dx, y + dy, dx, dy])
      .filter(([nx, ny]) => nx > 0 && ny > 0 && nx < sut - 1 && ny < sat - 1 && duvar[ny * sut + nx]);
    if (!adaylar.length) { yigin.pop(); continue; }
    const [nx, ny, dx, dy] = adaylar[(Math.random() * adaylar.length) | 0];
    ac(x + dx / 2, y + dy / 2); ac(nx, ny);
    yigin.push([nx, ny]);
  }
  // Birkaç ek geçit: tek çözümlü labirentte algoritmalar arasındaki fark görünmez
  for (let k = 0; k < (sut * sat) / 40; k++) {
    const x = 1 + ((Math.random() * (sut - 2)) | 0), y = 1 + ((Math.random() * (sat - 2)) | 0);
    if ((x + y) % 2 === 1) duvar[y * sut + x] = 0;
  }
  return duvar;
}
