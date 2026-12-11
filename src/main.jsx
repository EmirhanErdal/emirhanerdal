import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import "@/styles/base.css";

// Trusted Types (vercel.json CSP: require-trusted-types-for 'script'; trusted-types default): dizgeyle betik adresi
// verilen tek yer Web Worker'lar (lab ve portre). Varsayılan politika yalnız bu sitenin kendi dosyalarına izin verir;
// HTML ve betik metni üreten bir politika yok, yani innerHTML ve eval yolları kapalı kalır.
if (window.trustedTypes?.createPolicy) {
  window.trustedTypes.createPolicy("default", {
    createScriptURL: (adres) => {
      const u = new URL(adres, location.href);
      if (u.origin !== location.origin) throw new TypeError(`Trusted Types: ${u.origin} adresine izin yok`);
      return u.href;
    },
  });
}

// Geliştirici araçlarını açanlara küçük bir selam (yalnız yayındaki sürümde; sayfanın diline göre TR/EN)
if (import.meta.env.PROD) {
  const tr = !/^\/en(\/|$)/.test(location.pathname);
  console.log(
    `%ce_%c ${tr ? "Kaynak koduna mı bakıyorsun? Ben de öyle yapardım." : "Reading the source? I'd do the same."}
` +
      `${tr ? "Birlikte bir şey yapalım" : "Let's build something together"}: emirhanerdal49@gmail.com`,
    "font: 700 22px ui-monospace, monospace; color: #0071e3",
    "font: 13px ui-monospace, monospace; color: inherit",
  );
}

// Vercel Web Analytics (cookieless page views, served from this origin): a plain <script> tag added to the built HTML
// by tools/guvenlik.js, so no script element is created here (Trusted Types).

// Pages are prerendered at build time (scripts/prerender.mjs): hydrate that markup. In dev the root is empty.
const kok = document.getElementById("root");
const uygulama = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
// Unknown addresses are rewritten to the prerendered home page (vercel.json); hydrating the 404 page onto that
// markup would be a mismatch (React error 418), so a page prerendered for another path is rendered fresh instead.
const yol = location.pathname.replace(/\/+$/, "") || "/";
const cizilen = kok.dataset.yol;
if (kok.hasChildNodes() && (!cizilen || cizilen === yol)) hydrateRoot(kok, uygulama);
else {
  kok.replaceChildren();
  createRoot(kok).render(uygulama);
}
