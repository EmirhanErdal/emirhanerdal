import React from "react";
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import App from "@/App";

// Build-time prerender entry (scripts/prerender.mjs). Renders one route to static HTML so the first paint, search
// engines and link previews get real content; the browser then hydrates the same markup (main.jsx).
export async function render(url) {
  const { prelude } = await prerenderToNodeStream(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
  );
  let html = "";
  for await (const parca of prelude) html += parca;
  return html;
}

export { routes } from "@/seo";
