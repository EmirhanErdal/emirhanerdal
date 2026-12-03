// Ken Perlin'in "improved noise" (2002) algoritmasının tohumlanabilir 3B sürümü. Permütasyon tablosu küçük bir
// sözde rastgele üreteçle (mulberry32) karıştırılır; aynı tohum hep aynı alanı verir. Çıktı yaklaşık [-1, 1].

const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export function perlin(tohum = 1) {
  const r = mulberry32(tohum), p = new Uint8Array(512), t = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  for (let i = 0; i < 512; i++) p[i] = t[i & 255];
  const yumusat = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  const ara = (a, b, x) => a + x * (b - a);
  const egim = (h, x, y, z) => {
    const k = h & 15, u = k < 8 ? x : y, v = k < 4 ? y : k === 12 || k === 14 ? x : z;
    return ((k & 1) ? -u : u) + ((k & 2) ? -v : v);
  };
  return (x, y, z) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255;
    x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = yumusat(x), v = yumusat(y), w = yumusat(z);
    const A = p[X] + Y, AA = p[A] + Z, AB = p[A + 1] + Z, B = p[X + 1] + Y, BA = p[B] + Z, BB = p[B + 1] + Z;
    return ara(
      ara(ara(egim(p[AA], x, y, z), egim(p[BA], x - 1, y, z), u), ara(egim(p[AB], x, y - 1, z), egim(p[BB], x - 1, y - 1, z), u), v),
      ara(ara(egim(p[AA + 1], x, y, z - 1), egim(p[BA + 1], x - 1, y, z - 1), u), ara(egim(p[AB + 1], x, y - 1, z - 1), egim(p[BB + 1], x - 1, y - 1, z - 1), u), v),
      w,
    );
  };
}
