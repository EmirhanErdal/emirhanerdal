import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDil, dilYolu } from "@/dil";
import { ILETISIM, DENEYIM } from "@/content/site";
import { PROJELER, projeAdi } from "@/content/projeler";
import { useImlec } from "@/components/a/parcalar";
import { karincalar, yercekimi, kodYagmuru, konfeti, temaYap, hareketAzalt } from "./efektler";
import { kartvizitAc } from "@/components/a/kartvizitAc";
import { useIstemci } from "@/hooks/useIstemci";
import "@/styles/a-terminal.css";

// Laboratuvar terminali (macOS Terminal görünümü). Gerçek komutlar; bazıları sayfanın kendisini değiştirir:
// ants (karıncalar ekrana çıkar ve imlece koşar), gravity (görünen her şey düşer, sonra yerine döner), dark/light
// (bütün sayfanın teması), matrix (bu dosyanın kaynak koduyla yağmur), sudo hire-me
// (konfeti + e-posta). Bilinmeyen cümleler küçük bir soru-cevap ile yanıtlanır. Yazarken komutun devamı gri bir
// gölge olarak belirir (Tab ya da → kabul eder); imleç harfler arasında süzülür; yanıt satırları sırayla akar.
// Alttaki önerilere dokununca komut terminale harf harf yazılır. Kırmızı düğme pencereyi kapatır
// (Dock'tan geri açılır), sarı küçültür, yeşil tam ekran yapar. Tab tamamlar, ↑/↓ geçmişte gezer.
const ONERI = ["ants", "gravity", "dark", "matrix", "neofetch", "open karbon", "sudo hire-me"];
const KOMUTLAR = ["help", "whoami", "ls", "projects", "open", "cat about.txt", "git log", "stack", "neofetch", "contact", "card", "cv", "ants", "gravity", "dark", "light", "matrix", "sudo hire-me", "history", "date", "echo", "clear", "exit"];
const LOGO = ["   ___  ___ ", "  / _ \\/ _ \\", " |  __/  __/", "  \\___|\\___|", ""];
const sade = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9]/g, "");
const uzaklik = (a, b) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const tarayici = () => {
  const u = navigator.userAgent;
  const os = /Windows/.test(u) ? "Windows" : /Mac OS X/.test(u) ? (/(iPhone|iPad)/.test(u) ? "iOS" : "macOS") : /Android/.test(u) ? "Android" : /Linux/.test(u) ? "Linux" : "Unknown";
  const br = /Edg\//.test(u) ? "Edge" : /OPR\//.test(u) ? "Opera" : /Chrome\//.test(u) ? "Chrome" : /Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "Browser";
  return { os, br };
};
const ACILIS = performance.now();
const calismaSuresi = () => { const g = performance.now() - ACILIS; return [Math.floor(g / 60000), Math.floor((g / 1000) % 60)]; };

