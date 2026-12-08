// emirhanerdal.com metinleri (İngilizce ana dil, Türkçe /tr). Kaynak: Perabayt sitesindeki Ben Kimim / özgeçmiş
// içeriği (content/cv.js) ve yayındaki ürünler. Rakam ve iddia uydurulmaz; her kanıt gerçek bir işe dayanır.

import karbon from "@/assets/work/karbon.png?format=webp&w=1600";
import hidrojen from "@/assets/work/hidrojen.png?format=webp&w=1600";
import oksijen from "@/assets/work/oksijen.png?format=webp&w=1600";
import tourpigo from "@/assets/work/tourpigo.png?format=webp&w=1600";
import peramar from "@/assets/work/peramar.jpg?format=webp&w=1600";
import peraOnline from "@/assets/work/pera-online.png?format=webp&w=1600";
import ants from "@/assets/work/ants.png?format=webp&w=1600";
import denetim from "@/assets/projeler/denetim-cebi.jpg?format=webp&w=1600";

export const ILETISIM = {
  eposta: "emirhanerdal49@gmail.com",
  linkedin: "https://www.linkedin.com/in/emirhanerdal",
  github: "https://github.com/EmirhanErdal",
  cv: "/cv/emirhan-erdal-cv.pdf",
  cvTr: "/cv/emirhan-erdal-ozgecmis.pdf",
  vcf: "/cv/emirhan-erdal.vcf",
};

// Seçili işler: sıra = önem. Görsel yoksa satır yalnız metinle görünür.
export const ISLER = [
  { slug: "karbon", ad: "Karbon", yil: "2026", gorsel: karbon, renk: "#7a1f35",
    tur: { en: "ERP · finance, purchasing, operations", tr: "ERP · finans, satın alma, operasyon" },
    yigin: ["Next.js", "TypeScript", "PostgreSQL", "Supabase"] },
  { slug: "hidrojen", ad: "Hidrojen", yil: "2026", gorsel: hidrojen, renk: "#3f9a3a",
    tur: { en: "CRM · pipeline, quotes, inbox", tr: "CRM · satış hattı, teklif, gelen kutusu" },
    yigin: ["Next.js", "TypeScript", "PostgreSQL", "Supabase"] },
  { slug: "oksijen", ad: "Oksijen", yil: "2026", gorsel: oksijen, renk: "#2f6bea",
    tur: { en: "Agency & management panel", tr: "Acente ve yönetim paneli" },
    yigin: ["Next.js", "TypeScript", "Supabase"] },
  { slug: "tourpigo", ad: "tourpigo", yil: "2026", gorsel: tourpigo, renk: "#ff7300",
    tur: { en: "Travel booking platform · 300 real tours", tr: "Tur satış platformu · 300 gerçek tur" },
    yigin: ["Next.js", "Supabase", "PostgreSQL"] },
  { slug: "peramar", ad: "PERAMAR", yil: "2026", gorsel: peramar, renk: "#178a7f",
    tur: { en: "Role-based retail operations app", tr: "Rol bazlı market operasyon uygulaması" },
    yigin: ["React", "TypeScript", "Vite"] },
  { slug: "pera-online", ad: "Pera Online", yil: "2026", gorsel: peraOnline, renk: "#e8642c",
    tur: { en: "Grocery delivery · store, picker, courier", tr: "Eve teslim · mağaza, toplayıcı, kurye" },
    yigin: ["React", "TypeScript", "Leaflet"] },
  { slug: "ants", ad: "A.N.T.S", yil: "2026", gorsel: ants, renk: "#ff7a3d",
    tur: { en: "Windows desktop app · six autonomous agents", tr: "Windows uygulaması · altı otonom ajan" },
    yigin: [".NET 10", "WPF", "WebView2"] },
  { slug: "denetim-cebi", ad: "Denetim Cebi", yil: "2026", gorsel: denetim, renk: "#22c08a",
    tur: { en: "Offline-first field audit PWA", tr: "Çevrimdışı çalışan saha denetim uygulaması" },
    yigin: ["PWA", "JavaScript", "IndexedDB"] },
  { slug: "pc-audit", ad: "PC Audit", yil: "2026", gorsel: null, renk: "#a78bfa",
    tur: { en: "Read-only, consent-first Windows inventory · 219 tests", tr: "Salt okunur, onay tabanlı Windows envanteri · 219 test" },
    yigin: [".NET", "WPF", "MVVM"] },
];

