// Tuzak yolları: saldırı taramalarının denediği adresler (WordPress, .env, .git, phpMyAdmin, *.php, yedek dosyaları).
// Yayında vercel.json "rewrites" bunları public/yakalandin.html'e çevirir (cleanUrls açık olduğu için hedef "/yakalandin"); burada aynı kural geliştirme ve önizleme
// sunucusu için (vite.config.js). İkisi tools/tuzak-dogrula.mjs ile karşılaştırılır; birini değiştirirsen ötekini de değiştir.
export const TUZAK = new RegExp([
  String.raw`^/(?:wp-admin|wp-content|wp-includes|wordpress|admin|administrator|phpmyadmin|pma|myadmin|adminer|cgi-bin|vendor|actuator|console|debug|server-status|server-info|\.aws|\.ssh|\.vscode|\.idea|\.svn|\.hg)(?:/.*)?$`,
  String.raw`^/(?:wp-login\.php|xmlrpc\.php|\.env.*|\.git.*|\.htaccess|\.htpasswd|\.DS_Store|\.npmrc|etc/passwd|config\.json|config\.yml|docker-compose\.yml|(?:phpmyadmin|pma|myadmin|adminer)\.php)$`,
  String.raw`^/.*\.(?:php|asp|aspx|jsp|cgi|sql|bak|old|sqlite|db)$`,
  String.raw`^/(?:backup|backups|dump|db|database|site)\.(?:zip|tar|tar\.gz|gz|rar|7z)$`,
].join("|"));

// Vite eklentisi: tuzak yolunda yakalandin.html'i aynı adreste döndürür (yayındaki gibi)
export const tuzakEklentisi = (sayfaYolu) => {
  const ara = async (req, res, next) => {
    const yol = decodeURIComponent((req.url || "/").split("?")[0]);
    if (!TUZAK.test(yol)) return next();
    const { readFile } = await import("node:fs/promises");
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    res.end(await readFile(sayfaYolu));
  };
  return { name: "tuzak", configureServer: (s) => { s.middlewares.use(ara); }, configurePreviewServer: (s) => { s.middlewares.use(ara); } };
};
