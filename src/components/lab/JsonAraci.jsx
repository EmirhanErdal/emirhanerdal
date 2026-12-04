import React, { useMemo, useState } from "react";
import { ayristir, anahtarSirala, JsonHatasi } from "./jsonAyristirici";
import { useSayiBicim } from "@/dil";

// 20 · JSON ayrıştırıcı: jsonAyristirici.js'teki elle yazılmış ayrıştırıcı her tuşta çalışır. Hata varsa satır/sütun
// ve hatalı satırın altında bir imleç gösterilir. Biçimlendirme, küçültme ve anahtar sıralama yalnız geçerli JSON'da açık.

const ORNEK = `{
  "deney": "JSON",
  "yazildigi_dil": "JavaScript",
  "bagimlilik": [],
  "ozellikler": {
    "satir_sutun": true,
    "anahtar_sirala": true
  },
  "etiketler": ["parser", "hata",],
  "surum": 1.0
}`;

const JsonAraci = ({ m }) => {
  const bicim = useSayiBicim();
  const [metin, setMetin] = useState(ORNEK);
  const sonuc = useMemo(() => {
    if (!metin.trim()) return null;
    try { return ayristir(metin); } catch (e) { if (e instanceof JsonHatasi) return { hata: e }; throw e; }
  }, [metin]);

  const yaz = (v, bosluk) => setMetin(JSON.stringify(v, null, bosluk));
  const h = sonuc?.hata;
  let imlec = null;
  if (h) {
    const satir = metin.split("\n")[h.satir - 1] ?? "", bas = Math.max(0, h.sutun - 41), parca = satir.slice(bas, bas + 80).replace(/\t/g, " ");
    imlec = `${String(h.satir).padStart(3)} | ${parca}\n    | ${" ".repeat(Math.max(0, h.sutun - 1 - bas))}`;
  }
  const mesaj = h ? (m.hata[h.kod] || h.kod).replace("{x}", h.x ?? "") : "";
  const bayt = new TextEncoder().encode(metin).length;

  return (
    <>
      <div className="lbd-dugmeler">
        <button type="button" className="lbd-dugme ana" disabled={!sonuc || !!h} onClick={() => yaz(sonuc.deger, 2)}>{m.bicimlendir}</button>
        <button type="button" className="lbd-dugme" disabled={!sonuc || !!h} onClick={() => yaz(sonuc.deger)}>{m.kucult}</button>
        <button type="button" className="lbd-dugme" disabled={!sonuc || !!h} onClick={() => yaz(anahtarSirala(sonuc.deger), 2)}>{m.sirala}</button>
      </div>
      <div className="lbd-json">
        <textarea className="lbd-alan mono" value={metin} onChange={(e) => setMetin(e.target.value.slice(0, 200000))} spellCheck="false" autoComplete="off" aria-label="JSON" aria-invalid={!!h} />
      </div>
      {h ? (
        <div aria-live="polite">
          <p className="lbd-durum hata">{m.satir} {h.satir}, {m.sutun} {h.sutun}: {mesaj}</p>
          <pre className="lbd-imlec">{imlec}<i>^</i></pre>
        </div>
      ) : sonuc ? (
        <p className="lbd-durum iyi" aria-live="polite">{m.gecerli} · <b>{sonuc.anahtar}</b> {m.anahtar} · {m.derinlik} <b>{sonuc.derinlik}</b> · <b>{bicim(bayt)}</b> {m.bayt}</p>
      ) : <p className="lbd-durum" />}
    </>
  );
};

export default JsonAraci;
