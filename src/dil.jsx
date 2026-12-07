import { createContext, useContext } from "react";
import { METIN } from "@/content/site";
import { SAYFA } from "@/content/sayfalar";

// Dil adresten gelir: "/" Türkçe (ana dil, 07.12.2026), "/en" İngilizce. Bileşenler useDil() ile metinleri alır.
export const DilBaglam = createContext(METIN.tr);
export const useDil = () => useContext(DilBaglam);
// İç sayfaların metinleri (işler, vaka, hakkımda, özgeçmiş, lab, 404)
export const useSayfa = () => SAYFA[useContext(DilBaglam).dil];
export const dilYolu = (dil, yol = "/") => (dil === "en" ? `/en${yol === "/" ? "" : yol}` : yol);
// Aynı sayfanın öteki dildeki adresi
export const otekiDil = (dil, yol) => (dil === "en" ? (yol.replace(/^\/en(?=\/|$)/, "") || "/") : `/en${yol === "/" ? "" : yol}`);
// Sayılar sayfanın diliyle biçimlenir (tarayıcının diliyle değil): önceden çizim ile hidrasyon aynı metni üretir.
export const useSayiBicim = () => {
  const yerel = useContext(DilBaglam).dil === "tr" ? "tr-TR" : "en-US";
  return (n) => n.toLocaleString(yerel);
};
