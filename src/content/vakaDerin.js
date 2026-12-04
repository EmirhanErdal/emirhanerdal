// Vaka sayfalarının derin bölümleri: kararlar ve bedelleri, mimari şema, gerçek kod parçası. Her şey kaynak koddan
// (C:\Projeler\Perabayt\tourpigo) okunarak yazıldı; kod parçaları depodaki satırların aynısıdır, yalnız aradaki satırlar
// "…" ile atlanır. Sonuç rakamları kullanıcıdan gelmeden eklenmez.

// tourpigo ailesinin ortak mimarisi: dört uygulama, tek veritabanı, edge functions.
export const MIMARI = {
  uyeler: ["tourpigo", "oksijen", "hidrojen", "karbon"],
  uygulamalar: [
    { slug: "tourpigo", ad: "tourpigo.com", en: "Booking site", tr: "Satış sitesi" },
    { slug: "oksijen", ad: "Oksijen", en: "Agency panel", tr: "Acente paneli" },
    { slug: "hidrojen", ad: "Hidrojen", en: "CRM", tr: "CRM" },
    { slug: "karbon", ad: "Karbon", en: "ERP", tr: "ERP" },
  ],
  yigin: { en: "Next.js · TypeScript · Turborepo monorepo with 7 shared packages", tr: "Next.js · TypeScript · 7 ortak paketli Turborepo monorepo" },
  veritabani: {
    ad: "PostgreSQL · Supabase",
    en: ["Row-level security policies", "Ledger writes only through database functions", "Immutable double-entry journal"],
    tr: ["Satır düzeyi güvenlik kuralları", "Deftere yazma yalnız veritabanı fonksiyonlarıyla", "Değiştirilemez çift taraflı yevmiye"],
  },
  fonksiyonlar: {
    en: ["Payments", "Email queue", "FX rates", "AI assistant (Claude)", "Notifications", "Supplier sync"],
    tr: ["Ödeme", "E-posta kuyruğu", "Döviz kurları", "Yapay zekâ asistanı (Claude)", "Bildirim", "Tedarikçi senkronu"],
  },
};

