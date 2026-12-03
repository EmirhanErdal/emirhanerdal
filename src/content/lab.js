// Lab sayfasındaki yeni deneylerin (05 ve sonrası) metinleri: başlık, tek cümle açıklama ve düğme/etiket metinleri.
// Türkçe metinler birinci tekil şahıs ve sade; İngilizcesi aynı tonda.

export const LAB = {
  tr: {
    yol: {
      ad: "Yol bulma", metin: "A*, Dijkstra ve açgözlü aramanın aynı ızgarayı nasıl taradığını görmek için yazdım; duvar çizip uçları sürükleyebilirsiniz.",
      ui: { baslat: "Başlat", labirent: "Labirent", temizle: "Temizle", ziyaret: "Taranan hücre", uzunluk: "Yol uzunluğu", sure: "Hesap süresi", yok: "Yol yok", ipucu: "Boş hücreye sürükleyerek duvar çizin; yeşil ve mavi noktaları taşıyın.", algo: { astar: "A*", dijkstra: "Dijkstra", acgozlu: "Açgözlü" } },
    },
    siralama: {
      ad: "Sıralama", metin: "Sıralama algoritmalarını adım adım izleyebilmek için yaptım; her karşılaştırma ve takas sayılıyor.",
      ui: { baslat: "Başlat", duraklat: "Duraklat", karistir: "Karıştır", hiz: "Hız", kars: "Karşılaştırma", takas: "Takas / yazma", algo: { kabarcik: "Kabarcık", ekleme: "Ekleme", hizli: "Hızlı", birlestirme: "Birleştirme", yigin: "Yığın" } },
    },
    yasam: {
      ad: "Yaşam oyunu", metin: "Conway'in dört kuralından doğan hayatı izlemek için yazdım; hücreleri parmağınızla çizebilirsiniz.",
      ui: { oynat: "Oynat", duraklat: "Duraklat", adim: "Adım", rastgele: "Rastgele", tabanca: "Planör tabancası", temizle: "Temizle", nesil: "Nesil", nufus: "Nüfus" },
    },
    suru: {
      ad: "Sürü", metin: "Üç basit kuraldan sürü davranışı çıkıyor; imleci yaklaştırınca kuşlar kaçıyor.",
      ui: { hizalanma: "Hizalanma", uyum: "Uyum", ayrilma: "Ayrılma", kac: "Kaçsınlar", cek: "Gelsinler" },
    },
    parcacik: {
      ad: "Parçacıklarla yazı", metin: "Yazdığınız kelimeyi binlerce parçacıktan kuruyorum; imleçle dağıtın, geri toplanırlar.",
      ui: { yaz: "Kelime", parcacik: "parçacık" },
    },
    mandelbrot: {
      ad: "Mandelbrot", metin: "Hesabı ayrı bir iş parçacığında (Web Worker) yapıyorum, sayfa hiç takılmıyor; yakınlaştırmak için bir yere dokunun.",
      ui: { uzaklas: "Uzaklaş", sifirla: "Sıfırla", yakinlik: "Yakınlık", yineleme: "Yineleme", sinir: "Kayan nokta sınırına geldiniz", hesap: "Hesaplanıyor" },
    },
    dalga: {
      ad: "Dalga", metin: "Dalga denklemini bir ızgarada çözüyorum; yüzeye dokunun ya da parmağınızı gezdirin.",
      ui: { yagmur: "Yağmur", sakin: "Durgunlaştır" },
    },
    easing: {
      ad: "Easing editörü", metin: "Animasyon eğrilerini elle ayarlamak için yaptım; tutamaçları sürükleyin, CSS satırını kopyalayın.",
      ui: { kopyala: "Kopyala", kopyalandi: "Kopyalandı", oynat: "Oynat", hazir: { ease: "ease", inout: "ease-in-out", apple: "Bu site", geri: "Geri tepme" }, dogrusal: "Doğrusal" },
    },
    kontrast: {
      ad: "Kontrast ölçer", metin: "WCAG kontrast oranını canlı hesaplıyorum; geçmeyen renge en yakın geçen tonu da öneriyorum.",
      ui: { yazi: "Yazı", zemin: "Zemin", cevir: "Yer değiştir", oran: "Kontrast oranı", normal: "Normal yazı", buyuk: "Büyük yazı", oneri: "Öneri", uygula: "Uygula", ornek: "Okunabilir mi?", ornekAlt: "Bu satır seçtiğiniz renklerle yazıldı.", gecti: "Geçti", kaldi: "Kaldı" },
    },
    sentez: {
      ad: "Sentezleyici", metin: "Web Audio ile sıfırdan bir synth kurdum; tuşlara basın ya da klavyeden A S D F ile çalın.",
      ui: { dalga: "Dalga", saldiri: "Atak", birakma: "Bırakma", filtre: "Filtre", oktav: "Oktav", ses: "Ses kullanıcı dokunana kadar kapalı.", sekiller: { sine: "Sinüs", triangle: "Üçgen", sawtooth: "Testere", square: "Kare dalga" } },
    },
    agac: {
      ad: "Fraktal ağaç", metin: "Tek bir özyineli fonksiyondan ağaç büyütüyorum; dallar imlecin rüzgârıyla sallanıyor.",
      ui: { aci: "Açı", derinlik: "Derinlik", oran: "Dal oranı", ruzgar: "Rüzgâr", dal: "dal" },
    },
    yay: {
      ad: "Yay fiziği", metin: "Arayüz animasyonlarında kullandığım yay modelini görünür kıldım; topu çekip bırakın.",
      ui: { sertlik: "Sertlik", sonum: "Sönüm", kutle: "Kütle", oran: "Sönüm oranı", az: "az sönümlü", kritik: "kritik", asiri: "aşırı sönümlü" },
    },
    telkafes: {
      ad: "Tel kafes 3B", metin: "Kütüphane kullanmadan, yalnız matris çarpımıyla üç boyut çiziyorum; sürükleyerek çevirin.",
      ui: { simit: "Simit", kure: "Küre", dugum: "Düğüm", yuzey: "Yüzey", kose: "Köşe", kenar: "Kenar" },
    },
    harmonograf: {
      ad: "Harmonograf", metin: "Sönümlü iki sarkacın çizdiği eğrileri ekranda yeniden kurdum; oranlarla oynayın.",
      ui: { x: "X frekansı", y: "Y frekansı", faz: "Faz", sonum: "Sönüm", rastgele: "Rastgele", ciz: "Yeniden çiz" },
    },
    regex: {
      ad: "Regex test", metin: "Deseni ayrı bir iş parçacığında çalıştırıyorum; felaket geri izleme sayfayı kilitlemeden durduruluyor.",
      ui: { desen: "Desen", metin: "Metin", eslesme: "eşleşme", yok: "Eşleşme yok", zaman: "Bu desen çok uzun sürdü, çalışmayı durdurdum.", hazir: { eposta: "E-posta", tarih: "Tarih", felaket: "Felaketi dene" }, grup: "grup" },
    },
    json: {
      ad: "JSON ayrıştırıcı", metin: "JSON.parse yerine kendi ayrıştırıcımı yazdım; hatanın satırını ve sütununu tam gösteriyor.",
      ui: { bicimlendir: "Biçimlendir", kucult: "Küçült", sirala: "Anahtarları sırala", gecerli: "Geçerli JSON", anahtar: "anahtar", derinlik: "derinlik", bayt: "bayt", satir: "Satır", sutun: "sütun",
        hata: { bekle: "{x} bekleniyordu", bitis: "Metin beklenmedik yerde bitti", fazla: "Değerden sonra fazladan karakter var", karakter: "Beklenmeyen karakter: {x}", kacis: "Geçersiz kaçış dizisi", kontrol: "Dizgede kaçışsız kontrol karakteri", sayi: "Geçersiz sayı" } },
    },
    akis: {
      ad: "Akış alanı", metin: "Kendi yazdığım Perlin gürültüsüyle parçacıklara yön veriyorum; her tohum yeni bir çizim.",
      ui: { yeni: "Yeni tohum", olcek: "Ölçek", kivrim: "Kıvrım", tohum: "Tohum" },
    },
    yazma: {
      ad: "Yazma hızı", metin: "Ne kadar hızlı yazdığınızı ölçüyorum; doğruluk da sayılıyor.",
      ui: { yeni: "Yeni cümle", yaz: "Buraya yazın", dk: "kelime/dk", dogruluk: "doğruluk", sure: "sn", bitti: "Bitti" },
      cumleler: [
        "Kod bir kez yazılır ama yüzlerce kez okunur, o yüzden sade yazmaya çalışıyorum.",
        "İyi bir arayüz kullanıcıya ne yapacağını söylemez, ona zaten bildiğini hissettirir.",
        "Hata mesajı da tasarımın parçası; ne olduğunu ve ne yapılacağını açıkça söylemeli.",
        "Önce çalıştır, sonra doğru yap, en son hızlandır sırasına sadık kalıyorum.",
        "Küçük bir değişikliği yayına almak büyük bir değişikliği beklemekten daha güvenli.",
      ],
    },
  },
  en: {
    yol: {
      ad: "Pathfinding", metin: "I wrote this to see how A*, Dijkstra and greedy search sweep the same grid; draw walls and drag the endpoints.",
      ui: { baslat: "Run", labirent: "Maze", temizle: "Clear", ziyaret: "Cells searched", uzunluk: "Path length", sure: "Compute time", yok: "No path", ipucu: "Drag across empty cells to draw walls; move the green and blue dots.", algo: { astar: "A*", dijkstra: "Dijkstra", acgozlu: "Greedy" } },
    },
    siralama: {
      ad: "Sorting", metin: "I built this to watch sorting algorithms step by step; every comparison and swap is counted.",
      ui: { baslat: "Start", duraklat: "Pause", karistir: "Shuffle", hiz: "Speed", kars: "Comparisons", takas: "Swaps / writes", algo: { kabarcik: "Bubble", ekleme: "Insertion", hizli: "Quick", birlestirme: "Merge", yigin: "Heap" } },
    },
    yasam: {
      ad: "Game of Life", metin: "I wrote this to watch life emerge from Conway's four rules; you can draw cells with your finger.",
      ui: { oynat: "Play", duraklat: "Pause", adim: "Step", rastgele: "Random", tabanca: "Glider gun", temizle: "Clear", nesil: "Generation", nufus: "Population" },
    },
    suru: {
      ad: "Flock", metin: "Three simple rules add up to a flock; bring your cursor close and the birds scatter.",
      ui: { hizalanma: "Alignment", uyum: "Cohesion", ayrilma: "Separation", kac: "Scatter", cek: "Gather" },
    },
    parcacik: {
      ad: "Particle type", metin: "I build the word you type out of thousands of particles; scatter them and they find their way back.",
      ui: { yaz: "Word", parcacik: "particles" },
    },
    mandelbrot: {
      ad: "Mandelbrot", metin: "The maths runs on a separate thread (a Web Worker), so the page never stutters; tap anywhere to zoom in.",
      ui: { uzaklas: "Zoom out", sifirla: "Reset", yakinlik: "Zoom", yineleme: "Iterations", sinir: "You've reached floating-point limits", hesap: "Computing" },
    },
    dalga: {
      ad: "Ripple", metin: "I solve the wave equation on a grid; tap the surface or drag your finger across it.",
      ui: { yagmur: "Rain", sakin: "Calm" },
    },
    easing: {
      ad: "Easing editor", metin: "I made this to tune animation curves by hand; drag the handles and copy the CSS line.",
      ui: { kopyala: "Copy", kopyalandi: "Copied", oynat: "Play", hazir: { ease: "ease", inout: "ease-in-out", apple: "This site", geri: "Overshoot" }, dogrusal: "Linear" },
    },
    kontrast: {
      ad: "Contrast checker", metin: "I calculate the WCAG contrast ratio live, and suggest the closest shade that passes.",
      ui: { yazi: "Text", zemin: "Background", cevir: "Swap", oran: "Contrast ratio", normal: "Normal text", buyuk: "Large text", oneri: "Suggestion", uygula: "Apply", ornek: "Is it readable?", ornekAlt: "This line uses the colours you picked.", gecti: "Pass", kaldi: "Fail" },
    },
    sentez: {
      ad: "Synthesiser", metin: "I built a synth from scratch with Web Audio; press the keys or play A S D F on your keyboard.",
      ui: { dalga: "Wave", saldiri: "Attack", birakma: "Release", filtre: "Filter", oktav: "Octave", ses: "Sound stays off until you touch a key.", sekiller: { sine: "Sine", triangle: "Triangle", sawtooth: "Saw", square: "Square wave" } },
    },
    agac: {
      ad: "Fractal tree", metin: "I grow a tree from a single recursive function; the branches sway in your cursor's wind.",
      ui: { aci: "Angle", derinlik: "Depth", oran: "Branch ratio", ruzgar: "Wind", dal: "branches" },
    },
    yay: {
      ad: "Spring physics", metin: "I made the spring model I use for interface animation visible; pull the ball and let go.",
      ui: { sertlik: "Stiffness", sonum: "Damping", kutle: "Mass", oran: "Damping ratio", az: "underdamped", kritik: "critical", asiri: "overdamped" },
    },
    telkafes: {
      ad: "3D wireframe", metin: "No library, just matrix maths drawing in three dimensions; drag to rotate.",
      ui: { simit: "Torus", kure: "Sphere", dugum: "Knot", yuzey: "Surface", kose: "Vertices", kenar: "Edges" },
    },
    harmonograf: {
      ad: "Harmonograph", metin: "I rebuilt the curves two damped pendulums draw; play with the ratios.",
      ui: { x: "X frequency", y: "Y frequency", faz: "Phase", sonum: "Damping", rastgele: "Random", ciz: "Redraw" },
    },
    regex: {
      ad: "Regex tester", metin: "I run the pattern on a separate thread, so catastrophic backtracking is stopped without freezing the page.",
      ui: { desen: "Pattern", metin: "Text", eslesme: "matches", yok: "No matches", zaman: "This pattern took too long, so I stopped it.", hazir: { eposta: "Email", tarih: "Date", felaket: "Try a disaster" }, grup: "group" },
    },
    json: {
      ad: "JSON parser", metin: "I wrote my own parser instead of JSON.parse; it points to the exact line and column of an error.",
      ui: { bicimlendir: "Format", kucult: "Minify", sirala: "Sort keys", gecerli: "Valid JSON", anahtar: "keys", derinlik: "depth", bayt: "bytes", satir: "Line", sutun: "column",
        hata: { bekle: "Expected {x}", bitis: "Unexpected end of input", fazla: "Extra characters after the value", karakter: "Unexpected character: {x}", kacis: "Invalid escape sequence", kontrol: "Unescaped control character in string", sayi: "Invalid number" } },
    },
    akis: {
      ad: "Flow field", metin: "Particles follow a Perlin noise I wrote myself; every seed is a new drawing.",
      ui: { yeni: "New seed", olcek: "Scale", kivrim: "Curl", tohum: "Seed" },
    },
    yazma: {
      ad: "Typing speed", metin: "I measure how fast you type, and accuracy counts too.",
      ui: { yeni: "New sentence", yaz: "Type here", dk: "wpm", dogruluk: "accuracy", sure: "s", bitti: "Done" },
      cumleler: [
        "Code is written once but read hundreds of times, so I try to keep it simple.",
        "A good interface does not tell people what to do, it makes them feel they already knew.",
        "Error messages are part of the design; they should say what happened and what to do next.",
        "Make it work, make it right, then make it fast, in that order.",
        "Shipping a small change is safer than waiting to ship a big one.",
      ],
    },
  },
};
