// Tuzak sayfası: istenen yolu yazar, sonra sahne gereği bir "inceleme" günlüğü satır satır akar. Gösterilen her bilgi
// tarayıcının kendi bildiği şeydir (tarayıcı, sistem, dil, saat dilimi, ekran, çekirdek); HİÇBİR ŞEY bir yere gönderilmez,
// kaydedilmez, IP alınmaz. Tarayıcı Türkçe değilse İngilizce. Hareket azaltılmışsa her şey hemen görünür.
(function () {
  var kok = document.documentElement;
  kok.classList.add("js");
  var tr = (navigator.language || "").toLowerCase().indexOf("tr") === 0;
  if (!tr) kok.lang = "en";
  var L = function (t, e) { return tr ? t : e; };

  var yol = (location.pathname + location.search).slice(0, 80) || "/";
  var yolEl = document.getElementById("yol");
  if (yolEl) yolEl.textContent = yol;

  var ua = navigator.userAgent;
  var tarayici = navigator.brave ? "Brave" : /Edg\//.test(ua) ? "Microsoft Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : /curl|wget|python|go-http|bot/i.test(ua) ? L("bir betik (ne sürpriz)", "a script (what a surprise)") : L("bilinmiyor", "unknown");
  var sistem = /Windows NT/.test(ua) ? "Windows" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android"
    : /Linux/.test(ua) ? L("Linux (tabii ki)", "Linux (of course)") : L("bilinmiyor", "unknown");
  var bolge = ""; try { bolge = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { bolge = ""; }
  var simdi = new Date();
  var saat = String(simdi.getHours()).padStart(2, "0") + ":" + String(simdi.getMinutes()).padStart(2, "0");
  var h = simdi.getHours(), gun = simdi.getDay();
  var saatYorum = (h >= 0 && h < 6) ? L("gece yarısı. Uyu artık.", "past midnight. Go to sleep.")
    : (gun >= 1 && gun <= 5 && h >= 9 && h < 18) ? L("mesai saati. Patronun biliyor mu?", "office hours. Does your boss know?")
    : L("boş vaktin çokmuş.", "you clearly have free time.");
  var ekran = (screen && screen.width) ? screen.width + "×" + screen.height : "?";
  var cekirdek = navigator.hardwareConcurrency || "?";
  var nokta = function (ad, n) { var s = ad + " "; while (s.length < n) s += "."; return s + " "; };

  // [metin, sınıf, bekleme ms]
  var satirlar = [
    [L("[!] İzinsiz erişim denemesi algılandı", "[!] Unauthorized access attempt detected"), "kir", 350],
    [L("[*] Bağlantı izleniyor...", "[*] Tracing connection..."), "sol", 650],
    ["    " + nokta(L("tarayıcı", "browser"), 16) + tarayici, "", 260],
    ["    " + nokta(L("sistem", "system"), 16) + sistem, "", 220],
    ["    " + nokta(L("dil", "language"), 16) + (navigator.language || "?"), "", 220],
    ["    " + nokta(L("saat dilimi", "time zone"), 16) + (bolge || "?"), "", 220],
    ["    " + nokta(L("ekran", "screen"), 16) + ekran, "", 220],
    ["    " + nokta(L("çekirdek", "cpu cores"), 16) + cekirdek + L(" (hiçbiri işe yaramadı)", " (none of them helped)"), "", 220],
    ["    " + nokta(L("yerel saat", "local time"), 16) + saat + " — " + saatYorum, "", 300],
    [L("[*] Tehdit seviyesi hesaplanıyor", "[*] Calculating threat level"), "sol", 500, true],
    [L("[✓] Tehdit seviyesi: ZARARSIZ", "[✓] Threat level: HARMLESS"), "yes", 1700],
    [L("[✓] Olay kayda geçirilmedi. Değmezdi.", "[✓] Incident not logged. Not worth it."), "yes", 450],
  ];

  var log = document.getElementById("log");
  var hukum = document.getElementById("hukum");
  var azalt = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var bas = Date.now();

  var ekle = function (s) {
    var d = document.createElement("div");
    d.className = s[1];
    d.textContent = s[0];
    if (s[3]) {
      var c = document.createElement("span"); c.className = "cubuk"; var i = document.createElement("i"); c.appendChild(i); d.appendChild(c);
      setTimeout(function () { i.style.width = "12%"; }, azalt ? 0 : 60);
    }
    log.appendChild(d);
    requestAnimationFrame(function () { d.classList.add("gor"); });
  };

  if (azalt) {
    satirlar.forEach(ekle);
    hukum.classList.add("gor");
  } else {
    var t = 0;
    satirlar.forEach(function (s) { t += s[2]; setTimeout(function () { ekle(s); }, t); });
    setTimeout(function () { hukum.classList.add("gor"); }, t + 500);
  }

  // "harcadığın zaman": sayfada geçen süre
  var sureEl = document.getElementById(tr ? "sure-tr" : "sure-en");
  setInterval(function () {
    var sn = Math.floor((Date.now() - bas) / 1000);
    if (sureEl && sn >= 3) sureEl.textContent = sn + L(" sn, boşa", " s, wasted");
  }, 1000);
})();
