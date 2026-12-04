// Özgeçmiş içeriği (sitedeki Özgeçmiş sayfası ve ondan üretilen PDF'ler: tools/cv-pdf.mjs).
// Kurallar: Perabayt ve tourpigo ortaklıkları unvan olarak YAZILMAZ, işler "Seçili
// projeler"de durur; telefon yalnız PDF'te (?pdf=1) görünür; rakam uydurulmaz, her rakam gerçek bir işten.
// ADS, ADS Mobil, ADS Mobil (Ship) ve Taşeron Portalı mobil uygulaması CV'de anlatılır (ekran görüntüsü yok;
// yalnız mağaza sayfası düzeyinde bilgi). Rakamlar ads-mobile deposundan: 129 sayfa
// (RAPOR.md), ~82.000 satır Dart (lib/), 1.000+ test. Yurt dışı başvurular için İngilizce ana sürüm.
// Metinde *yıldızlı* kısımlar kalın basılır.

export const CV_ILETISIM = {
  eposta: "emirhanerdal49@gmail.com",
  telefon: "+90 534 975 00 44",
  telefonHref: "tel:+905349750044",
  site: ["emirhanerdal.com", "https://emirhanerdal.com"],
  linkedin: ["linkedin.com/in/emirhanerdal", "https://www.linkedin.com/in/emirhanerdal"],
  github: ["github.com/EmirhanErdal", "https://github.com/EmirhanErdal"],
};

const vaka = (slug) => [`emirhanerdal.com/work/${slug}`, `https://emirhanerdal.com/work/${slug}`];

