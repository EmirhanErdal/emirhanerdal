// Vaka sayfalarının içeriği (İngilizce / Türkçe). Her bilgi projenin kendisinden doğrulandı; rakamlar uydurma değildir.
// Görseller src/assets/galeri/<slug>/ klasöründen gelir: adı "m-" ile başlayan telefon ekranıdır.

const GALERI = import.meta.glob("/src/assets/galeri/*/*.{png,jpg}", { eager: true, query: "?format=webp&w=1600", import: "default" });
// MacBook sahnesi için ekrana oturtulmuş kareler (tools/mac-ekran.py üretir: mac-<slug>-<n>.jpg)
const MAC = import.meta.glob("/src/assets/ekran/mac-*.jpg", { eager: true, query: "?format=webp&w=2000", import: "default" });
export const macEkranlari = (slug) => {
  const sirali = Object.entries(MAC)
    .map(([yol, src]) => [yol.match(/mac-(.+)-(\d+)\.jpg$/), src])
    .filter(([m]) => m && m[1] === slug)
    .sort(([a], [b]) => Number(a[2]) - Number(b[2]))
    .map(([, src]) => src);
  if (sirali.length) return sirali;
  // numarasız tek kare (mac-tourpigo.jpg gibi)
  const tek = Object.entries(MAC).find(([yol]) => yol.endsWith(`/mac-${slug}.jpg`));
  return tek ? [tek[1]] : [];
};
export const telefonEkranlari = (slug) => galeri(slug).filter((g) => g.telefon).map((g) => g.src);
export const galeri = (slug) => Object.entries(GALERI)
  .filter(([yol]) => yol.includes(`/galeri/${slug}/`))
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
  .map(([yol, src]) => ({ src, telefon: /\/m-[^/]+$/.test(yol) }));

