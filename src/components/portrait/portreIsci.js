// Portre kareleri için arka plan iş parçacığı (yalnız Safari / WebKit'te kullanılır, bkz. portreMotoru.js).
//
// Safari createImageBitmap ile görüntü çözmenin bir kısmını ana iş parçacığında yapar (ölçüm: aynı anda iki kare
// çözülürken sayfa 90 ms'ye kadar donuyordu) ve ImageBitmap'i dokuya yüklerken de pikselleri ana iş parçacığında
// dönüştürür (~8 ms). Burada kare çözülür, ekrandaki boyuta küçültülür ve hazır ham piksel (önceden çarpılmış alfa,
// RGBA) olarak geri gönderilir; ana iş parçacığı yalnız texSubImage2D çağırır (~0–1 ms).
//
// İstek:  { id, blob, w, h, carp }   (w, h: istenen boyut; carp: alfa önceden çarpılsın mı)
// Yanıt:  { id, w, h, veri: ArrayBuffer } ya da { id, hata: true }

let tuval = null;
let ctx = null;

self.onmessage = async (e) => {
  const { id, blob, w, h, carp } = e.data;
  try {
    const bm = await createImageBitmap(blob, {
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
      ...(w && h ? { resizeWidth: w, resizeHeight: h, resizeQuality: "high" } : {}),
    });
    const gw = bm.width, gh = bm.height;
    if (!tuval || tuval.width !== gw || tuval.height !== gh) {
      tuval = new OffscreenCanvas(gw, gh);
      ctx = tuval.getContext("2d", { willReadFrequently: true });
    }
    ctx.clearRect(0, 0, gw, gh);
    ctx.drawImage(bm, 0, 0);
    bm.close();
    const veri = ctx.getImageData(0, 0, gw, gh).data;
    if (carp) {
      // WebGL'e ham dizi verilince UNPACK_PREMULTIPLY_ALPHA uygulanmaz: alfa burada çarpılır
      for (let i = 0; i < veri.length; i += 4) {
        const a = veri[i + 3];
        if (a === 255) continue;
        if (a === 0) { veri[i] = 0; veri[i + 1] = 0; veri[i + 2] = 0; continue; }
        veri[i] = (veri[i] * a + 127) / 255;
        veri[i + 1] = (veri[i + 1] * a + 127) / 255;
        veri[i + 2] = (veri[i + 2] * a + 127) / 255;
      }
    }
    self.postMessage({ id, w: gw, h: gh, veri: veri.buffer }, [veri.buffer]);
  } catch {
    self.postMessage({ id, hata: true });
  }
};
