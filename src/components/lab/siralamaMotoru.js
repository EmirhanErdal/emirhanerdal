// Sıralama algoritmaları üreteç (generator) olarak: her adımda ne yaptıklarını bildirirler, görselleştirici bu adımları
// istediği hızda oynatır. İşlemler: ["k", i, j] karşılaştırma, ["d", i, j] takas, ["y", i, deger] yazma.
// Dizi yerinde değiştirilir; birleştirme sıralaması yardımcı dizi kullanır ve sonucu "y" ile geri yazar.

function* kabarcik(a) {
  for (let n = a.length; n > 1; n--) {
    let takas = false;
    for (let i = 1; i < n; i++) {
      yield ["k", i - 1, i];
      if (a[i - 1] > a[i]) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; takas = true; yield ["d", i - 1, i]; }
    }
    if (!takas) return;
  }
}

function* ekleme(a) {
  for (let i = 1; i < a.length; i++) {
    for (let j = i; j > 0; j--) {
      yield ["k", j - 1, j];
      if (a[j - 1] <= a[j]) break;
      [a[j - 1], a[j]] = [a[j], a[j - 1]]; yield ["d", j - 1, j];
    }
  }
}

function* hizli(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;
  // Üçün ortancası pivot: sıralı girdide en kötü duruma düşmesin
  const m = (lo + hi) >> 1;
  if (a[m] < a[lo]) { [a[m], a[lo]] = [a[lo], a[m]]; yield ["d", lo, m]; }
  if (a[hi] < a[lo]) { [a[hi], a[lo]] = [a[lo], a[hi]]; yield ["d", lo, hi]; }
  if (a[m] < a[hi]) { [a[m], a[hi]] = [a[hi], a[m]]; yield ["d", m, hi]; }
  const pivot = a[hi];
  let i = lo;
  for (let j = lo; j < hi; j++) {
    yield ["k", j, hi];
    if (a[j] < pivot) { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; yield ["d", i, j]; } i++; }
  }
  if (i !== hi) { [a[i], a[hi]] = [a[hi], a[i]]; yield ["d", i, hi]; }
  yield* hizli(a, lo, i - 1);
  yield* hizli(a, i + 1, hi);
}

function* birlestirme(a, lo = 0, hi = a.length) {
  if (hi - lo < 2) return;
  const m = (lo + hi) >> 1;
  yield* birlestirme(a, lo, m);
  yield* birlestirme(a, m, hi);
  const sol = a.slice(lo, m), sag = a.slice(m, hi);
  let i = 0, j = 0, k = lo;
  while (i < sol.length && j < sag.length) {
    yield ["k", lo + i, m + j];
    a[k] = sol[i] <= sag[j] ? sol[i++] : sag[j++];
    yield ["y", k, a[k]]; k++;
  }
  while (i < sol.length) { a[k] = sol[i++]; yield ["y", k, a[k]]; k++; }
  while (j < sag.length) { a[k] = sag[j++]; yield ["y", k, a[k]]; k++; }
}

function* yigin(a) {
  const n = a.length;
  function* asagi(i, son) {
    for (;;) {
      const l = 2 * i + 1, r = l + 1;
      let b = i;
      if (l < son) { yield ["k", l, b]; if (a[l] > a[b]) b = l; }
      if (r < son) { yield ["k", r, b]; if (a[r] > a[b]) b = r; }
      if (b === i) return;
      [a[i], a[b]] = [a[b], a[i]]; yield ["d", i, b]; i = b;
    }
  }
  for (let i = (n >> 1) - 1; i >= 0; i--) yield* asagi(i, n);
  for (let son = n - 1; son > 0; son--) {
    [a[0], a[son]] = [a[son], a[0]]; yield ["d", 0, son];
    yield* asagi(0, son);
  }
}

export const ALGORITMALAR = { kabarcik, ekleme, hizli, birlestirme, yigin };