export const VAKALAR = {
  karbon: {
    rol: { en: "Product design · Frontend · Backend · Database", tr: "Ürün tasarımı · Arayüz · Sunucu · Veritabanı" },
    ozet: {
      en: ["Karbon is the ERP of a travel company: finance, purchasing, operations, invoicing and reporting in one system. It shares one PostgreSQL database with three sister apps — the CRM, the agency panel and the public booking site — so a booking made on the website appears in operations and accounting without anyone retyping it.",
        "Accounting is the heart of it. Every financial event is written as double-entry journal lines that can never be edited, only reversed, and writes happen only through database functions — so the books always balance by construction."],
      tr: ["Karbon bir turizm şirketinin ERP'si: finans, satın alma, operasyon, faturalama ve raporlama tek sistemde. Kardeş üç uygulamayla (CRM, acente paneli ve satış sitesi) aynı PostgreSQL veritabanını paylaşır; sitede yapılan rezervasyon kimse yeniden yazmadan operasyona ve muhasebeye düşer.",
        "Kalbi muhasebedir. Her mali olay çift taraflı yevmiye satırı olarak yazılır, sonradan değiştirilemez, yalnız ters kayıtla düzeltilir; yazma yalnız veritabanı fonksiyonlarıyla yapılır. Böylece defterler yapısı gereği her zaman denktir."],
    },
    olgular: { en: [["4", "apps on one database"], ["Double-entry", "immutable journal"], ["RPC-only", "writes to the ledger"]], tr: [["4", "uygulama tek veritabanında"], ["Çift taraflı", "değişmez yevmiye"], ["Yalnız RPC", "deftere yazma"]] },
    ozellikler: {
      en: ["Single account card for customers, suppliers and agencies", "Invoices, payments, cash and bank transfers, offsetting and FX differences", "Trial balance, VAT report, FX position, profitability and account statements", "Operations: bookings, suppliers, purchasing, cancellations", "Turkish uniform chart of accounts, period lock date"],
      tr: ["Müşteri, tedarikçi ve acente için tek cari kart", "Fatura, tahsilat, kasa ve banka virmanı, mahsup ve kur farkı", "Mizan, KDV raporu, döviz pozisyonu, kârlılık ve cari ekstre", "Operasyon: rezervasyonlar, tedarikçiler, satın alma, iptaller", "Tekdüzen hesap planı, dönem kilit tarihi"],
    },
    muhendislik: {
      en: ["Postgres functions own every write; the UI cannot create an unbalanced entry", "A deferred constraint checks that each journal balances before commit", "Row-level security keeps cost prices away from agencies and customers"],
      tr: ["Her yazma Postgres fonksiyonlarındadır; arayüz denk olmayan kayıt oluşturamaz", "Ertelenmiş kısıt her yevmiyenin işlem bitmeden denk olduğunu denetler", "Satır düzeyi güvenlik maliyet fiyatlarını acente ve müşteriden gizler"],
    },
  },
  hidrojen: {
    rol: { en: "Product design · Frontend · Backend", tr: "Ürün tasarımı · Arayüz · Sunucu" },
    ozet: {
      en: ["Hidrojen is the sales side: a CRM where every enquiry from the website lands as a deal, moves across a pipeline and — once won — becomes a booking in Karbon with one click.",
        "Quotes are shared with customers through private links; tasks, activities and email templates keep the team on the same page, and an automation engine handles the repetitive follow-ups."],
      tr: ["Hidrojen satış tarafı: siteden gelen her talep bir fırsat olarak düşer, satış hattında ilerler ve kazanılınca tek tıkla Karbon'da rezervasyona dönüşür.",
        "Teklifler müşteriye kişiye özel bağlantıyla gider; görevler, aktiviteler ve e-posta şablonları ekibi aynı sayfada tutar, otomasyon motoru tekrarlayan takipleri üstlenir."],
    },
    olgular: { en: [["Deal → booking", "in one click"], ["Private", "quote links"], ["Rules", "automation engine"]], tr: [["Fırsat → rezervasyon", "tek tıkla"], ["Kişiye özel", "teklif bağlantısı"], ["Kurallı", "otomasyon motoru"]] },
    ozellikler: {
      en: ["Pipeline board from enquiry to won", "Quotes with a public, token-protected page", "Tasks, activities and a shared calendar", "Email templates and an outbox queue", "Customer list, segments and reports"],
      tr: ["Talepten kazanılana satış hattı panosu", "Herkese açık ama anahtarla korunan teklif sayfası", "Görevler, aktiviteler ve ortak takvim", "E-posta şablonları ve gönderim kuyruğu", "Müşteri listesi, segmentler ve raporlar"],
    },
    muhendislik: {
      en: ["Emails are queued in the database and sent by an edge function", "Automation rules run on database events, not on the client"],
      tr: ["E-postalar veritabanında kuyruğa girer, bir edge function gönderir", "Otomasyon kuralları istemcide değil, veritabanı olaylarında çalışır"],
    },
  },
  oksijen: {
    rol: { en: "Product design · Frontend · Backend", tr: "Ürün tasarımı · Arayüz · Sunucu" },
    ozet: {
      en: ["Oksijen is the panel partner agencies use to sell tours: send a request, receive a quote, collect payment and turn it into a booking — with commission and prepayment tracked along the way.",
        "It is available in four languages and shows each agency only its own customers, bookings and balance."],
      tr: ["Oksijen, iş ortağı acentelerin tur sattığı panel: talep gönder, teklif al, tahsil et ve rezervasyona çevir; komisyon ve ön ödeme yol boyunca izlenir.",
        "Dört dilde çalışır ve her acenteye yalnız kendi müşterilerini, rezervasyonlarını ve bakiyesini gösterir."],
    },
    olgular: { en: [["4", "languages"], ["Request → booking", "end to end"], ["Per-agency", "data isolation"]], tr: [["4", "dil"], ["Talep → rezervasyon", "uçtan uca"], ["Acente bazlı", "veri ayrımı"]] },
    ozellikler: {
      en: ["Requests and opportunities", "Collections and prepayments", "Commission overview", "Product catalogue and availability", "Support with WhatsApp, phone and email"],
      tr: ["Talepler ve fırsatlar", "Tahsilat ve ön ödeme", "Komisyon özeti", "Ürün kataloğu ve müsaitlik", "WhatsApp, telefon ve e-postayla destek"],
    },
    muhendislik: {
      en: ["Agencies read bookings through views that strip cost data", "Same database as Karbon and Hidrojen — no sync jobs"],
      tr: ["Acenteler rezervasyonları maliyet bilgisini çıkaran görünümlerden okur", "Karbon ve Hidrojen ile aynı veritabanı; eşitleme işi yok"],
    },
  },
  tourpigo: {
    rol: { en: "Product design · Frontend · Backend · Data", tr: "Ürün tasarımı · Arayüz · Sunucu · Veri" },
    ozet: {
      en: ["tourpigo.com is the public face: a tour booking site with 300 real domestic and international tours, real departure dates and availability, and a three-step booking flow that feeds the CRM and the ERP directly.",
        "The tour catalogue was collected, validated and loaded with scripts; an AI layer with tool use is built in and switched off by default, with a rule-based fallback."],
      tr: ["tourpigo.com dışa bakan yüz: 300 gerçek yurt içi ve yurt dışı tur, gerçek kalkış tarihleri ve boş yer bilgisi, CRM'e ve ERP'ye doğrudan bağlı üç adımlı rezervasyon.",
        "Tur kataloğu betiklerle toplandı, doğrulandı ve yüklendi; araç kullanan bir yapay zekâ katmanı hazır ama varsayılan olarak kapalı, kural tabanlı yedeği var."],
    },
    olgular: { en: [["300", "tours"], ["2,675", "departures"], ["1,080", "images"]], tr: [["300", "tur"], ["2.675", "kalkış"], ["1.080", "görsel"]] },
    ozellikler: {
      en: ["Tour, hotel and cruise listings with filters", "Three-step booking with passengers and payment", "Card payments", "Booking flows straight into the CRM pipeline", "Turkish and English"],
      tr: ["Filtreli tur, otel ve cruise listeleri", "Yolcu ve ödemeyle üç adımlı rezervasyon", "Kartla ödeme", "Rezervasyon doğrudan CRM satış hattına düşer", "Türkçe ve İngilizce"],
    },
    muhendislik: {
      en: ["Catalogue validated by scripts before loading", "AI assistant: Claude with tool use behind a kill switch", "Public pages read through views that never expose cost"],
      tr: ["Katalog yüklenmeden önce betiklerle doğrulandı", "Yapay zekâ asistanı: kapatma anahtarlı, araç kullanan Claude", "Herkese açık sayfalar maliyeti hiç göstermeyen görünümlerden okur"],
    },
  },
  peramar: {
    rol: { en: "Product design · Frontend", tr: "Ürün tasarımı · Arayüz" },
    canli: "https://emirhanerdal.github.io/peramar/",
    ozet: {
      en: ["PERAMAR is an operations app for supermarket chains where everyone — from the shelf to the owner — uses the same system and sees only their own work: shelf staff, warehouse pickers, drivers, store managers, auditors, regional managers, purchasing and the owner.",
        "It replaces WhatsApp groups, paper forms and Excel files with one app on the phone, tablet and computer."],
      tr: ["PERAMAR market zincirleri için bir operasyon uygulaması: reyondan patrona herkes aynı sistemi kullanır ve yalnız kendi işini görür; reyon sorumlusu, depo toplayıcı, şoför, mağaza müdürü, denetçi, bölge müdürü, satın alma ve patron.",
        "WhatsApp gruplarının, kâğıt formların ve Excel dosyalarının yerini telefonda, tablette ve bilgisayarda tek uygulama alır."],
    },
    olgular: { en: [["Role-based", "everyone sees their own work"], ["Phone · tablet · desktop", "one app"], ["Live", "interactive demo"]], tr: [["Rol bazlı", "herkes kendi işini görür"], ["Telefon · tablet · bilgisayar", "tek uygulama"], ["Canlı", "etkileşimli demo"]] },
    ozellikler: {
      en: ["Shelf requests and stock", "Warehouse picking and shipping", "Driver routes", "Store approval and audits", "Internal messaging, campaigns and the owner's dashboard"],
      tr: ["Reyon talepleri ve stok", "Depo toplama ve sevkiyat", "Şoför rotaları", "Mağaza onayı ve denetim", "Şirket içi mesajlaşma, kampanyalar ve patron paneli"],
    },
    muhendislik: {
      en: ["TypeScript in strict mode", "Each role gets its own navigation and screens"],
      tr: ["Katı modda TypeScript", "Her rolün kendi menüsü ve ekranları"],
    },
  },
  "pera-online": {
    rol: { en: "Product design · Frontend", tr: "Ürün tasarımı · Arayüz" },
    canli: "https://perabayt.github.io/pera-online/",
    ozet: {
      en: ["Pera Online is a grocery delivery system for neighbourhood markets: a customer app, a store panel, a picker app that weighs fresh produce, and a courier app with a live route map.",
        "Customers, pickers, couriers and the store see the same order in real time, from the basket to the door."],
      tr: ["Pera Online mahalle marketleri için eve teslim sistemi: müşteri uygulaması, mağaza paneli, taze ürünü tartan toplayıcı uygulaması ve canlı rota haritalı kurye uygulaması.",
        "Müşteri, toplayıcı, kurye ve mağaza aynı siparişi sepetten kapıya kadar aynı anda görür."],
    },
    olgular: { en: [["4", "apps · one order"], ["Live", "courier map"], ["Live", "interactive demo"]], tr: [["4", "uygulama · tek sipariş"], ["Canlı", "kurye haritası"], ["Canlı", "etkileşimli demo"]] },
    ozellikler: {
      en: ["Customer app with categories and basket", "Store panel: orders, products, live map", "Picker app with barcode and scale", "Courier app with route and delivery proof"],
      tr: ["Kategorili, sepetli müşteri uygulaması", "Mağaza paneli: siparişler, ürünler, canlı harita", "Barkodlu ve tartılı toplayıcı uygulaması", "Rotalı, teslim kanıtlı kurye uygulaması"],
    },
    muhendislik: {
      en: ["Map and routing with Leaflet", "Multi-page build: site, customer, panel, courier and picker"],
      tr: ["Leaflet ile harita ve rota", "Çok sayfalı derleme: site, müşteri, panel, kurye ve toplayıcı"],
    },
  },
  ants: {
    rol: { en: "Product design · Desktop · Brand", tr: "Ürün tasarımı · Masaüstü · Marka" },
    ozet: {
      en: ["A.N.T.S is a Windows app where six small agents look after the computer: one tidies the desktop and downloads into folders, one explains what is slowing the machine down, one keeps notes and a password vault, one checks security, one counts screen time and one cleans up.",
        "It is careful by design: every file move can be undone, suspicious files are quarantined rather than deleted, and window titles are never recorded."],
      tr: ["A.N.T.S, altı küçük ajanın bilgisayara baktığı bir Windows uygulaması: biri masaüstünü ve indirilenleri klasörlere düzenler, biri bilgisayarı neyin yorduğunu anlatır, biri notları ve parola kasasını tutar, biri güvenliği denetler, biri ekran süresini sayar, biri temizler.",
        "Tasarımı gereği dikkatlidir: her dosya taşıma geri alınabilir, şüpheli dosya silinmez karantinaya alınır, pencere başlıkları hiç kaydedilmez."],
    },
    olgular: { en: [["6", "agents"], ["Undo", "every file move"], ["Beta", "version 0.5"]], tr: [["6", "ajan"], ["Geri al", "her taşımada"], ["Beta", "sürüm 0.5"]] },
    ozellikler: {
      en: ["Organise: files sorted into folders by type", "Watch: what's running and what's heavy", "Notes: rich notes, reminders, vault, clipboard history", "Guard: antivirus status, camera and microphone use, quarantine", "Time and Clean: screen time and junk cleanup"],
      tr: ["Düzen: dosyalar türüne göre klasörlere", "İzleme: ne çalışıyor, ne yoruyor", "Notlar: biçimli notlar, hatırlatıcılar, kasa, pano geçmişi", "Güvenlik: koruma durumu, kamera ve mikrofon kullanımı, karantina", "Zaman ve Temizlik: ekran süresi ve gereksiz dosya temizliği"],
    },
    muhendislik: {
      en: [".NET 10 WPF shell with a WebView2 interface", "Quarantine instead of delete; every action is logged"],
      tr: [".NET 10 WPF kabuk, WebView2 arayüz", "Silmek yerine karantina; her işlem kayda geçer"],
    },
  },
  "denetim-cebi": {
    rol: { en: "Product design · Frontend", tr: "Ürün tasarımı · Arayüz" },
    canli: "https://emirhanerdal.github.io/denetim-cebi/",
    ozet: {
      en: ["Denetim Cebi is a free phone app for field auditors of a cargo company: tick the checklist, photograph what's wrong, dictate notes — and the report text, PDF and Excel are ready when the visit ends.",
        "It works offline and keeps everything on the phone: there is no server, so there is nothing to leak."],
      tr: ["Denetim Cebi bir kargo firmasının saha denetçileri için ücretsiz telefon uygulaması: kontrol listesini işaretle, sorunu fotoğrafla, notu sesle söyle; ziyaret bitince rapor metni, PDF ve Excel hazırdır.",
        "Çevrimdışı çalışır ve her şeyi telefonda tutar: sunucu yok, dolayısıyla sızacak bir şey de yok."],
    },
    olgular: { en: [["0", "servers"], ["Offline", "first"], ["PDF + Excel", "reports"]], tr: [["0", "sunucu"], ["Çevrimdışı", "öncelikli"], ["PDF + Excel", "rapor"]] },
    ozellikler: {
      en: ["Checklists per branch type", "Photos and voice notes", "Rule-based report text", "PDF and Excel export", "Backup to a single file"],
      tr: ["Şube türüne göre kontrol listeleri", "Fotoğraf ve sesli not", "Kural tabanlı rapor metni", "PDF ve Excel çıktısı", "Tek dosyaya yedek"],
    },
    muhendislik: {
      en: ["IndexedDB storage, installable PWA", "Browser speech recognition, no paid services"],
      tr: ["IndexedDB depolama, kurulabilir PWA", "Tarayıcının ses tanıma özelliği, ücretli servis yok"],
    },
  },
  "pc-audit": {
    rol: { en: "Architecture · Desktop · Testing", tr: "Mimari · Masaüstü · Test" },
    ozet: {
      en: ["PC Audit is a portable Windows inventory tool that runs from a USB stick: it asks for consent, reads the hardware and installed software, and never changes anything on the machine.",
        "It was designed around trust: read-only by construction, explicit consent, and a test suite that guards those rules."],
      tr: ["PC Audit USB bellekten çalışan taşınabilir bir Windows envanter aracı: önce onay ister, donanımı ve kurulu yazılımları okur, bilgisayarda hiçbir şeyi değiştirmez.",
        "Güven üzerine tasarlandı: yapısı gereği salt okunur, açık onay ve bu kuralları koruyan bir test paketi."],
    },
    olgular: { en: [["219", "tests"], ["Read-only", "by design"], ["USB", "portable"]], tr: [["219", "test"], ["Salt okunur", "tasarımı gereği"], ["USB", "taşınabilir"]] },
    ozellikler: {
      en: ["Consent screen before any scan", "Hardware and software inventory", "Self-contained build: nothing to install"],
      tr: ["Her taramadan önce onay ekranı", "Donanım ve yazılım envanteri", "Kendi içinde paket: kurulum yok"],
    },
    muhendislik: {
      en: ["WPF with MVVM, split into separate projects with dedicated test projects", "219 automated tests"],
      tr: ["MVVM ile WPF; ayrı projeler ve ayrı test projeleri", "219 otomatik test"],
    },
  },
};

