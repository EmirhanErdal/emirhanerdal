### Emirhan Erdal

Full-stack software engineer in Istanbul. Open to relocation and remote work.

I build products end to end: the interface, the backend, the database and the mobile app. Most of my work is in React and TypeScript on the web, Flutter on mobile, and .NET and PostgreSQL behind them. I care about data models that keep the business rules honest and interfaces that people can use without a manual.

#### Selected work

| Project | What it is | Links |
|---|---|---|
| **tourpigo** | Travel platform: public booking site, agency panel, CRM and ERP sharing one PostgreSQL database | [Case study](https://emirhanerdal.com/work/tourpigo) |
| **Karbon** | ERP for a travel company: finance on a double-entry ledger, purchasing, operations, invoicing and reporting | [Case study](https://emirhanerdal.com/work/karbon) |
| **PERAMAR** | Role-based operations app for supermarket chains, from shelf staff to the owner | [Case study](https://emirhanerdal.com/work/peramar) · [Demo](https://perabayt.github.io/peramar/) · [Repo](https://github.com/EmirhanErdal/peramar) |
| **Pera Online** | Grocery delivery system: customer, picker and courier apps plus a store panel on one live order flow | [Case study](https://emirhanerdal.com/work/pera-online) · [Demo](https://perabayt.github.io/pera-online/) |
| **Denetim Cebi** | Offline-first field audit PWA with checklists, photos, signatures and automatic reports | [Case study](https://emirhanerdal.com/work/denetim-cebi) · [App](https://perabayt.github.io/denetim-cebi/) · [Repo](https://github.com/EmirhanErdal/denetim-cebi) |

More on [emirhanerdal.com](https://emirhanerdal.com).

#### Core stack

TypeScript · React · Next.js · Node.js · C#/.NET · PostgreSQL · Supabase · Flutter/Dart · GitHub Actions

#### Contact

[emirhanerdal.com](https://emirhanerdal.com) · [LinkedIn](https://www.linkedin.com/in/emirhanerdal/) · [emirhanerdal49@gmail.com](mailto:emirhanerdal49@gmail.com)

---

<details>
<summary><strong>About this repository: the source of emirhanerdal.com</strong></summary>

<br />

<p align="center">
  <img src="public/og.png" alt="Emirhan Erdal, full-stack software engineer" width="720" />
</p>

Case studies, résumé and small interactive experiments, in English (`/`) and Turkish (`/tr`).

#### Stack

| | |
|---|---|
| UI | React 19, React Router 7, Framer Motion |
| Rendering | Every route is prerendered to static HTML at build time (own title, description, canonical, hreflang and Open Graph tags), then hydrated |
| Build | Vite 8, vite-imagetools (WebP + `srcset`) |
| Graphics | WebGL2 live portrait that follows the cursor (loaded after first paint), Canvas, Web Workers, Matter.js physics |
| Hosting | Vercel (static, no server code), Vercel Web Analytics (cookieless) |
| CI | GitHub Actions (pinned to commit SHAs): clean install without install scripts, lint, build and `npm audit` on every push and pull request; a scheduled check compares the live site's security headers and scripts with the latest build; Dependabot for npm and GitHub Actions |
| Security | Strict CSP with Trusted Types (no `innerHTML`, no `eval`, no third-party origins), Subresource Integrity on the entry script, cross-origin isolation (COOP + COEP), HSTS with preload, `security.txt` |

#### Run locally

```bash
npm ci
npm run dev       # http://localhost:4600
npm run lint
npm run build     # client build, server build, then prerender into dist/
npm run preview   # http://localhost:4601
```

Node version: see [`.nvmrc`](.nvmrc) (Node 24; `package.json` requires Node 22 or newer).

#### Structure

```
src/
  pages/            one file per route (Ev, Isler, Vaka, Hakkimda, Ozgecmis, LabSayfa, Yok)
  components/       a/ (site UI), portrait/ (WebGL portrait engine), lab/ (Lab experiments)
  content/          all copy and data, EN + TR side by side
  styles/           one stylesheet per area, tokens in a.css
  entry-server.jsx  build-time render entry
  seo.js            title and description of every route, shared by the build and the browser
scripts/            prerender.mjs: writes one HTML file per route
public/             portrait frames, CV PDFs, device frames, security.txt, robots, sitemap
tools/              CV PDF export, MacBook screen frames
```

#### Security

Static site with a strict Content Security Policy, HSTS, `frame-ancestors 'none'`, a locked-down
Permissions Policy and no third-party scripts. Headers live in [`vercel.json`](vercel.json).
Found something? See [SECURITY.md](SECURITY.md).

#### License

© 2026 Emirhan Erdal. All rights reserved. See [LICENSE](LICENSE).

</details>
