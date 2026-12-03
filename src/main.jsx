import React from "react";
import { createRoot } from "react-dom/client";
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

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
