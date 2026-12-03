// İç sayfaların metinleri (İngilizce / Türkçe): işler, vaka, hakkımda, özgeçmiş, laboratuvar, 404.
export const SAYFA = {
  en: {
    menu: { work: "Work", about: "About", lab: "Lab", resume: "Résumé" },
    isler: {
      etiket: "Work", baslik: "Everything I've shipped.", metin: "Nine products across web, mobile and desktop — each one designed, built and shipped end to end.",
      suzgec: { hepsi: "All", web: "Web", mobil: "Web + mobile", masaustu: "Desktop" }, ac: "Open case study",
    },
    vaka: {
      tumu: "All work", rol: "Role", yil: "Year", yigin: "Stack", canli: "Open live demo", ozet: "Overview", ozellik: "What it does",
      muhendislik: "Under the hood", galeri: "Screens", surukle: "Drag to explore", sonraki: "Next project",
    },
    hakkimda: {
      etiket: "About", baslik: "I build products end to end.",
      ilkeler: {
        etiket: "How I work",
        liste: [
          ["I listen", "Before any code, I talk through who does what and sketch the screens on paper."],
          ["I structure", "I write the rules into the system itself, so a wrong action is blocked from the start."],
          ["I measure", "How fast does it open, where does it slow down? I don't guess; I measure and fix."],
          ["I ship", "I ship it and write down how to use it. It's done when people are actually using it."],
        ],
      },
      araclar: { etiket: "Toolbox", baslik: "Tools I use every week.", ipucu: "Drag them around." },
      egitim: "Education",
    },
    ozgecmis: {
      etiket: "Résumé", indir: "Download PDF", yazdir: "Print", ozet: "Summary",
      ozetMetin: "Full-stack software engineer who designs, builds and ships complete products: interface, backend, database and mobile. Comfortable owning a product end to end, from data model to deploy.",
      deneyim: "Experience", projeler: "Selected projects", beceriler: "Skills", egitim: "Education", iletisim: "Contact",
      beceriGrup: [["Languages", "TypeScript, JavaScript, C#, Dart, Python, SQL"], ["Web", "React, Next.js, Vite, Tailwind CSS, Ant Design, TanStack Query"], ["Backend & data", "ASP.NET Core, Entity Framework Core, Node.js, Supabase, PostgreSQL"], ["Mobile & desktop", "Flutter, PWA, WPF"], ["3D & film", "Three.js, WebGL, Blender, Remotion"], ["Infrastructure", "Git, Docker, GitHub Actions, Vercel"], ["AI", "Claude, Gemini, ChatGPT, Veo, Higgsfield, GitHub Copilot, Hugging Face, Ollama"]],
    },
    lab: {
      etiket: "Lab", baslik: "Small things, built properly.", metin: "Experiments that run right here in your browser. Play with them.",
      deneyler: {
        terminal: ["Terminal", "A shell with real commands. Try help, projects or sudo hire-me."],
        yercekimi: ["Gravity", "Rigid-body physics with matter-js. Grab, throw, stack."],
        karinca: ["Ant colony optimisation", "Ants find the shortest path together. Click a node to move the food."],
        portre: ["Portrait engine", "A WebGL2 head built from pose frames. It follows your cursor and blinks."],
        kinetik: ["Kinetic type", "Type anything; the letters run from your cursor."],
      },
      tur: "Rounds", ilk: "First path", enIyi: "Best path", yaz: "Type here",
    },
    yok: { baslik: "I haven't built this page yet.", metin: "This page doesn't exist — but the icons still fall.", ana: "Back home" },
  },
  tr: {
    menu: { work: "Projeler", about: "Hakkımda", lab: "Lab", resume: "Özgeçmiş" },
    isler: {
      etiket: "Projeler", baslik: "Yayına aldığım her şey.", metin: "Web, mobil ve masaüstünde dokuz ürün; her biri uçtan uca tasarlandı, geliştirildi ve yayına alındı.",
      suzgec: { hepsi: "Hepsi", web: "Web", mobil: "Web + mobil", masaustu: "Masaüstü" }, ac: "Vaka çalışmasını aç",
    },
    vaka: {
      tumu: "Tüm işler", rol: "Rol", yil: "Yıl", yigin: "Teknoloji", canli: "Canlı demoyu aç", ozet: "Genel bakış", ozellik: "Ne yapıyor",
      muhendislik: "Arka planda", galeri: "Ekranlar", surukle: "Gezmek için sürükleyin", sonraki: "Sıradaki proje",
    },
    hakkimda: {
      etiket: "Hakkımda", baslik: "Ürünleri uçtan uca geliştiriyorum.",
      ilkeler: {
        etiket: "Nasıl çalışırım",
        liste: [
          ["Dinlerim", "Kod yazmadan önce işi kimin nasıl yaptığını konuşur, ekranları kâğıda çizerim."],
          ["Kurgularım", "Kuralları sistemin içine yazarım; yanlış bir işlem daha baştan yapılamaz."],
          ["Ölçerim", "Sayfa ne kadar hızlı açılıyor, nerede yavaşlıyor? Tahmin etmem; ölçer, düzeltirim."],
          ["Yayınlarım", "Yayına alır, nasıl kullanılacağını yazarım. İnsanlar kullanmaya başlayınca iş biter."],
        ],
      },
      araclar: { etiket: "Araç kutusu", baslik: "Her hafta kullandığım araçlar.", ipucu: "Tutup sürükleyin." },
      egitim: "Eğitim",
    },
    ozgecmis: {
      etiket: "Özgeçmiş", indir: "PDF indir", yazdir: "Yazdır", ozet: "Özet",
      ozetMetin: "Ürünleri baştan sona tasarlayan, geliştiren ve yayına alan Full-Stack Yazılım Mühendisi: arayüz, sunucu, veritabanı ve mobil. Veri modelinden yayına kadar bir ürünün tamamını üstlenir.",
      deneyim: "Deneyim", projeler: "Seçili projeler", beceriler: "Beceriler", egitim: "Eğitim", iletisim: "İletişim",
      beceriGrup: [["Diller", "TypeScript, JavaScript, C#, Dart, Python, SQL"], ["Web", "React, Next.js, Vite, Tailwind CSS, Ant Design, TanStack Query"], ["Sunucu ve veri", "ASP.NET Core, Entity Framework Core, Node.js, Supabase, PostgreSQL"], ["Mobil ve masaüstü", "Flutter, PWA, WPF"], ["3B ve film", "Three.js, WebGL, Blender, Remotion"], ["Altyapı", "Git, Docker, GitHub Actions, Vercel"], ["Yapay zekâ", "Claude, Gemini, ChatGPT, Veo, Higgsfield, GitHub Copilot, Hugging Face, Ollama"]],
    },
    lab: {
      etiket: "Lab", baslik: "Küçük şeyler, doğru yapılmış.", metin: "Tarayıcınızda burada çalışan deneyler. Oynayın.",
      deneyler: {
        terminal: ["Terminal", "Gerçek komutları olan bir kabuk. help, projects ya da sudo hire-me deneyin."],
        yercekimi: ["Yerçekimi", "matter-js ile katı cisim fiziği. Tut, fırlat, üst üste koy."],
        karinca: ["Karınca kolonisi optimizasyonu", "Karıncalar en kısa yolu birlikte bulur. Yiyeceği taşımak için bir düğüme tıklayın."],
        portre: ["Portre motoru", "Poz karelerinden kurulan WebGL2 baş. İmlecinizi izler, göz kırpar."],
        kinetik: ["Kinetik yazı", "Bir şey yazın; harfler imlecinizden kaçar."],
      },
      tur: "Tur", ilk: "İlk yol", enIyi: "En iyi yol", yaz: "Buraya yazın",
    },
    yok: { baslik: "Bu sayfayı henüz yapmadım.", metin: "Bu sayfa yok; ama ikonlar yine de düşüyor.", ana: "Ana sayfaya dön" },
  },
};
