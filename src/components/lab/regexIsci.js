// Regex iş parçacığı (Web Worker): desen ana iş parçacığından ayrı çalışır. Felaket geri izleme (ör. ^(a+)+$) burada
// saniyelerce sürebilir; ana taraf belirli bir sürede yanıt alamazsa bu iş parçacığını sonlandırır, sayfa hiç donmaz.

self.onmessage = (e) => {
  const { id, kaynak, bayrak, metin } = e.data;
  try {
    const genel = bayrak.includes("g");
    const re = new RegExp(kaynak, genel ? bayrak : bayrak + "g");
    const sonuc = [];
    let m;
    while ((m = re.exec(metin)) && sonuc.length < 500) {
      sonuc.push({ i: m.index, l: m[0].length, g: m.slice(1).map((x) => (x === undefined ? null : x)), ad: m.groups ? { ...m.groups } : null });
      if (m[0].length === 0) re.lastIndex++;
      if (!genel) break;
    }
    self.postMessage({ id, sonuc });
  } catch (err) {
    self.postMessage({ id, hata: err.message });
  }
};