export const METIN = {
  en: {
    dil: "en",
    nav: { work: "Work", range: "Range", path: "Experience", contact: "Contact" },
    durum: "Open to new roles",
    saat: "Istanbul",
    hero: {
      etiket: "Mobile & full-stack engineer",
      konum: "Istanbul, Türkiye",
      selam: "Hi, I'm Emirhan.",
      metin: "I design, build and ship complete products — mobile app, interface, backend and database, along with the brand and film around them.",
      isler: "Selected work",
      cv: "Résumé (PDF)",
      kopyala: "Copy email",
      kopyalandi: "Copied",
      canli: "Live · WebGL2",
      takip: "Follows your cursor",
      acik: ["Open to new roles", "Open to relocation", "Open to remote"],
    },
    alanlar: ["Frontend", "Backend", "Databases", "Mobile", "Desktop", "Security", "AI", "Product design", "3D", "Film"],
    work: {
      etiket: "Selected work",
      baslik: "Products I designed, built and shipped.",
      metin: "Every one of these was built end to end — from the first sketch to the database, the deploy and the launch film.",
      sutun: ["#", "Project", "What it is", "Stack", "Year"],
    },
    range: {
      etiket: "Range",
      baslik: "Every layer of the stack.",
      metin: "Not a specialist in one corner — the whole product, top to bottom. Each line below is backed by something I actually built.",
      alanlar: [
        { ad: "Frontend", araclar: "React · Next.js · TypeScript · WebGL", kanit: ["This portrait: a WebGL2 engine that follows your cursor", "perabayt.com: 416 prerendered pages in 13 languages"] },
        { ad: "Backend & data", araclar: "ASP.NET Core · Node.js · PostgreSQL · Supabase", kanit: ["Karbon: double-entry ledger with an immutable journal; writes only through RPCs", "300 tours, 2,675 departures loaded and validated by scripts"] },
        { ad: "Security", araclar: "Row-level security · least privilege · auditability", kanit: ["Row-level security and cost privacy across four apps", "PC Audit: read-only, consent-first by design"] },
        { ad: "Mobile & desktop", araclar: "Flutter · PWA · WPF · WebView2", kanit: ["Denetim Cebi: offline-first PWA with IndexedDB", "A.N.T.S: native Windows app with six agents"] },
        { ad: "AI", araclar: "Claude API · tool use · agents", kanit: ["Tool-calling AI layer for tourpigo (edge function)", "Rule-based fallback when the model is off"] },
        { ad: "Design · 3D · Film", araclar: "Product design · Blender · Remotion", kanit: ["Brands, product films and 3D scenes made in code", "Product design for every app on this page"] },
      ],
    },
    path: { etiket: "Experience", baslik: "The road so far.", simdi: "Now", egitim: "Education" },
    contact: {
      etiket: "Contact",
      baslik: "Let's do much more together.",
      metin: "If you have a role on your team or a product you want to bring to life, write to me and let's talk.",
      linkedin: "LinkedIn",
      eposta: "Email",
      cv: "Résumé (PDF)",
    },
    alt: { yapim: "Designed and built from scratch by Emirhan Erdal.", yigin: "React · Vite · WebGL2" },
  },
  tr: {
    dil: "tr",
    nav: { work: "Projeler", range: "Yetkinlik", path: "Deneyim", contact: "İletişim" },
    durum: "Yeni rollere açık",
    saat: "İstanbul",
    hero: {
      etiket: "Mobil & Full-Stack Yazılım Mühendisi",
      konum: "İstanbul, Türkiye",
      selam: "Merhaba, ben Emirhan.",
      metin: "Ürünleri baştan sona tasarlıyor, geliştiriyor ve yayına alıyorum: mobil uygulama, arayüz, sunucu ve veritabanı; markası ve filmiyle birlikte.",
      isler: "Seçili işler",
      cv: "Özgeçmiş (PDF)",
      kopyala: "E-postayı kopyala",
      kopyalandi: "Kopyalandı",
      canli: "Canlı · WebGL2",
      takip: "İmlecinizi izler",
      acik: ["Yeni rollere açık", "Taşınmaya açık", "Uzaktan çalışmaya açık"],
    },
    alanlar: ["Arayüz", "Sunucu", "Veritabanı", "Mobil", "Masaüstü", "Güvenlik", "Yapay zekâ", "Ürün tasarımı", "3B", "Film"],
    work: {
      etiket: "Seçili işler",
      baslik: "Tasarlayıp geliştirdiğim ve yayına aldığım ürünler.",
      metin: "Hepsi uçtan uca yapıldı: ilk eskizden veritabanına, yayına ve tanıtım filmine kadar.",
      sutun: ["#", "Proje", "Ne", "Teknoloji", "Yıl"],
    },
    range: {
      etiket: "Yetkinlik",
      baslik: "Yığının her katmanı.",
      metin: "Tek bir köşenin uzmanı değil; ürünün tamamı, yukarıdan aşağıya. Aşağıdaki her satırın arkasında gerçekten yaptığım bir iş var.",
      alanlar: [
        { ad: "Arayüz", araclar: "React · Next.js · TypeScript · WebGL", kanit: ["Bu portre: imleci izleyen WebGL2 motoru", "perabayt.com: 13 dilde önceden çizilmiş 416 sayfa"] },
        { ad: "Sunucu ve veri", araclar: "ASP.NET Core · Node.js · PostgreSQL · Supabase", kanit: ["Karbon: değişmez yevmiyeli çift taraflı muhasebe; yazma yalnız RPC ile", "300 tur ve 2.675 kalkış betiklerle yüklendi ve doğrulandı"] },
        { ad: "Güvenlik", araclar: "Satır düzeyi güvenlik · en az yetki · izlenebilirlik", kanit: ["Dört uygulamada satır düzeyi güvenlik ve maliyet gizliliği", "PC Audit: tasarımı gereği salt okunur ve onay tabanlı"] },
        { ad: "Mobil ve masaüstü", araclar: "Flutter · PWA · WPF · WebView2", kanit: ["Denetim Cebi: IndexedDB ile çevrimdışı çalışan PWA", "A.N.T.S: altı ajanlı yerel Windows uygulaması"] },
        { ad: "Yapay zekâ", araclar: "Claude API · araç kullanımı · ajanlar", kanit: ["tourpigo için araç çağıran yapay zekâ katmanı (edge function)", "Model kapalıyken kural tabanlı yedek"] },
        { ad: "Tasarım · 3B · Film", araclar: "Ürün tasarımı · Blender · Remotion", kanit: ["Markalar, ürün filmleri ve kodla üretilen 3B sahneler", "Bu sayfadaki her uygulamanın ürün tasarımı"] },
      ],
    },
    path: { etiket: "Deneyim", baslik: "Buraya kadarki yol.", simdi: "Şimdi", egitim: "Eğitim" },
    contact: {
      etiket: "İletişim",
      baslik: "Birlikte çok daha fazlasını yapalım.",
      metin: "Ekibinizde bir rol ya da hayata geçirmek istediğiniz bir ürün varsa yazın, konuşalım.",
      linkedin: "LinkedIn",
      eposta: "E-posta",
      cv: "Özgeçmiş (PDF)",
    },
    alt: { yapim: "Emirhan Erdal tarafından sıfırdan tasarlandı ve yazıldı.", yigin: "React · Vite · WebGL2" },
  },
};

