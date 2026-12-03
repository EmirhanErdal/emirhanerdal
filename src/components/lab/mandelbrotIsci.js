// Mandelbrot iş parçacığı (Web Worker): ana iş parçacığını hiç meşgul etmeden kümeyi hesaplar.
// Önce 1/4 çözünürlükte kaba bir geçiş, sonra tam çözünürlükte şeritler gönderir. Her piksel için "yumuşak" yineleme
// sayısı döner (renk bantları oluşmasın diye); kümenin içindeki noktalar -1.

const hesapla = (gen, yuk, x0, y0, adim, enCok, dizi) => {
  for (let j = 0; j < yuk; j++) {
    const ci = y0 + j * adim;
    for (let i = 0; i < gen; i++) {
      const cr = x0 + i * adim;
      // ana kardioit ve 2. dönem diski: içeride olduğu bilinen noktaları hiç yinelemeden ele
      const q = (cr - 0.25) * (cr - 0.25) + ci * ci;
      if (q * (q + (cr - 0.25)) <= 0.25 * ci * ci || (cr + 1) * (cr + 1) + ci * ci <= 0.0625) { dizi[j * gen + i] = -1; continue; }
      let zr = 0, zi = 0, zr2 = 0, zi2 = 0, n = 0;
      while (n < enCok && zr2 + zi2 <= 256) { zi = 2 * zr * zi + ci; zr = zr2 - zi2 + cr; zr2 = zr * zr; zi2 = zi * zi; n++; }
      dizi[j * gen + i] = n >= enCok ? -1 : n + 1 - Math.log2(Math.log2(zr2 + zi2) / 2);
    }
  }
};

self.onmessage = (e) => {
  const { gen, yuk, cx, cy, olcek, enCok } = e.data;
  const x0 = cx - (gen / 2) * olcek, y0 = cy - (yuk / 2) * olcek;
  // kaba geçiş
  const kg = Math.ceil(gen / 4), ky = Math.ceil(yuk / 4), kaba = new Float32Array(kg * ky);
  hesapla(kg, ky, x0, y0, olcek * 4, enCok, kaba);
  self.postMessage({ kaba: true, gen: kg, yuk: ky, veri: kaba }, [kaba.buffer]);
  // tam çözünürlük, şerit şerit
  const serit = Math.max(8, Math.floor(60000 / gen));
  for (let y = 0; y < yuk; y += serit) {
    const h = Math.min(serit, yuk - y), veri = new Float32Array(gen * h);
    hesapla(gen, h, x0, y0 + y * olcek, olcek, enCok, veri);
    self.postMessage({ kaba: false, y, h, gen, veri }, [veri.buffer]);
  }
  self.postMessage({ bitti: true });
};