export const DERIN = {
  karbon: {
    kararlar: {
      en: [
        ["Writes go through database functions", "Whatever client calls it, the database decides what a valid entry is; the UI cannot post an unbalanced journal.", "Business rules live in PL/pgSQL, which is slower to test and refactor than TypeScript."],
        ["The journal is never edited", "Every correction is a reversing entry, so the history of the books stays complete and auditable.", "A typo costs two extra lines instead of one quick edit."],
        ["One database for four apps", "A booking made on the site is in the ERP the same second; there is no sync job to fail.", "A schema change touches all four apps, and row-level security has to keep cost prices from agencies and customers."],
      ],
      tr: [
        ["Yazma veritabanı fonksiyonlarından geçer", "Hangi istemci çağırırsa çağırsın geçerli kaydı veritabanı belirler; arayüz denk olmayan bir fiş atamaz.", "İş kuralları PL/pgSQL'de durur; TypeScript'e göre test etmek ve değiştirmek daha yavaştır."],
        ["Yevmiye asla düzeltilmez", "Her düzeltme ters kayıtla yapılır; defterin geçmişi eksiksiz ve denetlenebilir kalır.", "Bir yazım hatası, tek düzeltme yerine iki satır daha demektir."],
        ["Dört uygulamaya tek veritabanı", "Sitede yapılan rezervasyon aynı saniye ERP'dedir; bozulacak bir eşitleme işi yoktur.", "Şema değişikliği dört uygulamayı birden etkiler; satır düzeyi güvenlik maliyet fiyatlarını acente ve müşteriden saklamak zorundadır."],
      ],
    },
    kod: {
      dosya: "supabase/migrations/20261103110000_muhasebe.sql",
      dil: "sql",
      en: "A deferred constraint trigger checks every journal entry when the transaction commits, and a second trigger refuses any update or delete — even from the service role.",
      tr: "Ertelenmiş kısıt tetikleyicisi her fişi işlem tamamlanırken denetler; ikinci tetikleyici, servis rolü dahil her güncellemeyi ve silmeyi reddeder.",
      metin: `-- Fiş dengesi: işlem sonunda her fişin borç toplamı = alacak toplamı.
create or replace function public.journal_check_balance()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  d numeric;
  c numeric;
  n int;
begin
  select coalesce(sum(debit), 0), coalesce(sum(credit), 0), count(*) into d, c, n
  from public.journal_lines where entry_id = new.entry_id;
  if n < 2 then
    raise exception 'Fiş en az iki satırdan oluşmalıdır.';
  end if;
  if d <> c then
    raise exception 'Fiş dengesiz: borç % ≠ alacak %', d, c;
  end if;
  return null;
end;
$$;

create constraint trigger journal_lines_balanced
  after insert on public.journal_lines
  deferrable initially deferred
  for each row execute function public.journal_check_balance();
…
create trigger journal_lines_immutable before update or delete on public.journal_lines
  for each row execute function public.journal_immutable();`,
    },
  },
  tourpigo: {
    kararlar: {
      en: [
        ["Four apps in one monorepo", "The site, agency panel, CRM and ERP share auth, database types, domain rules, translations and UI through seven packages.", "One release train: a change in a shared package has to pass in all four apps."],
        ["The AI assistant can always be switched off", "An admin setting, a per-app flag, the API key and a daily message cap must all allow it; otherwise every screen answers with its own rule-based logic.", "Two paths to maintain: the assistant and the plain fallback."],
        ["The assistant only reads, as the user", "Its tools search tours, availability and prices with the caller's own session, so row-level security still applies: a visitor never sees cost, an agency sees only its commissioned price.", "It cannot take actions such as booking; people still do that."],
      ],
      tr: [
        ["Dört uygulama tek monorepoda", "Site, acente paneli, CRM ve ERP kimlik doğrulamayı, veritabanı tiplerini, alan kurallarını, çevirileri ve arayüzü yedi ortak paketten alır.", "Tek yayın treni: ortak paketteki bir değişiklik dört uygulamada da geçmek zorundadır."],
        ["Yapay zekâ asistanı her an kapatılabilir", "Yönetici ayarı, uygulama bazında anahtar, API anahtarı ve günlük mesaj sınırı birlikte izin vermelidir; yoksa her ekran kendi kural tabanlı cevabını verir.", "Bakımı yapılacak iki yol vardır: asistan ve sade yedek."],
        ["Asistan yalnız okur, kullanıcının yetkisiyle", "Araçları turu, müsaitliği ve fiyatı çağıranın kendi oturumuyla arar; satır düzeyi güvenlik geçerli kalır: ziyaretçi maliyeti görmez, acente yalnız komisyonlu fiyatını görür.", "Rezervasyon gibi işlem yapamaz; onu yine insanlar yapar."],
      ],
    },
    kod: {
      dosya: "supabase/functions/yapay-zeka/index.ts",
      dil: "ts",
      en: "The edge function that runs the assistant: it answers \"off\" unless every switch allows it, and stops for the day at the message cap.",
      tr: "Asistanı çalıştıran edge function: her anahtar izin vermedikçe \"kapalı\" döner, günlük mesaj sınırında o gün için durur.",
      metin: `/**
 * Açma koşulu: app_settings.ai_enabled = true, ai_config.apps[app].enabled ve ANTHROPIC_API_KEY
 * secret'ı. Biri eksikse { mode: "kapali" } döner; ekranlar kendi kural tabanlı cevabını verir.
 *
 * Araçlar yalnızca OKUR (tur ara, tur detayı + müsaitlik, fiyat, CRM'de talep özeti) ve çağıranın
 * kendi oturumuyla çalışır: RLS ve rol kuralları aynen geçerlidir (web ziyaretçisi maliyet göremez,
 * acente yalnızca komisyonlu fiyatını görür). Her konuşma ve mesaj ai_conversations/ai_messages'a yazılır.
 */
…
  if (!enabled || !apiKey || !appCfg?.enabled) return json({ ok: true, mode: "kapali" });
…
  // Günlük toplam sınır (maliyet koruması).
…
  if ((today ?? 0) >= (config.daily_message_limit ?? 1000)) return json({ ok: true, mode: "kapali", neden: "gunluk_sinir" });`,
    },
  },
};

// local menu links for the case page (labels match the section labels in VakaDerin.jsx)
const ETIKET = { en: ["Decisions", "Architecture"], tr: ["Kararlar", "Mimari"] };
export const derinBaglar = (slug, d) => {
  const b = [];
  if (DERIN[slug]?.kararlar) b.push(["#decisions", ETIKET[d][0]]);
  if (MIMARI.uyeler.includes(slug)) b.push(["#architecture", ETIKET[d][1]]);
  return b;
};
