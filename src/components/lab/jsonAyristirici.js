// Elle yazılmış özyinelemeli iniş (recursive descent) JSON ayrıştırıcı. RFC 8259'a uyar; hata olduğunda tam konumu
// (satır, sütun) ve ne beklendiğini döndürür. JSON.parse'ın tarayıcıdan tarayıcıya değişen hata metinlerine
// güvenmemek için yazıldı. Hata nesnesi: { kod, x, konum, satir, sutun }.

export class JsonHatasi extends Error {
  constructor(kod, x, konum, metin) {
    super(kod);
    this.kod = kod; this.x = x; this.konum = konum;
    const once = metin.slice(0, konum).split("\n");
    this.satir = once.length; this.sutun = once[once.length - 1].length + 1;
  }
}

export function ayristir(metin) {
  let i = 0, enDerin = 0, anahtar = 0;
  const hata = (kod, x) => { throw new JsonHatasi(i >= metin.length && kod !== "fazla" ? "bitis" : kod, x, i, metin); };
  const bosluk = () => { while (i < metin.length && " \t\n\r".includes(metin[i])) i++; };
  const bekle = (ch) => { if (metin[i] !== ch) hata("bekle", `'${ch}'`); i++; };

  const deger = (d) => {
    bosluk();
    enDerin = Math.max(enDerin, d);
    const ch = metin[i];
    if (ch === "{") return nesne(d + 1);
    if (ch === "[") return dizi(d + 1);
    if (ch === '"') return dizge();
    if (ch === "-" || (ch >= "0" && ch <= "9")) return sayi();
    for (const [s, v] of [["true", true], ["false", false], ["null", null]]) if (metin.startsWith(s, i)) { i += s.length; return v; }
    if (i >= metin.length) hata("bitis");
    hata("karakter", JSON.stringify(ch));
  };
  const nesne = (d) => {
    i++; const o = {}; bosluk();
    if (metin[i] === "}") { i++; return o; }
    for (;;) {
      bosluk();
      if (metin[i] !== '"') hata("bekle", "'\"'");
      const k = dizge(); anahtar++;
      bosluk(); bekle(":");
      // "__proto__" gibi anahtarlar prototipi değiştirmesin: düz özellik olarak tanımla
      Object.defineProperty(o, k, { value: deger(d), enumerable: true, writable: true, configurable: true });
      bosluk();
      if (metin[i] === ",") { i++; continue; }
      if (metin[i] === "}") { i++; return o; }
      hata("bekle", "',' / '}'");
    }
  };
  const dizi = (d) => {
    i++; const a = []; bosluk();
    if (metin[i] === "]") { i++; return a; }
    for (;;) {
      a.push(deger(d));
      bosluk();
      if (metin[i] === ",") { i++; continue; }
      if (metin[i] === "]") { i++; return a; }
      hata("bekle", "',' / ']'");
    }
  };
  const dizge = () => {
    i++; let s = "";
    for (;;) {
      if (i >= metin.length) hata("bitis");
      const ch = metin[i];
      if (ch === '"') { i++; return s; }
      if (ch < " ") hata("kontrol");
      if (ch === "\\") {
        const e = metin[i + 1];
        const tek = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" }[e];
        if (tek !== undefined) { s += tek; i += 2; continue; }
        if (e === "u" && /^[0-9a-fA-F]{4}$/.test(metin.slice(i + 2, i + 6))) { s += String.fromCharCode(parseInt(metin.slice(i + 2, i + 6), 16)); i += 6; continue; }
        i++; hata("kacis");
      }
      s += ch; i++;
    }
  };
  const sayi = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(metin.slice(i, i + 400));
    if (!m) { i++; hata("sayi"); }
    i += m[0].length;
    return Number(m[0]);
  };

  const v = deger(0);
  bosluk();
  if (i < metin.length) hata("fazla");
  return { deger: v, derinlik: enDerin, anahtar };
}

export const anahtarSirala = (v) => {
  if (Array.isArray(v)) return v.map(anahtarSirala);
  if (v && typeof v === "object") return Object.fromEntries(Object.keys(v).sort((a, b) => a.localeCompare(b)).map((k) => [k, anahtarSirala(v[k])]));
  return v;
};
