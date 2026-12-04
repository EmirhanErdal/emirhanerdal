import React from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "@/App";
import "@/styles/base.css";

// Geliştirici araçlarını açanlara küçük bir selam (yalnız yayındaki sürümde; tarayıcı diline göre TR/EN)
if (import.meta.env.PROD) {
  const tr = location.pathname.startsWith("/tr") || (navigator.language || "").toLowerCase().startsWith("tr");
  console.log(
    `%ce_%c ${tr ? "Kaynak koduna mı bakıyorsun? Ben de öyle yapardım." : "Reading the source? I'd do the same."}
` +
      `${tr ? "Birlikte bir şey yapalım" : "Let's build something together"}: emirhanerdal49@gmail.com`,
    "font: 700 22px ui-monospace, monospace; color: #0071e3",
    "font: 13px ui-monospace, monospace; color: inherit",
  );
}

// Vercel Web Analytics: cookieless page views, served from this origin (fits the CSP). Production only; it needs
// Web Analytics turned on for the project in the Vercel dashboard, otherwise the script is a harmless 404.
if (import.meta.env.PROD) {
  const olcum = document.createElement("script");
  olcum.defer = true;
  olcum.src = "/_vercel/insights/script.js";
  document.head.appendChild(olcum);
}

// The "tourpigo" wordmark font (a 8-letter subset) is not needed for the first paint: load it without blocking.
const yaziTipi = document.createElement("link");
yaziTipi.rel = "stylesheet";
yaziTipi.href = "https://fonts.googleapis.com/css2?family=Zen+Dots&text=tourpigo&display=swap";
document.head.appendChild(yaziTipi);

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
