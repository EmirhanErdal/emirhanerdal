// Oda: terminal. Kapı yazısıyla açılan kabuk. Dosyalar, sözler ve istem şifreli pakette;
// bilinmeyen bir komuttaki kelime bir anahtarsa o adrese geçilir.
(() => {
  "use strict";
  window.ODA = window.ODA || {};
  window.ODA.terminal = function (V) {
  const el = (t, o) => { const e = document.createElement(t); if (o) for (const k in o) { if (k === "metin") e.textContent = o[k]; else e.setAttribute(k, o[k]); } return e; };

  const ISTEM = V.istem;
  const ISCRIZIONE = V.iscrizione;
  const DOSYALAR = V.dosyalar;
  const GORUNUR = V.gorunur;
  const GIZLI = Object.keys(DOSYALAR).filter(a => a.startsWith("."));
  const KOMUTLAR = ["cat", "cd", "clear", "echo", "exit", "help", "ls", "pwd", "wc", "whoami"];

  const SOZ = V.soz;

  const ekran = el("main", { class: "ekran", id: "ekran", "aria-live": "polite" });
  const cikti = el("div", { id: "cikti" });
  const satir = el("div", { class: "satir giris", id: "satir" }); satir.hidden = true;
  const yazi = el("span", { id: "yazi" });
  satir.append(el("span", { class: "istem", id: "istem", metin: ISTEM }), yazi, el("span", { class: "imlec", id: "imlec" }));
  ekran.append(cikti, satir);
  const klavye = el("input", { id: "klavye", class: "klavye", type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "terminale" });
  document.body.append(ekran, klavye, el("div", { class: "tarama", "aria-hidden": "true" }));

  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const azHareket = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function yaz(metin, sinif) {
    const p = document.createElement("div");
    p.className = "satir" + (sinif ? " " + sinif : "");
    p.textContent = metin;
    cikti.appendChild(p);
    ekran.scrollTop = ekran.scrollHeight;
    return p;
  }

  async function daktilo(metin, sinif, hiz) {
    const p = yaz("", sinif);
    if (azHareket) { p.textContent = metin; return p; }
    for (const ch of metin) { p.textContent += ch; ekran.scrollTop = ekran.scrollHeight; await bekle(hiz + Math.random() * hiz); }
    return p;
  }

  function sars() { document.body.classList.remove("sars"); void document.body.offsetWidth; document.body.classList.add("sars"); }

  // --- komutlar ---
  function calistir(girdi) {
    const ham = girdi.trim();
    yaz(ISTEM + girdi, "sonuk");
    if (!ham) return;
    const [k, ...arg] = ham.split(/\s+/);
    const bayrak = arg.filter(a => a.startsWith("-")).join("");
    const adlar = arg.filter(a => !a.startsWith("-"));

    switch (k.toLowerCase()) {
      case "help": yaz(KOMUTLAR.join("  ")); break;
      case "ls": {
        const tum = bayrak.includes("a");
        const liste = tum ? [".", "..", ...GIZLI, ...GORUNUR] : GORUNUR;
        if (bayrak.includes("l")) liste.forEach(a => yaz((a.startsWith(".") && a.length < 3 ? "drwx------" : "-r--------") + "  anima  " + a));
        else yaz(liste.join("  "));
        break;
      }
      case "cat": case "less": case "more": case "head": case "tail": case "strings": {
        if (!adlar.length) { yaz(SOZ.bilinmez[0]); break; }
        for (const a of adlar) {
          const d = DOSYALAR[a.replace(/^\.\//, "")];
          if (!d) { SOZ.yok.forEach(s => yaz(s)); continue; }
          d.forEach((s, i) => yaz(bayrak.includes("n") ? String(i + 1).padStart(6) + "  " + s : s, d === ISCRIZIONE ? "yazit" : ""));
        }
        break;
      }
      case "wc": {
        for (const a of adlar) { const d = DOSYALAR[a.replace(/^\.\//, "")]; if (d) yaz(String(d.length).padStart(3) + " " + a); else SOZ.yok.forEach(s => yaz(s)); }
        break;
      }
      case "pwd": yaz(V.pwd); break;
      case "whoami": case "id": SOZ.kim.forEach(s => yaz(s)); break;
      case "cd": SOZ.cd.forEach(s => yaz(s)); break;
      case "echo": yaz(arg.join(" ")); break;
      case "clear": cikti.replaceChildren(); break;
      case "sudo": case "su": case "doas": sars(); SOZ.sudo.forEach(s => yaz(s)); break;
      case "rm": case "rmdir": case "shred": case "kill": SOZ.rm.forEach(s => yaz(s)); break;
      case "exit": case "logout": case "quit": case "q": case "shutdown": case "reboot":
        sars(); SOZ.cikis.forEach(s => yaz(s, "yazit")); break;
      default: dene(ham);
    }
  }

  // bilinmeyen komut: içindeki kelimelerden biri bir anahtarsa kapı açılır
  async function dene(ham) {
    const kelimeler = [...new Set(ham.toLowerCase().split(/[^a-zàèéìòù]+/).filter(Boolean))].slice(0, 4);
    kilit = true;
    for (const k of kelimeler) {
      if (await KASA.ac(k)) { satir.hidden = true; sars(); await bekle(700); sars(); await bekle(500); location.assign("/" + k); return; }
    }
    kilit = false;
    yaz(SOZ.bilinmez[0]);
  }

  // --- giriş ---
  const gecmis = []; let gi = 0, kilit = true;
  function goster() { yazi.textContent = klavye.value; ekran.scrollTop = ekran.scrollHeight; }
  klavye.addEventListener("input", goster);
  klavye.addEventListener("keydown", e => {
    if (kilit) { e.preventDefault(); return; }
    if (e.key === "Enter") {
      e.preventDefault(); const v = klavye.value; klavye.value = ""; goster();
      if (v.trim()) gecmis.push(v); gi = gecmis.length; boslukSay = 0; calistir(v);
    } else if (e.key === "ArrowUp") { e.preventDefault(); if (gi > 0) klavye.value = gecmis[--gi]; goster(); }
    else if (e.key === "ArrowDown") { e.preventDefault(); gi = Math.min(gecmis.length, gi + 1); klavye.value = gecmis[gi] || ""; goster(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const parca = klavye.value.split(" "); const son = parca[parca.length - 1];
      const havuz = parca.length === 1 ? KOMUTLAR : Object.keys(DOSYALAR);
      const es = havuz.filter(x => x.startsWith(son) && (son.startsWith(".") || !x.startsWith(".")));
      if (es.length === 1) { parca[parca.length - 1] = es[0]; klavye.value = parca.join(" ") + (parca.length === 1 ? " " : ""); goster(); }
      else if (es.length > 1) { yaz(ISTEM + klavye.value, "sonuk"); yaz(es.join("  ")); }
    } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); cikti.replaceChildren(); }
  });
  addEventListener("pointerdown", () => setTimeout(() => klavye.focus({ preventScroll: true }), 0));
  addEventListener("keydown", e => { if (document.activeElement !== klavye && !e.metaKey && !e.ctrlKey) klavye.focus({ preventScroll: true }); });

  // Uzun süre bir şey yazılmazsa Vergilius fısıldar
  let boslukSay = 0;
  setInterval(() => {
    if (kilit || document.hidden) return;
    boslukSay++;
    if (boslukSay === 45 || boslukSay === 52) {
      const s = V.fisilti[boslukSay === 45 ? 0 : 1];
      const p = yaz(s, "fisilti");
      setTimeout(() => p.classList.add("git"), 9000);
      setTimeout(() => p.remove(), 16000);
    }
    if (boslukSay > 120) boslukSay = 0;
  }, 1000);
  klavye.addEventListener("input", () => { boslukSay = 0; });

  (async () => {
    await bekle(1400);
    for (const s of ISCRIZIONE) { await daktilo(s, "yazit", 34); await bekle(420); }
    await bekle(900); yaz("");
    satir.hidden = false; kilit = false; klavye.focus({ preventScroll: true }); goster();
  })();
  };
})();