export const CV = {
  en: {
    unvan: "Full-Stack Software Engineer",
    konum: "Istanbul, Türkiye · Open to relocation and remote",
    basliklar: { ozet: "Summary", deneyim: "Experience", projeler: "Selected projects", beceriler: "Skills", egitim: "Education" },
    ozet: "Full-stack software engineer who designs, builds and ships complete products end to end: interface, backend, database and mobile. Strong in *React*, *TypeScript* and *Flutter*, with production experience in *.NET* and *PostgreSQL*. Built my company's two mobile apps on my own and published them on *Google Play and the App Store*; also designed and shipped ERP, CRM, retail and delivery systems and a real-time WebGL engine.",
    deneyim: [
      { rol: "Software Specialist", yer: "AKAR GROUP", tarih: "Feb 2026 – Present", maddeler: [
        "Develop *ADS*, the group's IFS-integrated operations platform for purchasing, approvals, stock, crew and fleet, in a three-person team: *React* and *TypeScript* frontend and the metadata-driven screen generator.",
        "Built *ADS Mobil* and *ADS Mobil (Ship)* on my own in *Flutter*: one codebase, two apps, *live on Google Play and the App Store*. Office staff reach headquarters over HTTPS with push notifications; ship crews use the vessel's own server over the ship's Wi-Fi, even without internet.",
        "A screen engine turns ADS's screen definitions into native screens: *all 129 pages* of the web app, with the same roles and permissions; *~82,000 lines of Dart*, *1,000+ automated tests*, biometric app lock, two-factor sign-in and PDF payslips.",
        "Built the mobile app for the *Subcontractor Portal* at Yalova Shipyard.",
      ] },
      { rol: "IT Programmer", yer: "Anpa Gross", tarih: "Nov 2024 – Feb 2026", maddeler: [
        "Improved ERP automations, automated warehouse-layout and goods-receipt processes, and trained users.",
      ] },
      { rol: "Software Intern", yer: "Valentura Technology & Investment", tarih: "Feb 2024 – Sep 2024", maddeler: [
        "Built a location-based augmented-reality coin-collecting mobile app in *Unity* (*C#*); contributed to blockchain R&D.",
      ] },
      { rol: "Web Developer Intern", yer: "AG Yapı", tarih: "Mar 2024 – Jun 2024", kisa: true },
      { rol: "Software Intern", yer: "Netline Yazılım", tarih: "Sep 2023 – Feb 2024", kisa: true },
      { rol: "Software Intern", yer: "Pera Yönetim", tarih: "Jun 2023 – Sep 2023", kisa: true },
    ],
    projeler: [
      { ad: "tourpigo platform", tanim: "booking site, ERP, CRM and agency portal", bag: vaka("tourpigo"),
        yigin: "Next.js · TypeScript · PostgreSQL · Supabase · Turborepo", maddeler: [
          "*Four apps (Karbon ERP, Hidrojen CRM, Oksijen portal, tourpigo.com) on one PostgreSQL database*: a website booking reaches sales, operations and accounting with no re-entry.",
          "Immutable *double-entry ledger* written only through database functions, with a deferred constraint that keeps every journal balanced; *177 row-level security policies* hide cost prices from agencies and customers.",
          "*300 tours, 2,675 departures and 1,080 images* validated and loaded by scripts; a Claude tool-use assistant behind a kill switch with a rule-based fallback.",
        ] },
      { ad: "PERAMAR", tanim: "role-based operations app for supermarket chains", bag: ["live demo", "https://emirhanerdal.github.io/peramar/"],
        yigin: "React · TypeScript (strict) · Vite", maddeler: [
          "*9 role-based apps and 40+ screens* for shelf staff, pickers, drivers, auditors, purchasing and the owner: ordering and approvals, *EAN-13 barcode picking*, GPS dispatch, store audits and messaging.",
        ] },
      { ad: "Pera Online", tanim: "grocery delivery system for neighbourhood markets", bag: ["live demo", "https://perabayt.github.io/pera-online/"],
        yigin: "React · TypeScript · Leaflet · OSRM", maddeler: [
          "*Four apps, one order*: customer, store, picker and courier share it in real time; weighed barcode picking, live courier map and road routing.",
        ] },
    ],
    beceriler: [
      ["Programming", "TypeScript, JavaScript, C#, SQL, Dart, Python, Java, Kotlin, C++"],
      ["Frontend", "React, Next.js, Vite, Tailwind CSS, Ant Design, TanStack Query, Leaflet"],
      ["Backend & data", "ASP.NET Core, Entity Framework Core, Node.js, PostgreSQL, Supabase (RLS, edge functions)"],
      ["Mobile & desktop", "Flutter, React Native, Android (Kotlin), PWA, WPF, Unity"],
      ["3D & motion", "WebGL2, Three.js, Blender, Remotion"],
      ["Tooling", "Git, GitHub Actions, Docker, Vercel, Turborepo"],
      ["AI", "Claude, Gemini, ChatGPT, Veo, Higgsfield, GitHub Copilot, Hugging Face, Ollama"],
      ["Languages", "English (upper intermediate, B2), Turkish (native), German (elementary, A2)"],
    ],
    egitim: { ad: "B.Sc. Computer Engineering", yer: "İnönü University", tarih: "2020 – 2024", not: "GPA 3.00 / 4.00" },
  },
  tr: {
    unvan: "Full-Stack Yazılım Mühendisi",
    konum: "İstanbul, Türkiye · Taşınmaya ve uzaktan çalışmaya açık",
    basliklar: { ozet: "Özet", deneyim: "Deneyim", projeler: "Seçili projeler", beceriler: "Beceriler", egitim: "Eğitim" },
    ozet: "Ürünleri baştan sona tasarlayan, geliştiren ve yayına alan bir full-stack yazılım mühendisiyim: arayüz, sunucu, veritabanı ve mobil. *React*, *TypeScript* ve *Flutter*'da güçlüyüm; *.NET* ve *PostgreSQL* ile canlı ortam deneyimim var. Şirketimin iki mobil uygulamasını tek başıma yapıp *Google Play ve App Store*'da yayına aldım; ERP, CRM, market operasyonu ve eve teslim sistemlerini ve gerçek zamanlı bir WebGL motorunu da tasarlayıp yayına aldım.",
    deneyim: [
      { rol: "Yazılım Uzmanı", yer: "AKAR GROUP", tarih: "Şub 2026 – Günümüz", maddeler: [
        "Grubun satın alma, onay, stok, mürettebat ve filo işlerini yürüten, IFS ile entegre platformu *ADS*'yi üç kişilik ekipte geliştiriyorum: *React* ve *TypeScript* arayüzü ve tanım dosyalarından ekran üreten ekran üreticisi.",
        "*ADS Mobil* ve *ADS Mobil (Ship)* uygulamalarını *Flutter* ile tek başıma yaptım: tek kod tabanı, iki uygulama, *Google Play ve App Store'da yayında*. Ofis çalışanları merkeze HTTPS ve anlık bildirimle bağlanır; gemi personeli internet olmasa da geminin Wi-Fi ağındaki kendi sunucusuna.",
        "Ekran motoru ADS'nin ekran tanımlarını telefonda yerel ekrana çevirir: web'deki *129 sayfanın tamamı*, aynı rol ve yetkilerle; *~82.000 satır Dart*, *1.000'den fazla otomatik test*, biyometrik kilit, iki adımlı giriş ve PDF bordro.",
        "Yalova Tersanesi'nin *Taşeron Portalı* için mobil uygulamayı da geliştirdim.",
      ] },
      { rol: "Bilgi İşlem Programcısı", yer: "Anpa Gross", tarih: "Kas 2024 – Şub 2026", maddeler: [
        "ERP otomasyonlarını iyileştirdim, depo düzeni ve mal kabulünü otomatikleştirdim, kullanıcı eğitimi verdim.",
      ] },
      { rol: "Yazılım Stajyeri", yer: "Valentura Technology & Investment", tarih: "Şub 2024 – Eyl 2024", maddeler: [
        "*Unity* (*C#*) ile konuma dayalı, artırılmış gerçeklikli coin toplama oyunu geliştirdim; blokzincir Ar-Ge'sinde çalıştım.",
      ] },
      { rol: "Web Geliştirici Stajyeri", yer: "AG Yapı", tarih: "Mar 2024 – Haz 2024", kisa: true },
      { rol: "Yazılım Stajyeri", yer: "Netline Yazılım", tarih: "Eyl 2023 – Şub 2024", kisa: true },
      { rol: "Yazılım Stajyeri", yer: "Pera Yönetim", tarih: "Haz 2023 – Eyl 2023", kisa: true },
    ],
    projeler: [
      { ad: "tourpigo platformu", tanim: "satış sitesi, ERP, CRM ve acente paneli", bag: vaka("tourpigo"),
        yigin: "Next.js · TypeScript · PostgreSQL · Supabase · Turborepo", maddeler: [
          "*Dört uygulama (Karbon ERP, Hidrojen CRM, Oksijen panel, tourpigo.com) tek PostgreSQL veritabanında*: sitedeki rezervasyon yeniden yazılmadan satışa, operasyona ve muhasebeye düşer.",
          "Yalnız veritabanı fonksiyonlarıyla yazılan, ertelenmiş kısıtla hep denk kalan değiştirilemez *çift taraflı yevmiye*; *177 satır düzeyi güvenlik kuralı* maliyeti acente ve müşteriden gizler.",
          "*300 tur, 2.675 kalkış ve 1.080 görsel* betiklerle doğrulanıp yüklendi; araç kullanan Claude asistanı kapatma anahtarlı, kural tabanlı yedekli.",
        ] },
      { ad: "PERAMAR", tanim: "market zincirleri için rol bazlı operasyon uygulaması", bag: ["canlı demo", "https://emirhanerdal.github.io/peramar/"],
        yigin: "React · TypeScript (strict) · Vite", maddeler: [
          "Reyon, toplayıcı, şoför, denetçi, satın alma ve patron için *9 rol bazlı uygulama ve 40'tan fazla ekran*: sipariş ve onay, *EAN-13 barkodla toplama*, GPS'li sevkiyat, mağaza denetimi ve mesajlaşma.",
        ] },
      { ad: "Pera Online", tanim: "mahalle marketleri için eve teslim sistemi", bag: ["canlı demo", "https://perabayt.github.io/pera-online/"],
        yigin: "React · TypeScript · Leaflet · OSRM", maddeler: [
          "*Dört uygulama, tek sipariş*: müşteri, mağaza, toplayıcı ve kurye aynı anda görür; tartılı barkodlu toplama, canlı kurye haritası ve yol rotası.",
        ] },
    ],
    beceriler: [
      ["Programlama", "TypeScript, JavaScript, C#, SQL, Dart, Python, Java, Kotlin, C++"],
      ["Arayüz", "React, Next.js, Vite, Tailwind CSS, Ant Design, TanStack Query, Leaflet"],
      ["Sunucu ve veri", "ASP.NET Core, Entity Framework Core, Node.js, PostgreSQL, Supabase (RLS, edge functions)"],
      ["Mobil ve masaüstü", "Flutter, React Native, Android (Kotlin), PWA, WPF, Unity"],
      ["3B ve hareket", "WebGL2, Three.js, Blender, Remotion"],
      ["Araçlar", "Git, GitHub Actions, Docker, Vercel, Turborepo"],
      ["Yapay zekâ", "Claude, Gemini, ChatGPT, Veo, Higgsfield, GitHub Copilot, Hugging Face, Ollama"],
      ["Diller", "İngilizce (ileri orta, B2), Türkçe (ana dil), Almanca (temel, A2)"],
    ],
    egitim: { ad: "Bilgisayar Mühendisliği (Lisans)", yer: "İnönü Üniversitesi", tarih: "2020 – 2024", not: "Ortalama 3,00 / 4,00" },
  },
};
