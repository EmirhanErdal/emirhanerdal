// Ana sayfanın E (perabayt "Yeniden tasarım") düzenindeki metinleri. Rakamlar doğrulanmış gerçek değerlerdir:
// 9 = ISLER'deki ürün sayısı; 4 = Karbon, Hidrojen, Oksijen ve tourpigo.com'un paylaştığı tek veritabanı;
// 219 = PC Audit test paketi (dotnet test).
export const EV = {
  en: {
    acilis: { baslik: "I build products end to end.", vurgu: "end to end", isler: "Selected work", cv: "Résumé" },
    isler: {
      etiket: "Selected work", baslik: "Products I designed, built and shipped.", vurgu: "shipped",
      alt: "Every one of these was built end to end — from the first sketch to the database, the deploy and the launch film.",
      git: "Read the case study", canli: "Live demo", tumu: "See all work",
    },
    rakam: {
      etiket: "In numbers",
      liste: [["9", "products designed, built and shipped end to end"], ["4", "apps sharing one PostgreSQL database"], ["219", "automated tests guarding PC Audit"]],
    },
    yigin: { etiket: "Range", baslik: "Every layer of the stack.", alt: "Each one backed by something I actually built." },
    yol: { baslik: "Experience.", alt: "From my first internship to co-founding a studio — in order.", simdi: "Now", egitim: "Education", basladi: "Started" },
    lab: { baslik: "Lab.", alt: "A real terminal. Some commands change this page.", not: "Type anything — or tap a command. It works on your phone too.", git: "Open the full lab" },
  },
  tr: {
    acilis: { baslik: "Ürünleri uçtan uca yapıyorum.", vurgu: "uçtan uca", isler: "Seçili işler", cv: "Özgeçmiş" },
    isler: {
      etiket: "Seçili işler", baslik: "Tasarlayıp geliştirdiğim ve yayına aldığım ürünler.", vurgu: "yayına",
      alt: "Hepsi uçtan uca yapıldı: ilk eskizden veritabanına, yayına ve tanıtım filmine kadar.",
      git: "Vaka çalışmasını okuyun", canli: "Canlı demo", tumu: "Tüm işler",
    },
    rakam: {
      etiket: "Rakamlarla",
      liste: [["9", "uçtan uca tasarlanıp geliştirilen ve yayına alınan ürün"], ["4", "aynı PostgreSQL veritabanını paylaşan uygulama"], ["219", "PC Audit'i koruyan otomatik test"]],
    },
    yigin: { etiket: "Yetkinlik", baslik: "Yığının her katmanı.", alt: "Her birinin arkasında gerçekten yaptığım bir iş var." },
    yol: { baslik: "Deneyim.", alt: "İlk stajımdan bir stüdyonun kurucu ortaklığına, sırasıyla.", simdi: "Şimdi", egitim: "Eğitim", basladi: "Başladı" },
    lab: { baslik: "Lab.", alt: "Gerçek bir terminal. Bazı komutlar bu sayfayı değiştirir.", not: "Bir şey yazın ya da bir komuta dokunun. Telefonda da çalışır.", git: "Laboratuvarın tamamı" },
  },
};
