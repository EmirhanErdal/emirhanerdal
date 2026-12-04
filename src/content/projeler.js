// Bütün projeler (ana sayfadaki "Her şey" şeridi ve /work). Kaynaklar: 09.11.2026 iş envanteri, perabayt.com
// "Çalışmalarımız" metinleri (konsept.js) ve vaka sayfaları. Rakam ve iddia uydurulmaz; film süreleri dosyalardan
// (ffprobe) okundu. Akar/ADS işleri kural gereği yok; kişisel davetiye, boş başlangıçlar ve okul ödevleri de yok.
// 02.12.2026: denetim analiz paneli, hava durumu, Perabayt App, Kortex ve AntColony2D listeden çıkarıldı.
// tur: urun (vaka sayfası olan ürünler) · site · uygulama · masaustu · film
// durum: canli (gerçek kullanımda) · prototip (çalışan demo) · konsept (bir firmaya ya da fikre önerilen tasarım); filmlerde yok

const KAPAK = import.meta.glob("/src/assets/projeler/*.jpg", { eager: true, query: "?format=webp&w=760", import: "default" });
const WORK = import.meta.glob("/src/assets/work/*.{png,jpg}", { eager: true, query: "?format=webp&w=760", import: "default" });
const kapak = (ad) => KAPAK[`/src/assets/projeler/${ad}.jpg`] || null;
const work = (ad) => WORK[`/src/assets/work/${ad}.png`] || WORK[`/src/assets/work/${ad}.jpg`] || null;
const KOK = "https://perabayt.github.io";

const p = (slug, tur, ad, renk, kast, metin, ek = {}) => ({ slug, tur, ad, renk, kast: { en: kast[0], tr: kast[1] }, metin: { en: metin[0], tr: metin[1] }, ...ek });