const Terminal = () => {
  const m = useDil();
  const d = m.dil;
  const tr = d === "tr";
  const git = useNavigate();
  // filled after mount so the prerendered markup and the first client render match
  const istemci = useIstemci();
  const [ilkTarih] = useState(() => new Date().toDateString());
  const girisTarihi = istemci ? ilkTarih : "";
  const [satirlar, setSatirlar] = useState([]);
  const [girdi, setGirdi] = useState("");
  const [durum, setDurum] = useState("acik"); // acik | kapali | kucuk
  const [tam, setTam] = useState(false);
  const [sallan, setSallan] = useState(false);
  const gecmis = useRef([]);
  const gIndis = useRef(-1);
  const govde = useRef(null);
  const alan = useRef(null);
  const pencere = useRef(null);
  const tanitildi = useRef(false);
  const mesgul = useRef(false);
  const yaziyor = useRef(false);
  const zaman = useRef([]);
  const [konum, setKonum] = useState(0);
  const [odakta, setOdakta] = useState(false);
  useImlec(pencere);
  const koy = (v) => { setGirdi(v); setKonum(v.length); };
  useEffect(() => () => zaman.current.forEach(clearTimeout), []);

  const yaz = useCallback((...l) => setSatirlar((s) => [...s, ...l.map((x, g) => ({ ...(typeof x === "string" ? { t: x } : x), g }))]), []);
  useEffect(() => { govde.current?.scrollTo({ top: govde.current.scrollHeight, behavior: "smooth" }); }, [satirlar]);
  useEffect(() => {
    if (!tam) return undefined;
    const t = (e) => { if (e.key === "Escape") setTam(false); };
    window.addEventListener("keydown", t);
    document.documentElement.classList.add("menu-acik");
    return () => { window.removeEventListener("keydown", t); document.documentElement.classList.remove("menu-acik"); };
  }, [tam]);

  const projeBul = (ad) => {
    const s = sade(ad);
    return PROJELER.find((x) => sade(x.slug) === s || sade(projeAdi(x, d)) === s) || PROJELER.find((x) => s.length > 2 && (sade(x.slug).startsWith(s) || sade(projeAdi(x, d)).startsWith(s)));
  };
  const L = (en, trm) => (tr ? trm : en);

  const cevap = (k, ham) => {
    const [bas, ...arg] = k.split(" ");
    const a = arg.join(" ");
    const efektYok = () => yaz({ t: L("Your system asks for reduced motion, so I'll skip the show.", "Sisteminiz azaltılmış hareket istiyor; gösteriyi atlıyorum."), s: "soluk" });
    switch (k) {
      case "help":
        return yaz(
          { t: L("Everyday", "Temel"), s: "baslik" },
          "  whoami · ls · projects · open <name> · cat about.txt · git log · stack · contact · card · cv",
          { t: L("Try these — they change this page", "Bunları deneyin: bu sayfayı değiştirir"), s: "baslik" },
          "  ants · gravity · dark · light · matrix · sudo hire-me",
          { t: L("Also", "Ayrıca"), s: "baslik" },
          "  neofetch · history · date · echo · clear · exit",
          { t: L("Or just ask me something — “are you open to relocation?”", "Ya da bir şey sorun: “taşınmaya açık mısın?”"), s: "soluk" },
        );
      case "whoami":
        return yaz({ t: `Emirhan Erdal — ${m.hero.etiket}`, s: "vurgu" }, `${m.hero.konum} · ${m.durum}`, m.hero.metin);
      case "ls":
        return yaz("about.txt   projects/   experience.log   resume.pdf   contact.vcf");
      case "ls projects": case "ls projects/": case "projects": {
        const urun = PROJELER.filter((x) => x.tur === "urun");
        return yaz(
          { t: L(`${PROJELER.length} projects · ${urun.length} with case studies`, `${PROJELER.length} proje · ${urun.length} tanesinin vaka sayfası var`), s: "baslik" },
          ...urun.map((x) => `  ${x.slug.padEnd(14)}${x.kast[d]}`),
          { t: L(`  …and ${PROJELER.length - urun.length} more: websites, apps, films. Try 'open ajwa' or 'open perart'.`, `  …ve ${PROJELER.length - urun.length} tane daha: siteler, uygulamalar, filmler. 'open ajwa' ya da 'open perart' deneyin.`), s: "soluk" },
        );
      }
      case "cat about.txt": case "about":
        return yaz(...(tr ? ["Bilgisayar mühendisiyim (İnönü Üniversitesi). Ürünün tamamını sahiplenmeyi seviyorum:", "kâğıttaki akış, arayüz, API, veritabanı şeması, yayın; gerekince marka ve tanıtım filmi."] : ["Computer engineer (İnönü University). I like owning the whole product:", "the flow on paper, the interface, the API, the schema, the deploy — and the brand and film when it helps."]));
      case "git log": case "experience": {
        const eg = DENEYIM.egitim[d];
        const l = [{ tarih: eg.tarih, rol: eg.rol, yer: eg.yer }, ...[...DENEYIM[d]].reverse()];
        return yaz({ t: L("git log --reverse  (oldest first)", "git log --reverse  (en eskiden)"), s: "soluk" }, ...l.map((x, i) => ({ t: `  ${i === l.length - 1 ? "●" : "○"} ${x.tarih.padEnd(13)} ${x.rol} · ${x.yer}`, s: i >= l.length - 2 ? "vurgu" : "" })));
      }
      case "stack":
        return yaz(...m.range.alanlar.map((x) => `  ${x.ad.padEnd(22)}${x.araclar}`));
      case "contact":
        return yaz({ t: `  email     ${ILETISIM.eposta}`, href: `mailto:${ILETISIM.eposta}` }, { t: "  linkedin  linkedin.com/in/emirhanerdal", href: ILETISIM.linkedin }, { t: "  github    github.com/EmirhanErdal", href: ILETISIM.github }, { t: "  instagram instagram.com/emiranerdal", href: ILETISIM.instagram });
      case "card": case "kartvizit": case "open contact.vcf": case "cat contact.vcf":
        kartvizitAc();
        return yaz(L("Opening my business card…", "Kartvizitim açılıyor…"));
      case "cv": case "resume":
        window.open(ILETISIM.cv, "_blank", "noopener");
        return yaz(L("Opening résumé (PDF)…", "Özgeçmiş açılıyor (PDF)…"));
      case "neofetch": {
        const { os, br } = tarayici();
        const [dk, sn] = calismaSuresi();
        const bilgi = [
          { t: "emirhan@portfolio", s: "vurgu" }, "-----------------",
          `OS         ${os} (${br})`, `Screen     ${screen.width}×${screen.height}`, `Uptime     ${dk}m ${sn}s ${L("on this page", "bu sayfada")}`,
          `Shell      zsh (web)`, `Theme      ${document.documentElement.dataset.tema === "koyu" ? "Dark" : "Light"}`,
          `Timezone   ${Intl.DateTimeFormat().resolvedOptions().timeZone || "?"}`, `Projects   ${PROJELER.length}`, `Languages  EN · TR`,
        ];
        return yaz(...bilgi.map((b, i) => (typeof b === "string" ? { t: `${(LOGO[i] || "").padEnd(14)}${b}`, s: "" } : { ...b, t: `${(LOGO[i] || "").padEnd(14)}${b.t}` })), { t: `${"".padEnd(14)}● ● ● ● ●`, s: "renkli" });
      }
      case "ants": case "karinca": case "karıncalar":
        if (hareketAzalt()) return efektYok();
        return yaz(karincalar() ? L("Releasing the colony… move your cursor — they think it's a crumb.", "Koloni salınıyor… imleci gezdirin, onu kırıntı sanıyorlar.") : L("They're already out there.", "Zaten dışarıdalar."));
      case "gravity": case "yercekimi":
        if (hareketAzalt()) return efektYok();
        yaz(L("Turning gravity on. Everything comes back in a few seconds.", "Yerçekimi açılıyor. Her şey birkaç saniyede yerine döner."));
        mesgul.current = true;
        setTimeout(() => {
          yercekimi(".a-lab .a-bb-baslik, .a-lab .a-bb-alt, .lbs-deney-bas, .a-lab-not, .a-term, .a-oneri > *, .a-lab-tumu a, .a-yerel-ad, .a-yerel nav a, .a-mc-logo-btn, .a-mc-ad, .a-mc-nav > *, .a-mc-sag > *")
            .then((n) => { mesgul.current = false; if (n) yaz({ t: L(`${n} elements fell and got back up.`, `${n} parça düştü ve geri kalktı.`), s: "soluk" }); });
        }, 350);
        return undefined;
      case "dark": case "koyu":
        temaYap(true);
        return yaz(L("Dark mode on — for the whole site. Type 'light' to switch back.", "Koyu tema açık; bütün site için. Geri dönmek için 'light' yazın."));
      case "light": case "acik":
        temaYap(false);
        return yaz(L("Light mode on.", "Açık tema açık."));
      case "matrix":
        if (hareketAzalt()) return efektYok();
        kodYagmuru();
        return yaz(L("Raining this terminal's own source code. Click or Esc to wake up.", "Bu terminalin kendi kaynak kodu yağıyor. Uyanmak için tıklayın ya da Esc."));
      case "sudo hire-me": case "hire": case "hire me": case "hire-me": {
        const r = pencere.current?.getBoundingClientRect();
        if (!hareketAzalt()) konfeti(r ? r.left + r.width / 2 : innerWidth / 2, r ? r.top + 40 : innerHeight / 2);
        yaz({ t: L("[sudo] password for recruiter: ********", "[sudo] işe alımcının parolası: ********"), s: "soluk" }, { t: L("✓ Permission granted. Opening a new email…", "✓ Yetki verildi. Yeni bir e-posta açılıyor…"), s: "vurgu" });
        setTimeout(() => { window.location.href = `mailto:${ILETISIM.eposta}?subject=${encodeURIComponent(L("Let's talk about a role", "Bir rol hakkında konuşalım"))}`; }, 900);
        return undefined;
      }
      case "history":
        return yaz(...gecmis.current.slice().reverse().map((x, i) => `  ${String(i + 1).padStart(3)}  ${x}`));
      case "date":
        return yaz(new Date().toString());
      case "clear":
        return setSatirlar([]);
      case "exit":
        yaz(L("Bye! (Check the Dock.)", "Görüşürüz! (Dock'a bakın.)"));
        setTimeout(() => setDurum("kapali"), 500);
        return undefined;
      case "sudo rm -rf /": case "rm -rf /": case "rm -rf":
        setSallan(true); setTimeout(() => setSallan(false), 600);
        return yaz({ t: L("Nice try. This portfolio is read-only — like PC Audit.", "İyi deneme. Bu portfolyo salt okunur; tıpkı PC Audit gibi."), s: "hata" });
      case "vim": case "vi": case "nano":
        return yaz(L("You'd never get out. Try 'help'.", "Bir daha çıkamazsınız. 'help' yazın."));
      case "coffee": case "kahve":
        return yaz("  ( (", "   ) )", " ........", " |      |]", " \\      /", "  `----'", L("Türk kahvesi, of course.", "Türk kahvesi, tabii ki."));
      default: break;
    }
    if (bas === "open" && a) {
      const x = projeBul(a);
      if (!x) return yaz({ t: L(`No project called '${a}'. Try 'projects'.`, `'${a}' adında proje yok. 'projects' yazın.`), s: "hata" });
      if (x.vaka) { yaz(L(`Opening ${projeAdi(x, d)}…`, `${projeAdi(x, d)} açılıyor…`)); setTimeout(() => git(dilYolu(d, `/work/${x.slug}`)), 450); return undefined; }
      if (x.link) { window.open(x.link, "_blank", "noopener"); return yaz(L(`Opening ${projeAdi(x, d)} in a new tab…`, `${projeAdi(x, d)} yeni sekmede açılıyor…`)); }
      return yaz({ t: L(`${projeAdi(x, d)} isn't public yet — ${x.metin.en}`, `${projeAdi(x, d)} henüz herkese açık değil. ${x.metin.tr}`), s: "soluk" });
    }
    if (bas === "echo") return yaz(ham.slice(5));
    if (bas === "cd") return yaz(L("You're already where the good stuff is.", "Zaten en güzel yerdesiniz."));
    if (bas === "sudo") return yaz({ t: L("emirhan is not in the sudoers file. This incident will be reported. (Try 'sudo hire-me'.)", "emirhan sudoers dosyasında değil. Bu olay bildirilecek. ('sudo hire-me' deneyin.)"), s: "hata" });
    // soru-cevap: bilinen konular
    const s = ` ${k} `;
    if (/relocat|abroad|move|visa|remote|tasin|tasın|uzaktan|yurt ?dis/.test(s)) return yaz(m.hero.acik.join(" · "), L("Email me and let's talk about where.", "E-posta atın, nerede olduğunu konuşalım."));
    if (/salary|maas|ücret|ucret/.test(s)) return yaz(L("Happy to talk about it — over email.", "Konuşmaktan memnuniyet duyarım; e-postayla."));
    if (/stack|tech|framework|teknoloji|hangi dil/.test(s)) return cevap("stack");
    if (/experience|job|career|deneyim|tecrube|nerede calis/.test(s)) return cevap("git log");
    if (/contact|email|reach|mail|iletisim|ulas/.test(s)) return cevap("contact");
    if (/who are you|about you|kimsin|sen kim/.test(s)) return cevap("whoami");
    if (/project|built|portfolio|proje|ne yaptin/.test(s)) return cevap("projects");
    if (/hire|work with|ise al|calisalim/.test(s)) return cevap("sudo hire-me");
    if (/hello|^ hi |merhaba|selam/.test(s)) return yaz(L("Hi! Type 'help' to see what I can do.", "Merhaba! Neler yapabildiğimi görmek için 'help' yazın."));
    const yakin = KOMUTLAR.map((x) => [x, uzaklik(bas, x.split(" ")[0])]).sort((p, q) => p[1] - q[1])[0];
    return yaz({ t: `zsh: command not found: ${bas}${yakin && yakin[1] <= 2 ? L(` — did you mean '${yakin[0]}'?`, ` — '${yakin[0]}' mi demek istediniz?`) : L(" — try 'help'", " — 'help' yazın")}`, s: "hata" });
  };

  const calistir = (ham0, gosterme) => {
    const ham = ham0.trim();
    const k = ham.toLowerCase().replace(/\s+/g, " ");
    if (!k) { yaz({ t: "", s: "komut" }); return; }
    if (mesgul.current) return;
    gecmis.current.unshift(ham); gIndis.current = -1;
    if (!gosterme) yaz({ t: ham, s: "komut" });
    cevap(k, ham);
  };

  // ekrana ilk girişte kendi kendine "whoami" yazar (odak çalmaz)
  useEffect(() => {
    const el = pencere.current;
    if (!el) return undefined;
    let z = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || tanitildi.current) return;
      tanitildi.current = true; io.disconnect();
      const komut = "whoami";
      if (hareketAzalt()) { yaz({ t: komut, s: "komut" }); cevap(komut, komut); return; }
      [...komut].forEach((_, i) => z.push(setTimeout(() => koy(komut.slice(0, i + 1)), 500 + i * 95)));
      z.push(setTimeout(() => { koy(""); yaz({ t: komut, s: "komut" }); cevap(komut, komut); }, 500 + komut.length * 95 + 260));
      z.push(setTimeout(() => yaz({ t: L("Try ants, gravity, dark or matrix — or type help.", "ants, gravity, dark ya da matrix deneyin; ya da help yazın."), s: "ipucu" }), 500 + komut.length * 95 + 900));
    }, { threshold: 0.55 });
    io.observe(el);
    return () => { io.disconnect(); z.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // yazılanın devamı: komutlar ve "open <proje>"; yalnız imleç sondayken
  const adaylar = [...KOMUTLAR, ...PROJELER.map((x) => `open ${x.slug}`)];
  const kucukGirdi = girdi.toLowerCase();
  const tamamla = girdi && konum === girdi.length ? adaylar.find((x) => x.startsWith(kucukGirdi) && x !== kucukGirdi) : null;
  const hayalet = tamamla ? tamamla.slice(girdi.length) : "";
  const tus = (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); const g = gecmis.current; if (g.length) { gIndis.current = Math.min(g.length - 1, gIndis.current + 1); koy(g[gIndis.current]); } }
    if (e.key === "ArrowDown") { e.preventDefault(); gIndis.current = Math.max(-1, gIndis.current - 1); koy(gIndis.current < 0 ? "" : gecmis.current[gIndis.current]); }
    if (e.key === "ArrowRight" && hayalet) { e.preventDefault(); koy(tamamla); }
    if (e.key === "Tab") {
      e.preventDefault();
      if (hayalet) { koy(tamamla); return; }
      const b = adaylar.filter((x) => x.startsWith(kucukGirdi) && x !== kucukGirdi);
      if (b.length > 1 && kucukGirdi) yaz({ t: girdi, s: "komut" }, b.slice(0, 12).join("   "));
    }
    if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setSatirlar([]); }
  };
  // öneriye dokununca komut harf harf yazılır, sonra çalışır
  const yazdir = (k) => {
    if (mesgul.current || yaziyor.current) return;
    if (durum !== "acik") setDurum("acik");
    if (hareketAzalt()) { calistir(k); return; }
    yaziyor.current = true;
    const adim = Math.max(22, Math.min(48, 520 / k.length));
    [...k].forEach((_, i) => zaman.current.push(setTimeout(() => koy(k.slice(0, i + 1)), 120 + i * adim)));
    zaman.current.push(setTimeout(() => { koy(""); yaziyor.current = false; calistir(k); }, 120 + k.length * adim + 220));
  };

  const odak = () => { if (!window.getSelection()?.toString()) alan.current?.focus({ preventScroll: true }); };
  return (
    <div className="a-term-kap">
      <div ref={pencere} className={`a-term ${durum}${odakta ? " odakta" : ""}${tam ? " tam" : ""}${sallan ? " sallan" : ""}`} onClick={odak} role="region" aria-label="Terminal">
        <div className="a-term-cubuk">
          <span className="a-term-isik">
            <button type="button" className="k" aria-label={L("Close", "Kapat")} onClick={(e) => { e.stopPropagation(); setTam(false); setDurum("kapali"); }} />
            <button type="button" className="s" aria-label={L("Minimise", "Küçült")} onClick={(e) => { e.stopPropagation(); setTam(false); setDurum("kucuk"); }} />
            <button type="button" className="y" aria-label={L("Full screen", "Tam ekran")} onClick={(e) => { e.stopPropagation(); setTam((x) => !x); }} />
          </span>
          <span className="a-term-ad"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="11" rx="2.5" /><path d="M4.5 6.5l2 1.5-2 1.5M8 10h3" /></svg>emirhan — zsh{tam ? L(" — full screen · Esc", " — tam ekran · Esc") : ""}</span>
          <span className="a-term-boyut" aria-hidden="true">{tam ? "" : "80×24"}</span>
        </div>
        <div className="a-term-govde" ref={govde} aria-live="polite">
          <p className="a-term-son">Last login: {girisTarihi} on ttys001</p>
          {satirlar.map((s, i) => (s.s === "komut"
            ? <div key={i} className="a-term-satir komut" style={{ "--g": s.g }}><span className="istem"><i aria-hidden="true">➜</i> <b>~</b></span> {s.t}</div>
            : s.href
              ? <a key={i} className="a-term-satir bag" style={{ "--g": s.g }} href={s.href} target={s.href.startsWith("http") ? "_blank" : undefined} rel="noopener">{s.t}</a>
              : <div key={i} className={`a-term-satir ${s.s || ""}`} style={{ "--g": s.g }}>{s.t || " "}</div>))}
          <form className="a-term-girdi" onSubmit={(e) => { e.preventDefault(); if (yaziyor.current) return; calistir(girdi); koy(""); }}>
            <label htmlFor="a-term-alan" className="istem"><i aria-hidden="true">➜</i> <b>~</b></label>
            <span className="a-term-alan" style={{ "--c": konum, "--n": girdi.length }}>
              <input id="a-term-alan" ref={alan} value={girdi} onChange={(e) => { setGirdi(e.target.value); setKonum(e.target.selectionStart ?? e.target.value.length); }}
                onSelect={(e) => setKonum(e.currentTarget.selectionStart ?? 0)} onKeyDown={tus} onFocus={() => setOdakta(true)} onBlur={() => setOdakta(false)}
                autoComplete="off" spellCheck="false" autoCapitalize="off" enterKeyHint="go" aria-describedby={hayalet ? "a-term-oneri" : undefined} />
              {hayalet ? <span id="a-term-oneri" className="a-term-hayalet"><span className="a-gizli">{L("Suggestion: ", "Öneri: ")}{tamamla}. {L("Press Tab.", "Tab'a basın.")}</span><span aria-hidden="true">{hayalet}</span></span> : null}
              <span className={`a-term-imlec${odakta ? " odak" : ""}`} aria-hidden="true"><i key={`${girdi}|${konum}`} /></span>
            </span>
            {hayalet && odakta ? <kbd className="a-term-tab" aria-hidden="true">tab</kbd> : null}
          </form>
        </div>
      </div>
      <div className="a-oneri">
        <span>{L("Try", "Deneyin")}</span>
        {ONERI.map((k, i) => <button key={k} type="button" style={{ "--k": i }} onClick={() => yazdir(k)}><i aria-hidden="true">›</i>{k}</button>)}
      </div>
      <div className={`a-dock${durum !== "acik" ? " gorunur" : ""}`} aria-hidden={durum === "acik"}>
        <button type="button" onClick={() => setDurum("acik")} tabIndex={durum === "acik" ? -1 : 0}>
          <span className="a-dock-ikon" aria-hidden="true">&gt;_</span>
          <span>{L("Terminal is in the Dock — click to open", "Terminal Dock'ta; açmak için tıklayın")}</span>
        </button>
      </div>
    </div>
  );
};

export default Terminal;