// Deneyim (Perabayt'taki özgeçmişle aynı; LinkedIn'deki pozisyonlar)
export const DENEYIM = {
  en: [
    { tarih: "2026 —", yer: "AKAR GROUP", rol: "Software Specialist", simdi: true, metin: "Developing ADS, the company's IFS-integrated ERP platform, in a three-person team. Built its mobile apps ADS Mobil and ADS Mobil (Ship) on my own in Flutter; live on Google Play and the App Store. I also built the mobile app for the subcontractor portal." },
    { tarih: "2024 — 2026", yer: "Anpa Gross", rol: "IT Programmer", metin: "ERP and e-invoicing support for 15 stores (Logo, Mikro, MYS ERP, MWS, Veriban): solved users' problems, improved ERP automations, automated warehouse layout and goods receipt, trained staff." },
    { tarih: "2024", yer: "Valentura Technology & Investment", rol: "Software Intern", metin: "Location-based augmented-reality coin-collecting mobile app (Unity, C#); blockchain R&D." },
    { tarih: "2024", yer: "AG Yapı", rol: "Freelance Web Developer", metin: "Paid project alongside my internship: brand identity, a digital catalogue and the company website." },
    { tarih: "2023 — 2024", yer: "Netline Yazılım", rol: "Software Intern", metin: "Installed camera systems and network switches at factory sites; set up and delivered company computers." },
    { tarih: "2023", yer: "Pera Yönetim", rol: "Software Intern", metin: "Built the company website; designed graphics and social media videos." },
  ],
  tr: [
    { tarih: "2026 —", yer: "AKAR GROUP", rol: "Yazılım Uzmanı", simdi: true, metin: "Şirketin IFS ile entegre ERP platformu ADS'yi üç kişilik ekipte geliştiriyorum. Mobil uygulamaları ADS Mobil ve ADS Mobil (Ship)'i Flutter ile tek başıma yaptım; Google Play ve App Store'da yayında. Taşeron firmaları için portalın mobil uygulamasını da geliştirdim." },
    { tarih: "2024 — 2026", yer: "Anpa Gross", rol: "Bilgi İşlem Programcısı", metin: "15 mağazanın ERP ve e-fatura desteği (Logo, Mikro, MYS ERP, MWS, Veriban): kullanıcıların sorunlarını çözdüm, ERP otomasyonlarını iyileştirdim, depo düzeni ve mal kabulünü otomatikleştirdim, personele eğitim verdim." },
    { tarih: "2024", yer: "Valentura Technology & Investment", rol: "Yazılım Stajyeri", metin: "Konuma dayalı, artırılmış gerçeklikle coin toplama mobil uygulaması (Unity, C#); blokzincir Ar-Ge." },
    { tarih: "2024", yer: "AG Yapı", rol: "Serbest Web Geliştirici", metin: "Stajımla birlikte ücretli bir iş: marka kimliği, dijital katalog ve şirketin web sitesi." },
    { tarih: "2023 — 2024", yer: "Netline Yazılım", rol: "Yazılım Stajyeri", metin: "Fabrikalarda kamera sistemleri ve ağ anahtarları (switch) kurdum; şirket bilgisayarlarını kurup teslim ettim." },
    { tarih: "2023", yer: "Pera Yönetim", rol: "Yazılım Stajyeri", metin: "Şirketin web sitesini yaptım; tasarımlar ve sosyal medya videoları hazırladım." },
  ],
  egitim: { en: { tarih: "2020 — 2024", yer: "İnönü University", rol: "B.Sc. Computer Engineering · GPA 3.00 / 4.00" }, tr: { tarih: "2020 — 2024", yer: "İnönü Üniversitesi", rol: "Bilgisayar Mühendisliği (Lisans) · Ortalama 3,00 / 4,00" } },
};
