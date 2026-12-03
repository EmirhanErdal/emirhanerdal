<p align="center">
  <img src="public/og.png" alt="Emirhan Erdal — Full-stack software engineer" width="720" />
</p>

<h1 align="center">emirhanerdal.com</h1>

<p align="center">
  Personal site and portfolio of <strong>Emirhan Erdal</strong>, full-stack software engineer in Istanbul.<br />
  <a href="https://emirhanerdal.com">emirhanerdal.com</a> · <a href="https://emirhanerdal.com/tr">Türkçe</a> · <a href="https://www.linkedin.com/in/emirhanerdal">LinkedIn</a>
</p>

---

## Stack

| | |
|---|---|
| UI | React 19, React Router 7, Framer Motion |
| Build | Vite 8, vite-imagetools (WebP + `srcset`) |
| Graphics | WebGL2 live portrait (follows the cursor), Canvas, Web Workers |
| Languages | English (`/`) and Turkish (`/tr`), same paths |
| Hosting | Vercel (static, no server code) |

## Run locally

```bash
npm ci
npm run dev       # http://localhost:4600
npm run lint
npm run build     # output in dist/
```

Node version: see [`.nvmrc`](.nvmrc).

## Structure

```
src/
  pages/        one file per route (Ev, Isler, Vaka, Hakkimda, Ozgecmis, LabSayfa, Yok)
  components/   a/ (site UI), portrait/ (WebGL portrait engine), lab/ (Lab experiments)
  content/      all copy and data, EN + TR side by side
  styles/       one stylesheet per area, tokens in a.css
public/         portrait frames, CV PDFs, device frames, security.txt, robots, sitemap
tools/          scripts: CV PDF export, MacBook screen frames
```

## Security

Static site with a strict Content Security Policy, HSTS, `frame-ancestors 'none'`, a locked-down
Permissions Policy and no third-party scripts. Headers live in [`vercel.json`](vercel.json).
Dependencies are checked weekly by Dependabot and on every push by CI (`npm audit`).

Found something? See [SECURITY.md](SECURITY.md).

## License

© 2026 Emirhan Erdal. All rights reserved. See [LICENSE](LICENSE).