// İş türleri (işler sayfasındaki süzgeç)
export const TUR = {
  karbon: "web", hidrojen: "web", oksijen: "web", tourpigo: "web", peramar: "mobil", "pera-online": "mobil", ants: "masaustu", "denetim-cebi": "mobil", "pc-audit": "masaustu",
};

// Vaka manşetleri: İşler sayfasındaki karolar ve vaka sayfasının açılışı. Her biri projenin kendi metninden çıkar
// (çift taraflı defter, tek tık rezervasyon, dört dil, 300 tur, rol bazlı, dört uygulama, çevrimdışı, altı ajan).
export const MANSET = {
  karbon: { en: "Every entry,\n*written* *twice.*", tr: "Her kayıt,\n*iki* *kez* *yazılır.*" },
  hidrojen: { en: "From enquiry\n*to* *booking.*", tr: "Talepten\n*rezervasyona.*" },
  oksijen: { en: "Four languages.\n*One* *cockpit.*", tr: "Dört dil.\n*Tek* *kokpit.*" },
  tourpigo: { en: "300 real tours.\n*One* *database.*", tr: "300 gerçek tur.\n*Tek* *veritabanı.*" },
  peramar: { en: "Every role.\n*One* *store* *app.*", tr: "Her rol.\n*Tek* *mağaza* *uygulaması.*" },
  "pera-online": { en: "Four apps.\n*One* *order.*", tr: "Dört uygulama.\n*Tek* *sipariş.*" },
  "denetim-cebi": { en: "No signal?\n*Still* *saved.*", tr: "Sinyal yok mu?\n*Yine* *de* *kaydeder.*" },
  ants: { en: "Six agents.\n*One* *desktop.*", tr: "Altı ajan.\n*Tek* *masaüstü.*" },
  "pc-audit": { en: "Reads everything.\n*Changes* *nothing.*", tr: "Her şeyi okur.\n*Hiçbir* *şeye* *dokunmaz.*" },
};
// İşler sayfasındaki karolarda görünen, benim ağzımdan iki satır (vaka sayfasının manşeti MANSET'te kalır)
export const KART = {
  karbon: { en: "I wrote an ERP.\n*I* *built* *its* *finance* *on* *double-entry.*", tr: "Bir ERP yazdım.\n*Finansını* *çift* *taraflı* *deftere* *kurdum.*" },
  hidrojen: { en: "I wrote a CRM.\n*I* *made* *every* *enquiry* *one* *click* *from* *a* *booking.*", tr: "Bir CRM yazdım.\n*Talebi* *tek* *tıkla* *rezervasyona* *çevirdim.*" },
  oksijen: { en: "I built the agency panel.\n*I* *put* *four* *languages* *in* *one* *cockpit.*", tr: "Acente panelini yazdım.\n*Dört* *dili* *tek* *kokpitte* *topladım.*" },
  tourpigo: { en: "We started a travel company.\n*I* *wrote* *its* *software.*", tr: "Bir seyahat girişimi kurduk.\n*Yazılımını* *ben* *yazdım.*" },
  peramar: { en: "I built a store app.\n*I* *gave* *every* *role* *its* *own* *screen.*", tr: "Bir mağaza uygulaması yaptım.\n*Her* *role* *kendi* *ekranını* *verdim.*" },
  "pera-online": { en: "I built an ordering system.\n*I* *joined* *four* *apps* *around* *one* *order.*", tr: "Bir sipariş sistemi kurdum.\n*Dört* *uygulamayı* *tek* *siparişte* *buluşturdum.*" },
  "denetim-cebi": { en: "I made it for field auditors.\n*I* *made* *it* *save* *even* *without* *signal.*", tr: "Saha denetçileri için yaptım.\n*Sinyal* *yokken* *de* *kaydetmesini* *sağladım.*" },
  ants: { en: "I wrote six autonomous agents.\n*I* *run* *them* *all* *on* *one* *desktop.*", tr: "Altı otonom ajan yazdım.\n*Hepsini* *tek* *masaüstünde* *çalıştırdım.*" },
};
// İşler sayfasında ve vaka sırasında öne çıkan vakalar (PC Audit yalnız "Hepsi" listesinde durur)
export const ONE_CIKAN = ["karbon", "hidrojen", "oksijen", "tourpigo", "peramar", "pera-online", "denetim-cebi", "ants"];