export const PROJELER = [
  // ---------------------------------------------------------------- ürünler (vaka sayfası var)
  p("karbon", "urun", "Karbon", "#7a1f35", ["ERP", "ERP"],
    ["Finance, purchasing and operations on a double-entry ledger that always balances.", "Finans, satın alma ve operasyon; her zaman denk duran çift taraflı defter üzerinde."],
    { durum: "canli", kapak: work("karbon"), vaka: true }),
  p("hidrojen", "urun", "Hidrojen", "#3f9a3a", ["CRM", "CRM"],
    ["Every enquiry becomes a deal, and a won deal becomes a booking in one click.", "Her talep bir fırsat olur; kazanılan fırsat tek tıkla rezervasyona döner."],
    { durum: "canli", kapak: work("hidrojen"), vaka: true }),
  p("oksijen", "urun", "Oksijen", "#2f6bea", ["Agency panel", "Acente paneli"],
    ["Partner agencies request, quote, collect and book — in four languages.", "İş ortağı acenteler talep eder, teklif alır, tahsil eder ve rezervasyon yapar; dört dilde."],
    { durum: "canli", kapak: work("oksijen"), vaka: true }),
  p("tourpigo", "urun", "tourpigo", "#ff7300", ["Booking platform", "Tur satış platformu"],
    ["A travel booking site with 300 real tours, on the same database as the ERP.", "300 gerçek turla tur satış sitesi; ERP ile aynı veritabanında."],
    { durum: "canli", kapak: work("tourpigo"), vaka: true }),
  p("peramar", "urun", "PERAMAR", "#178a7f", ["Retail operations", "Market operasyonu"],
    ["One app for a whole store: every role sees only its own work.", "Bütün mağaza için tek uygulama: her rol yalnız kendi işini görür."],
    { durum: "prototip", kapak: work("peramar"), vaka: true, link: "https://emirhanerdal.github.io/peramar/" }),
  p("pera-online", "urun", "Pera Online", "#e8642c", ["Grocery delivery", "Eve teslim"],
    ["Store, picker, courier and customer — four apps, one order.", "Mağaza, toplayıcı, kurye ve müşteri: dört uygulama, tek sipariş."],
    { durum: "prototip", kapak: work("pera-online"), vaka: true, link: `${KOK}/pera-online/` }),
  p("ants", "urun", "A.N.T.S", "#ff7a3d", ["Windows app", "Windows uygulaması"],
    ["Six autonomous ants that live inside your PC and keep it in order.", "Bilgisayarınızın içinde yaşayıp onu düzende tutan altı otonom karınca."],
    { durum: "prototip", kapak: work("ants"), vaka: true }),
  p("denetim-cebi", "urun", "Denetim Cebi", "#22c08a", ["Field audits", "Saha denetimi"],
    ["Checklists, cash counts, signatures and one-tap reports — offline.", "Kontrol listesi, kasa sayımı, imza ve tek dokunuşla rapor; çevrimdışı."],
    { durum: "prototip", kapak: kapak("denetim-cebi"), vaka: true, link: "https://emirhanerdal.github.io/denetim-cebi/" }),
  p("pc-audit", "urun", "PC Audit", "#a78bfa", ["Desktop · security", "Masaüstü · güvenlik"],
    ["A read-only, consent-first Windows inventory that runs from a USB stick.", "USB'den çalışan, salt okunur ve onay tabanlı Windows envanteri."],
    { durum: "prototip", kapak: kapak("perascan"), vaka: true, link: `${KOK}/perascan/` }),

  // ---------------------------------------------------------------- siteler
  p("perabayt", "site", "perabayt.com", "#7fb800", ["Studio website", "Stüdyo sitesi"],
    ["Our studio's site: 416 prerendered pages in 13 languages.", "Stüdyomuzun sitesi: 13 dilde önceden çizilmiş 416 sayfa."],
    { durum: "canli", kapak: kapak("perabayt"), link: "https://perabayt-new.vercel.app/" }),
  p("pera-yonetim", "site", "Pera Yönetim", "#1d3f8f", ["Corporate site", "Kurumsal site"],
    ["A retail consultancy's site in six languages, with its own ad films.", "Perakende danışmanlık firmasının altı dilli sitesi ve reklam filmleri."],
    { durum: "canli", kapak: kapak("pera-yonetim"), link: "https://www.perayonetim.com" }),
  p("ceylan", "site", "Ceylan Events", "#9a7234", ["Events · redesign", "Etkinlik · yeniden tasarım"],
    ["Video-stage intro, project showcase and a two-country map, in three languages.", "Video sahneli açılış, proje vitrini ve iki ülke haritası; üç dilde."],
    { durum: "konsept", kapak: kapak("ceylan"), link: `${KOK}/ceylan/` }),
  p("ajwa", "site", "AJWA Hotels", "#b08d57", ["Luxury hotels · redesign", "Lüks otel · yeniden tasarım"],
    ["An intro through the entrance arch, 27 rooms and search wired to the real booking engine.", "Kapının kemerinden açılan giriş, 27 oda ve gerçek rezervasyon motoruna bağlı arama."],
    { durum: "konsept", kapak: kapak("ajwa"), link: `${KOK}/ajwa/` }),
  p("les-clefs-dor", "site", "Les Clefs d’Or Türkiye", "#d4a24c", ["Association · redesign", "Dernek · yeniden tasarım"],
    ["Rotatable 3D golden keys, a map-based concierge finder and city guides.", "Döndürülebilen 3B altın anahtarlar, harita üzerinde konsiyerj rehberi ve şehir rehberleri."],
    { durum: "konsept", kapak: kapak("les-clefs-dor"), link: `${KOK}/les-clefs-dor/` }),
  p("perart", "site", "perArt", "#e8502a", ["3D models", "3B maketler"],
    ["Isometric 3D models built to scale from plans and satellite images — rotate them in the browser.", "Plandan ve uydu görüntüsünden ölçekli kurulan izometrik 3B maketler; tarayıcıda çevirin."],
    { durum: "konsept", kapak: kapak("perart"), link: `${KOK}/perart/` }),
  p("demirstorm", "site", "Demirstorm", "#3b82f6", ["Construction", "İnşaat"],
    ["A 3D showcase site for an industrial facilities contractor.", "Endüstriyel tesis taahhüt firması için üç boyutlu tanıtım sitesi."],
    { durum: "konsept", kapak: kapak("demirstorm"), link: `${KOK}/demirstorm/` }),
  p("hicaz-seferi", "site", "Hicaz Seferi", "#b8862b", ["Umrah & Hajj tours", "Umre ve hac turları"],
    ["Tour programmes, the route on a map, an application form and a PDF tour document.", "Tur programları, haritada güzergâh, başvuru formu ve PDF tur belgesi."],
    { durum: "konsept", kapak: kapak("hicaz-seferi"), link: `${KOK}/hicaz-seferi/` }),
  p("pera-tedarik", "site", "Pera Tedarik", "#e8890c", ["Procurement", "Satın alma"],
    ["Purchasing on behalf of businesses: product groups by sector and a quote flow.", "İşletmeler adına satın alma: sektöre göre ürün grupları ve teklif akışı."],
    { durum: "konsept", kapak: kapak("pera-tedarik"), link: `${KOK}/pera-tedarik/` }),
  p("beyaz-kasap", "site", "Beyaz Kasap", "#9f1d20", ["Butcher", "Kasap"],
    ["A storytelling site for a neighbourhood butcher that comes alive as you scroll.", "Kaydırdıkça canlanan, hikâye anlatan mahalle kasabı sitesi."],
    { durum: "konsept", kapak: kapak("beyaz-kasap"), link: `${KOK}/beyaz-kasap/` }),
  p("sut-atolyesi", "site", "Süt Atölyesi", "#5b8fb9", ["Dairy", "Süt ürünleri"],
    ["A dairy workshop's products and how they are made.", "Bir süt atölyesinin ürünleri ve nasıl yapıldıkları."],
    { durum: "konsept", kapak: kapak("sut-atolyesi"), link: `${KOK}/sut-atolyesi/` }),
  p("taze-gross", "site", "Taze Gross", "#16a34a", ["Grocery", "Market"],
    ["A neighbourhood grocery's campaigns and aisles, front and centre.", "Mahalle marketinin kampanyaları ve reyonları, en önde."],
    { durum: "konsept", kapak: kapak("taze-gross"), link: `${KOK}/taze-gross/` }),

  // ---------------------------------------------------------------- uygulamalar ve pazar yerleri
  p("fedek", "uygulama", "FEDEK", "#c8102e", ["B2B ordering · Germany", "B2B sipariş · Almanya"],
    ["German and Turkish ordering app and site: customer prices, live stock, order tracking.", "Almanca ve Türkçe sipariş uygulaması ve site: cariye özel fiyat, canlı stok, takip."],
    { durum: "prototip", kapak: kapak("fedek"), link: `${KOK}/fedek-siparis/` }),
  p("koza", "uygulama", "Koza Gıda", "#2f7d32", ["B2B ordering", "B2B sipariş"],
    ["Dealers order from their phones; plus the company's corporate site.", "Bayiler telefondan sipariş verir; yanında firmanın kurumsal sitesi."],
    { durum: "prototip", kapak: kapak("koza"), link: `${KOK}/koza-siparis/` }),
  p("rota-dmc", "uygulama", "Rota DMC", "#0f6db3", ["Flight search", "Uçuş arama"],
    ["Compares flights by route and drafts a group's operations plan.", "Uçuşları rotaya göre karşılaştırır, grubun operasyon planını çıkarır."],
    { durum: "prototip", kapak: kapak("rota-dmc"), link: `${KOK}/rota-dmc/` }),
  p("2ygo", "uygulama", "2ygo", "#ec4899", ["Travel agency panel", "Seyahat acentesi paneli"],
    ["Customers, suppliers, bookings, sales reports and a drag-and-drop tour builder.", "Müşteri, tedarikçi, rezervasyon, satış raporu ve sürükle bırak tur tasarımı."],
    { durum: "prototip", kapak: kapak("2ygo"), link: `${KOK}/2ygo/` }),
  p("magazayeri", "uygulama", "Mağazayeri", "#7c3aed", ["Marketplace", "Pazar yeri"],
    ["Shops to rent, buy or take over, plus second-hand shop fittings.", "Kiralık, satılık, devren mağazalar ve ikinci el mağaza eşyası."],
    { durum: "prototip", kapak: kapak("magazayeri"), link: `${KOK}/magazayeri/` }),
  p("depoyeri", "uygulama", "Depoyeri", "#f59e0b", ["Marketplace", "Pazar yeri"],
    ["Warehouse equipment, forklifts and warehouse listings.", "Depo ekipmanı, forklift ve depo ilanları."],
    { durum: "prototip", kapak: kapak("depoyeri"), link: `${KOK}/depoyeri/` }),
  p("peramen", "uygulama", "peramen", "#1800ad", ["E-commerce", "E-ticaret"],
    ["An online store for men's grooming: categories, product pages, cart and campaigns.", "Erkek bakım mağazası: kategoriler, ürün sayfaları, sepet ve kampanyalar."],
    { durum: "prototip", kapak: kapak("peramen"), link: `${KOK}/peramen/` }),
  p("peranote", "uygulama", "PeraNote", "#9bbf2a", ["Notes & life planner", "Not ve yaşam düzeni"],
    ["Notes, meetings, reminders, journals and a whiteboard — installable on your phone.", "Not, toplantı, hatırlatıcı, günlük ve çizim tahtası; telefona kurulabilir."],
    { durum: "prototip", kapak: kapak("peranote"), link: `${KOK}/peranote/` }),
  p("perabook", "uygulama", "Perabook", "#a16207", ["Story bible", "Hikâye dosyası"],
    ["Characters, places and chapters for writers, in one place.", "Yazarlar için karakterler, mekânlar ve bölümler tek yerde."],
    { durum: "prototip", kapak: kapak("perabook"), link: `${KOK}/perabook/` }),

  // ---------------------------------------------------------------- masaüstü
  p("perasistan", "masaustu", "Perasistan", "#38bdf8", ["Voice assistant · Windows", "Sesli asistan · Windows"],
    ["Runs Outlook, Excel, PDFs and windows by voice. 333 commands; asks before anything risky.", "Outlook, Excel, PDF ve pencereleri sesle yönetir. 333 komut; riskli işte önce sorar."],
    { durum: "prototip", kapak: kapak("perasistan"), link: `${KOK}/perasistan/` }),

  // ---------------------------------------------------------------- filmler (süreler dosyalardan)
  p("film-perabayt", "film", "Perabayt", "#c6e35c", ["Brand film · 4K", "Marka filmi · 4K"],
    ["A cyberpunk brand film cut to the beat of the music.", "Müziğin ritmine kesilmiş siberpunk marka filmi."],
    { kapak: kapak("film-perabayt"), sure: "1:34" }),
  p("film-perabayt-kurumsal", "film", "Perabayt — corporate", "#7fb800", ["Corporate film", "Kurumsal film"],
    ["What the studio does, product by product.", "Stüdyonun ne yaptığı, ürün ürün."],
    { kapak: kapak("film-perabayt-kurumsal"), sure: "1:39", ad: { en: "Perabayt — corporate", tr: "Perabayt — kurumsal" } }),
  p("film-pera-reklam", "film", "Pera Yönetim — ad", "#ff6a1a", ["Ad film · 4K", "Reklam filmi · 4K"],
    ["Kinetic type and isometric scenes, in landscape and vertical.", "Kinetik tipografi ve izometrik sahneler; yatay ve dikey."],
    { kapak: kapak("film-pera-reklam"), sure: "1:33", ad: { en: "Pera Yönetim — ad", tr: "Pera Yönetim — reklam" } }),
  p("film-pera-tanitim", "film", "Pera Yönetim — launch", "#1d3f8f", ["Launch film", "Tanıtım filmi"],
    ["Three cuts: 16:9, 21:9 and Reels.", "Üç kesim: 16:9, 21:9 ve Reels."],
    { kapak: kapak("film-pera-tanitim"), sure: "1:39", ad: { en: "Pera Yönetim — launch", tr: "Pera Yönetim — tanıtım" } }),
  p("film-tourpigo", "film", "tourpigo", "#ff7300", ["Ad film", "Reklam filmi"],
    ["A passport that fills with stamps, destination by destination.", "Gittikçe damgayla dolan bir pasaport, şehir şehir."],
    { kapak: kapak("film-tourpigo"), sure: "1:00" }),
  p("film-ajwa", "film", "AJWA Hotels", "#b08d57", ["Vertical film", "Dikey film"],
    ["Rooms, suites and Cappadocia, for social.", "Odalar, süitler ve Kapadokya; sosyal medya için."],
    { kapak: kapak("film-ajwa"), sure: "1:00", dikey: true }),
  p("film-lesclefsdor", "film", "Les Clefs d’Or Türkiye", "#d4a24c", ["Vertical film · TR + EN", "Dikey film · TR + EN"],
    ["The door one phone call opens.", "Bir telefonla açılan kapı."],
    { kapak: kapak("film-lesclefsdor"), sure: "0:30", dikey: true }),
  p("film-anahtar", "film", "Turnkey store", "#1d3f8f", ["Reels", "Reels"],
    ["From an empty shop to opening day.", "Boş dükkândan açılış gününe."],
    { kapak: kapak("film-anahtar"), sure: "0:30", dikey: true, ad: { en: "Turnkey store", tr: "Anahtar teslim mağaza" } }),
];

// film ve deney adlarının dile göre biçimi
export const projeAdi = (x, dil) => (x.ad && typeof x.ad === "object" ? x.ad[dil] : x.ad);

export const TURLER = {
  en: { hepsi: "All", urun: "Products", site: "Websites", uygulama: "Apps", masaustu: "Desktop", film: "Films" },
  tr: { hepsi: "Hepsi", urun: "Ürünler", site: "Siteler", uygulama: "Uygulamalar", masaustu: "Masaüstü", film: "Filmler" },
};
