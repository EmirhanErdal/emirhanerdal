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
    // React outlines large finished Suspense boundaries and moves them into place with inline <script>s, which the
    // site's CSP (script-src 'self') blocks; hydration then fell back to client rendering (React error #419).
    // A chunk size larger than any page keeps every page inline: plain HTML, no inline scripts.
    { progressiveChunkSize: Number.MAX_SAFE_INTEGER },
  );
  let html = "";
  for await (const parca of prelude) html += parca;
  return html;
}

export { routes } from "@/seo";
