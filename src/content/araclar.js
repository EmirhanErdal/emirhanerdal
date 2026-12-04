// Araç kutusu: özgeçmişteki becerilerle aynı adlar. Her aracın logosu var: simple-icons, eksikler ekLogolar.js'ten
// (cizgi: true olanlar stroke ile çizilir). Yalnız yayınlanmış kodda kanıtı olan araçlar (04.12.2026).
import { siTypescript, siJavascript, siDart, siPython, siReact, siNextdotjs, siVite, siTailwindcss, siAntdesign, siReactquery,
  siDotnet, siNodedotjs, siSupabase, siPostgresql, siFlutter, siPwa, siThreedotjs, siWebgl, siBlender, siGit,
  siGithubactions, siVercel, siClaude, siTurborepo, siLeaflet } from "simple-icons";
import { siCsharp, siSql, siWindows, siRemotion } from "@/content/ekLogolar";

const i = (ad, si) => ({ ad, yol: si.path, kutu: si.viewBox || "0 0 24 24", cizgi: !!si.cizgi, renk: si.hex === "000000" || si.hex === "FFFFFF" ? "#111" : `#${si.hex}` });

export const ARACLAR = [
  i("TypeScript", siTypescript), i("React", siReact), i("Next.js", siNextdotjs), i("C#", siCsharp), i("ASP.NET Core", siDotnet),
  i("PostgreSQL", siPostgresql), i("Supabase", siSupabase), i("Flutter", siFlutter), i("Dart", siDart), i("Node.js", siNodedotjs),
  i("JavaScript", siJavascript), i("Python", siPython), i("SQL", siSql), i("Vite", siVite), i("Tailwind CSS", siTailwindcss),
  i("Ant Design", siAntdesign), i("TanStack Query", siReactquery), i("Entity Framework Core", siDotnet), i("PWA", siPwa), i("WPF", siWindows),
  i("Three.js", siThreedotjs), i("WebGL", siWebgl), i("Blender", siBlender), i("Remotion", siRemotion), i("Git", siGit),
  i("GitHub Actions", siGithubactions), i("Vercel", siVercel), i("Turborepo", siTurborepo), i("Leaflet", siLeaflet),
  i("Claude", siClaude),
];
