// Kasa: odaların bütün içeriği (dizeler, adresler, dosya adları) /_d/k.json içinde şifrelidir.
// Anahtar, adres çubuğuna ya da bir odaya yazılan kelimeden türetilir (PBKDF2-SHA256 → AES-GCM 256).
// Doğru kelimeyi bilmeyen biri için bu depoda okunacak bir şey yok.
(function () {
  "use strict";
  var yazi = new TextEncoder(), oku = new TextDecoder();
  var dosya = null;
  var getir = function () {
    if (!dosya) dosya = fetch("/_d/k.json", { credentials: "omit" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    return dosya;
  };
  var ikili = function (s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  var temizle = function (k) {
    try { k = decodeURIComponent(k); } catch (e) { /* olduğu gibi */ }
    return String(k).normalize("NFC").toLowerCase().replace(/^\/+|\/+$/g, "");
  };
  var uygun = function (k) { return /^[a-zàèéìòù]{1,24}$/.test(k); };

  // kelimeyle açılan ilk paketi döndürür (tur verilirse yalnız o türden), açılmazsa null
  var ac = async function (kelime, tur) {
    kelime = temizle(kelime);
    if (!uygun(kelime) || !window.crypto || !crypto.subtle) return null;
    var d = await getir(); if (!d) return null;
    try {
      var ham = await crypto.subtle.importKey("raw", yazi.encode(kelime), "PBKDF2", false, ["deriveKey"]);
      var anahtar = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: ikili(d.s), iterations: d.n, hash: "SHA-256" }, ham, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      for (var i = 0; i < d.k.length; i++) {
        try {
          var acik = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ikili(d.k[i][0]) }, anahtar, ikili(d.k[i][1]));
          var v = JSON.parse(oku.decode(acik));
          if (!tur || v.t === tur) return v;
        } catch (e) { /* bu paket bu kelimeyle açılmaz */ }
      }
    } catch (e) { /* tarayıcı desteklemiyor */ }
    return null;
  };

  var hazir = new Promise(function (r) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", r, { once: true }); else r(); });

  // sayfa açılırken: adres bir anahtarsa odayı kur, değilse giriş sahnesi sürer
  var karar = (async function () {
    var v = await ac(location.pathname);
    if (!v) return null;
    await hazir;
    var oda = window.ODA && window.ODA[v.t];
    if (!oda) return null;
    var stil = document.createElement("link"); stil.rel = "stylesheet"; stil.href = "/_d/" + (v.css || v.t) + ".css";
    await new Promise(function (r) { stil.onload = r; stil.onerror = r; document.head.appendChild(stil); });
    var eski = document.getElementById("giris-stil"); if (eski) eski.remove();
    document.body.replaceChildren();
    document.title = v.baslik || "";
    oda(v);
    return v;
  })();

  window.KASA = { ac: ac, karar: karar, dosya: function (ad) { return "/_d/" + ad; } };
})();
