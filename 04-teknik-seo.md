# 04 · Teknik SEO

Bu bölüm, bir sitenin arama motorlarına ve yapay zekâ asistanlarına doğru, hızlı ve çelişkisiz görünmesi için kod tarafında yapılan her işi anlatır. Her başlık aynı düzende ilerler:

- **Neden:** hangi sorun görülür, hangi belirtiyle.
- **Nasıl:** kural ve uygulama.
- **Nerede:** önerilen dosya yolu ve `sablonlar/` altındaki karşılığı.
- **Doğrulama:** işin gerçekten olduğunu nasıl görürsünüz (komut, araç, beklenen sonuç).

**Örnek mimari:** Next.js 16 App Router, React 19, birden fazla dil (örneklerde `tr` varsayılan, `en` ve `de`; sağdan sola yazılan dillerin özel durumları için `ar`), Cloudflare arkasında Docker'da `output: "standalone"`. Blog içerikleri ayrı bir içerik servisinden (headless CMS ya da kendi blog servisiniz) SDK veya REST API ile gelir. Başka bir çatı (Nuxt, Astro, WordPress) kullanıyorsanız kurallar aynı kalır, yalnız dosya yolları değişir.

**Örnek site:** Adres ve slug örneklerinde uydurma bir ön muhasebe ve fatura SaaS'ı kullanılır (`/cozumler/e-fatura`, `/cozumler/stok-takibi`, `/sektorler/restoran`, `/araclar/ornek-hesaplayici`). Kendi sayfalarınızla değiştirin. Rakam verilen yerlerde rakam açıkça "örnek" diye işaretlidir; kendi sitenizde ölçmeden hedef ya da sonuç olarak kullanmayın.

### Yer tutucular

| Yer tutucu | Anlamı | Örnek |
|---|---|---|
| `<ALAN_ADI>` | Sitenin çıplak alan adı | `example.com` |
| `<MARKA>` | Marka adı (başlık ekinde ve şemada geçer) | `Örnek Marka` |
| `<VARSAYILAN_DIL>` | URL öneki almayan dil | `tr` |
| `<CMS>` | Blog içerik servisi | Headless CMS ya da kendi blog servisiniz (SDK veya REST) |
| `<URUN_API>` | Fiyat paketlerinin okunduğu ürün API'si | Ürün API'sinin herkese açık paket ucu, ör. `GET /api/public/packages` |
| `<PANEL_ALAN_ADI>` | Giriş gerektiren uygulama/panel alan adı | `app.example.com` |
| `<PREPROD_ALAN_ADI>` | Canlıya almadan önceki test ortamı | `staging.example.com` |

Komutlardaki ve kod parçalarındaki `<…>` yer tutucularını kendi değerinizle değiştirmeden çalıştırmayın.

### Şablon dosyaları

`sablonlar/` altındaki dosyalar bu bölümdeki kuralların kopyalanabilir hâlidir; içlerinde marka, müşteri ya da gerçek veri yoktur. TypeScript dosyaları Next.js 16 tipleri ve `strict` mod gözetilerek yazıldı; kendi projenizde `tsc --noEmit` ile denetleyin. Dosya adındaki `.ornek` ekini kaldırıp aşağıdaki yere koyun.

| Şablon | Konacağı yer | Bu bölümdeki başlık |
|---|---|---|
| `site.ts.ornek` | `lib/site.ts` | 1 |
| `page-metadata.ts.ornek` | `lib/i18n.ts` | 2, 3 |
| `robots.ts.ornek` | `app/robots.txt/route.ts` | 4 |
| `sitemap.ts.ornek` | `app/sitemap.ts` | 5 |
| `json-ld.tsx.ornek` | `components/seo/json-ld.tsx` | 6 |
| `llms.txt.ornek` | `public/llms.txt` ya da `app/llms.txt/route.ts` | 7 |
| `indexnow-instrumentation.ts.ornek` | `instrumentation.ts` | 9 |
| `blog-redirects.json.ornek` | `lib/content/blog-redirects.json` | 10 |
| `blog-link-rules.json.ornek` | `lib/content/blog-link-rules.json` | 12 |
| `blog-hubs.ts.ornek` | `lib/content/blog-hubs.ts` | 12 |

Şablonlar birbirine `@/lib/site` ve `@/lib/i18n` yollarıyla bağlıdır; `tsconfig.json` içinde `"paths": { "@/*": ["./*"] }` ve `"resolveJsonModule": true` olmalıdır (Next.js varsayılanı).

---

## 0. Mimari: bir istek nereden geçer

```
Ziyaretçi / arama botu / yapay zekâ botu
   │
   ▼
Cloudflare  ── DNS, TLS, www → çıplak alan adı 301, HSTS, bot koruması
   │           HTML'i önbelleğe almaz (cf-cache-status: DYNAMIC); statik dosyaları ve
   │           s-maxage veren yanıtları önbelleğe alır
   ▼
Next.js 16 (Docker, standalone)
   ├─ next.config.mjs     güvenlik başlıkları + kalıcı yönlendirmeler (sayfalardan ÖNCE çalışır)
   ├─ proxy.ts            görünen adres → app/[locale]/… (rewrite) ya da 308
   ├─ app/[locale]/…      sayfalar: statik ya da ISR (revalidate 300)
   ├─ app/sitemap.ts, app/robots.txt, app/llms.txt, app/feed.xml   (revalidate 3600)
   ├─ app/og              başlıktan paylaşım görseli
   └─ instrumentation.ts  canlı açılışta IndexNow gönderimi
        │
        ├─ <CMS>          blog yazıları (SDK, 4 sn zaman aşımı, Next veri önbelleği atlanır)
        └─ Redis          fiyat paketlerinin kopyası  ◄── /api/pricing/refresh ◄── <URUN_API> kancası
```

| Kavram | Önerilen dosya |
|---|---|
| Şirket bilgisi | `lib/site.ts` |
| Dil, URL, metadata | `lib/i18n.ts` (`localesFor`, `localizePath`, `alternatesFor`, `pageMetadata`) |
| Adres yeniden yazma | `proxy.ts` (Next 15 ve öncesinde `middleware.ts`) |
| Kök metadata | `app/[locale]/layout.tsx` |
| Paylaşım görseli | `lib/og-url.ts`, `app/og/route.tsx`, `app/opengraph-image.tsx` |
| Şema | `components/seo/json-ld.tsx`, `components/seo/site-json-ld.tsx`, `components/home/json-ld.tsx` |
| Tarama dosyaları | `app/robots.txt/route.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/feed.xml/route.ts` |
| IndexNow | `instrumentation.ts`, `lib/indexnow.ts`, `public/<anahtar>.txt` |
| Yönlendirmeler | `next.config.mjs`, `lib/content/blog-redirects.json` |
| Blog başlığı | `lib/blog-title.ts` |
| Blog bağlantıları | `lib/blog-links.mjs`, `lib/content/blog-link-rules.json`, `lib/content/blog-hubs.ts`, `scripts/blog-link-audit.mjs` |
| Blog iddia düzeltici | `lib/blog-claims.ts` |
| Sayfa güncelleme tarihleri | `lib/content/updated.ts` |
| Fiyatlar | `lib/live-pricing.ts`, `app/api/pricing/refresh/route.ts`, `lib/redis.ts` |
| Karşılaştırmalar | `lib/content/comparisons.ts`, `app/[locale]/karsilastirma/` |
| Araçlar | `lib/content/tools/`, `app/[locale]/araclar/` |
| HTML hafifletme | `app/compact.css`, `app/compact-home.css`, `app/compact-shared.css`, `scripts/icon-sprite.mjs`, `lib/glyphs.ts`, `components/site-chrome.tsx` |

Bu tablodaki dosyaların bir kısmının şablonu `sablonlar/` altındadır (yukarıdaki tablo); diğerleri için ilgili başlıkta kod parçası ve kurallar verilir.

---

## 1. Merkezi site bilgisi (`lib/site.ts`)

### Neden

- Şirket bilgisi birden fazla yerde ayrı ayrı yazılınca (JSON-LD, llms.txt, altbilgi, Hakkımızda) zamanla birbirini tutmayan bilgiler oluşur: müşteri sayısı bir sayfada başka, öbüründe başka; adres ya da telefon bir yerde eski. Yapay zekâ asistanları çelişen kaynaklardan birini rastgele seçer.
- Şemada yalnız geniş (yazılı) logo varsa arama sonuçları ve yapay zekâ cevapları kare logo bulamaz; aynı adı taşıyan başka bir şirketin görselini gösterebilir.
- Marka adı başka ülkelerdeki benzer adlı ürünlerle karışabilir. Ayırt edici bir cümle ve alan adı her yerde aynı biçimde geçmelidir.

### Nasıl

Bir dosya, bir nesne. Şemayı, llms.txt'yi ve altbilgiyi üreten kod buradan okur; hiçbir bileşen telefon, adres ya da unvanı kendi içine yazmaz.

| Alan | İçerik | Kim kullanır |
|---|---|---|
| `name`, `url`, `legalName` | Marka, kök adres, yasal unvan | Organization, llms.txt, altbilgi |
| `parentName`, `parent` | Varsa üst şirket ve LinkedIn sayfası | `parentOrganization` |
| `logo`, `logoSquare` | Geniş logo ve kare logo (genişlik/yükseklik ile) | `logo`, `image` |
| `alternateNames` | Bitişik yazım, alan adı gibi diğer biçimler | `alternateName` |
| `disambiguation` (dil başına) | "Şu şehirde, şu şirketin, şu alan adındaki ürünü; şunlarla ilgisi yok" | `disambiguatingDescription`, llms.txt "Ad" satırı |
| `description` (dil başına) | 1-2 cümlelik tanım | Organization, ürün düğümü, llms.txt özeti |
| `address`, kayıt no (Türkiye için MERSİS) | Yasal adres ve sicil | `PostalAddress`, `identifier` |
| `email`, `phone` | Görünen ve E.164 biçimi | `contactPoint`, iletişim sayfası |
| `team` | /about'taki yönetim ekibi, varsa LinkedIn | `Person` düğümleri, blog yazarı eşleşmesi |
| `social` | LinkedIn, Instagram, YouTube | `sameAs`, altbilgi |
| `HOME_OPEN_GRAPH` | Ana sayfanın dil başına başlık ve açıklaması | Kök layout, paylaşım kartı |
| `DIRECTORY_PROFILES` | G2, Capterra, Crunchbase, Trustpilot, Wikidata… (`onAbout` ile /about'ta da listelenenler) | `sameAs`, /about |

Kurallar:

1. **Onaylanmamış alan boş kalır.** KEP adresi, vergi dairesi, vergi numarası ve kuruluş yılı gibi bilgiler şirket onaylayana kadar eklenmez. Sitede hiç geçmeyen bir bilgi şemaya da sorulmadan eklenmez.
2. **Dizin profili yalnız tarayıcıda doğrulanınca eklenir.** Girişsiz ziyaretçiyi giriş sayfasına yönlendiren bir dizin profili `sameAs`'e konmaz. Dizinler profil adresini sonradan değiştirebilir; eski adres 404 olursa yenisiyle değiştirin. Bot korumalı siteler otomatik araçlara 403 verir; bir araç ya da araştırma ajanı "profil yok" dese bile gerçek tarayıcıda bakın. `onAbout` yalnız tarayıcıda açılıp görülen profillere verilir.
3. **"Doğrulanmış satıcı" rozetini takip edilebilir bağlantıya bağlayan dizinlerde** /about bağlantısına `rel="nofollow"` eklenmez.
4. **Ekip listesi /about ile birebir aynı tutulur.** Unvan değişince iki yer birden değişir.
5. **Yasal metinler kendi kopyasını taşır.** Gizlilik ve şartlar metinleri hukukun onayladığı hâliyle kalır; adres orada da geçer ama oradan okunmaz.
6. **Dış profillerde de aynı ad ve alan adı.** Marka adı karışıyorsa LinkedIn, dizinler ve Wikidata'da ad alan adıyla birlikte yazılır. Dış profillerdeki eski bilgiler (yanlış özellik listesi, eski tanım) ayrıca düzeltilir; bu kod dışı bir iştir.

### Nerede

- Önerilen konum: `lib/site.ts`. Okuyanlar: `components/seo/json-ld.tsx` (`siteGraph`), `app/llms.txt/route.ts`, `components/footer.tsx`, `app/[locale]/iletisim/page.tsx`, `app/[locale]/about/`.
- Şablon: `sablonlar/site.ts.ornek`.

### Doğrulama

```bash
# Telefon ya da adres site.ts dışında elle yazılmış mı? (yasal metinler hariç)
git grep -n "<TELEFONUN_BİR_PARÇASI>" -- ':!lib/site.ts' ':!*privacy*' ':!*terms*'

# Organization düğümü ana sayfada tam, iç sayfada kısa mı?
curl -s "https://<ALAN_ADI>/" | grep -o '"legalName":"[^"]*"'          # 1 satır
curl -s "https://<ALAN_ADI>/fiyatlandirma" | grep -c '"legalName"'     # 0
```

- Google Rich Results Test ve validator.schema.org'da ana sayfanın Organization düğümü hatasız.
- `SAME_AS` listesindeki her adresi oturum açmadan tarayıcıda açın; hepsi markanın kendi profili olmalı.
- llms.txt'nin "İletişim" bölümü `lib/site.ts` ile aynı.

---

## 2. Sayfa metadata üreticisi (`pageMetadata`)

### Neden

Metadata elle ve sayfa sayfa yazıldığında sık görülenler:

- Bazı sayfalarda `og:url` yoktur; paylaşımda ana sayfanın başlığı görünür.
- Kök layout'a canonical yazmak alt sayfalara miras kalır ve hepsini ana sayfaya bağlar. Bu tuzağı kod yorumuna yazarak önleyin.
- Sayfa düzeyinde verilen `openGraph`, layout'taki `openGraph`'ın tamamını ezer (Next metadata birleştirmesi sığdır); `siteName` ve `locale` kaybolur.
- Başlıklar tek kelimedir ("Ürün", "Çözümler"); aranan terim yoktur.
- Bir dilde metni olmayan sayfa varsayılan dile düşerse, o dilin sayfalarında başlık yanlış dilde çıkar (ör. Arapça adreste Türkçe başlık).
- Paylaşım görseli her sayfada aynıdır.

### Nasıl

Her sayfa `generateMetadata` içinde tek satır yazar: `return pageMetadata("/fiyatlandirma", COPY, locale)`. Fonksiyon şunları üretir:

| Çıktı | Kural |
|---|---|
| `<title>` | `metaTitle` varsa o, yoksa `title`. Layout şablonu `"%s \| <MARKA>"` marka ekini koyar; sayfa başlığında marka yazılmaz. |
| Başlık uzunluğu | Ek dahil **en fazla 65 karakter** (Semrush 70'i uyarır, Google sonucu yaklaşık 60'ta keser). Pratik kural: `metaTitle` yaklaşık 45-50 karakter + marka eki ≈ 60. Şablon geliştirme modunda aşan başlığı konsola yazar. |
| Meta açıklama | En fazla 155-160 karakter; aranan terim ilk cümlede; sayfada yayında olan iddialar. Blogda CMS açıklaması 155 karakterde kelime sınırından kesilir. |
| Canonical | Sayfanın kendi dilindeki adresi (`/en/pricing`). |
| hreflang | Yalnız sayfanın var olduğu diller + `x-default` (varsayılan dil). Bölüm 3. |
| `og:url`, `og:locale`, `og:site_name` | Her sayfada ayrı; site geneli alanlar sayfa düzeyinde tekrar yazılır. |
| `og:image` | Başlıktan çizilen imzalı `/og?t=…&l=…&s=…` görseli, 1200x630. Arapça başlıkta site görseli (aşağıda). |
| Twitter kartı | Kök layout'ta yalnız `card: summary_large_image`. Sayfa görseli düz adres olarak verilir; nesne verilince Next `twitter:image:alt/width/height` etiketlerini de yazar. |
| RSS | `alternates.types` ile her sayfanın `<head>`'inde `/feed.xml`. |
| Eksik çeviri | Metin o dilde yoksa İngilizce, o da yoksa varsayılan dil. Bir dilde metni olmayan sayfa İngilizce içerik gösteriyorsa başlığı da İngilizce olur. |

Başlık yazım kuralları (içerik ekibi için):

- Her başlıkta aranan terim olur; tek kelimelik başlık kullanılmaz.
- İki sayfa aynı sorguyu hedeflemez. Örnek: fiyat sayfası "Fiyatlar: Paketler ve 14 Gün Ücretsiz Deneme" (marka + fiyat niyeti), "<ürün kategorisi> fiyatları" sorgusu ise fiyat rehberinin. Blog listesinin başlığı da pillar sayfanın terimini almaz.
- `title` (kısa ad) breadcrumb ve sayfa içi başlıklarda kullanılır; `metaTitle` arama sonucu içindir.
- Yıl yazan başlıklar yıl dönümünde içerikle birlikte güncellenir; yalnız başlıktaki yılı değiştirmek dürüst değildir.

Kök layout (`app/[locale]/layout.tsx`) dil başına bir `Metadata` nesnesi döndürür:

```ts
const metadataTr: Metadata = {
  metadataBase: new URL("https://<ALAN_ADI>"),
  title: { default: HOME_OPEN_GRAPH.tr.title, template: "%s | <MARKA>" },
  description: HOME_OPEN_GRAPH.tr.description,
  // Önizleme sınırları her tarayıcı için geçerli: robots + googlebot yerine tek etiket.
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  openGraph: { type: "website", locale: "tr_TR", siteName: "<MARKA>", ...HOME_OPEN_GRAPH.tr },
  twitter: { card: "summary_large_image" },
  // Kökte canonical ve og:url YOK: her sayfa kendi alternates bloğunu pageMetadata ile verir.
  icons: { icon: [{ url: "/logo/favicon-192.png", type: "image/png" }], apple: "/logo/favicon-192.png" },
}
```

- `keywords`, `generator`, `author`, `creator`, `publisher` meta etiketleri **yazılmaz**: arama motorları okumaz; layout'a yazılınca her sayfa ana sayfanın anahtar kelimelerini taşır ve her etiket iki kez iner (HTML + sayfa verisi).
- `og:locale:alternate` yazılmaz; hreflang dilleri zaten listeliyor.
- Favicon için büyük (ör. 600 px üstü) dosyalar yerine 192 px kopyalar kullanın; tarayıcı favicon'u sayfa yüklenirken yüksek öncelikle indirir.

**Paylaşım görseli (`/og`):** `app/og/route.tsx` başlığı `next/og` (`ImageResponse`) ile çizer. Adres `lib/og-url.ts` ile imzalanır: `s = fnv1a(tuz|dil|başlık)`. İmzasız ya da yanlış imzalı istek 404 alır; böylece rota logonuzun altına keyfi metin çizmez. İmza gizli anahtar değildir, istemci paketlerinde de çalışan basit bir özettir. `next/og`'nin kullandığı Satori Arapça harf bağlarını çizemez ve rota hata verir (502); Arapça başlıklarda site görseline (`/opengraph-image`) düşülür. Proxy matcher'ı `/og`'yi sayfa saymaz.

### Nerede

- Önerilen dosyalar: `lib/i18n.ts` (`pageMetadata`, `alternatesFor`, `OG_LOCALE`), `lib/og-url.ts`, `app/og/route.tsx`, `app/opengraph-image.tsx`, `app/twitter-image.tsx`, `app/[locale]/layout.tsx`, ana sayfa metinleri `lib/site.ts` `HOME_OPEN_GRAPH`.
- Şablon: `sablonlar/page-metadata.ts.ornek` (`pageMetadata`, `alternatesFor`, `ogImagePath`, uzunluk uyarısı).

### Doğrulama

```bash
# Bir sayfanın başlık, canonical, og:url ve hreflang satırları
curl -s "https://<ALAN_ADI>/fiyatlandirma" | grep -oE '<title>[^<]*|rel="canonical" href="[^"]*"|property="og:url" content="[^"]*"|hreflang="[^"]*"'

# Site haritasındaki her adreste başlık uzunluğu (65'i aşanları yazar)
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//' | while read -r u; do
  t=$(curl -s -A "Mozilla/5.0" "$u" | grep -o '<title>[^<]*' | head -1 | sed 's/<title>//')
  n=$(printf '%s' "$t" | wc -m | tr -d ' ')
  [ "$n" -gt 65 ] && echo "$n  $u  $t"
done
```

- Paylaşım önizlemesi: bir sayfanın adresini LinkedIn Post Inspector ya da benzeri bir önizleme aracına verin; başlık sayfanın kendi başlığı, görsel başlıktan çizilmiş olmalı.
- `/og?t=deneme&l=tr&s=yanlis` → 404.

---

## 3. Dil stratejisi ve hreflang

### 3.1 URL düzeni

| Dil | Adres biçimi | Örnek |
|---|---|---|
| `<VARSAYILAN_DIL>` (tr) | Öneksiz | `/sektorler`, `/cozumler/e-fatura` |
| `en` | `/en` + çevrilmiş slug | `/en/sectors`, `/en/solutions/e-invoicing` |
| Diğer diller (`de`, `ar` …) | Önek + varsayılan dilin slug'ı | `/de/sektorler` |

- Sayfa klasörleri `app/[locale]/<varsayılan dil slug'ı>/page.tsx` olarak durur. `proxy.ts` görünen adresi bu klasörlere yeniden yazar (rewrite); kullanıcı ve arama motoru hiçbir zaman `/tr/…` görmez.
- Slug çevirileri tek yerde: `lib/i18n.ts` içindeki ilk parça tablosu (`SEGMENTS_EN`) ve ikinci parça tabloları (şablonda `SECOND_SEGMENTS_EN`; büyük sitelerde bölüm başına ayrı tablolar, ör. `SOLUTION_SLUGS`, `SECTOR_SLUGS`, `GUIDE_SLUGS`, `TOOL_SLUGS`). Yeni üst düzey yol açılınca İngilizce karşılığı buraya eklenir ve `next.config.mjs`'te o yola giden eski yönlendirme varsa silinir.
- İçerik ve bileşenlerde bağlantılar **her zaman varsayılan dilin iç yolu** olarak yazılır (`"/sektorler#x"`). Çizerken `localizeHref` / `localizePath` ziyaretçinin diline çevirir. Böylece bir bağlantı hiçbir zaman 308'e gitmez.
- `<html lang>` ve `dir` URL'deki dilden gelir (`ar` için `rtl`). Dil tarayıcıda saklanmaz; dil seçici aynı sayfanın diğer dildeki adresine gider.

Proxy kuralları:

| İstek | Sonuç |
|---|---|
| `/sektorler` | rewrite → `/tr/sektorler` |
| `/en/sectors` | rewrite → `/en/sektorler` |
| `/en/sektorler` (yanlış slug) | 308 → `/en/sectors` (sayfa ve dil başına tek adres) |
| `/tr/…` | 308 → `/…` |
| `/de/<yalnız varsayılan dilde olan sayfa>` | 308 → `/<sayfa>` |
| `/ar/<Arapçası olmayan sayfa>` | 308 → İngilizce sürüm (çeviri sürerken kullanılan geçiş listesi; çeviri bitince boş) |
| `/api/`, `/_next/`, `robots.txt`, `sitemap.xml`, `/og`, statik uzantılar (`.txt .xml .json .png .svg .mp4 …`) | proxy'ye girmez (matcher) |

Sadeleştirilmiş proxy (şablondaki `lib/i18n.ts` ile çalışır):

```ts
// proxy.ts  (Next 15 ve öncesinde middleware.ts, fonksiyon adı middleware)
import { type NextRequest, NextResponse } from "next/server"
import { DEFAULT_LOCALE, LOCALES, localesFor, localizePath, segmentsToDefault } from "@/lib/i18n"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const parts = pathname.split("/").filter(Boolean)
  const url = request.nextUrl.clone()
  const first = parts[0]

  // Varsayılan dilin öneki hiç görünmez.
  if (first === DEFAULT_LOCALE) {
    url.pathname = `/${parts.slice(1).join("/")}`
    return NextResponse.redirect(url, 308)
  }
  if (first === "en") {
    const internal = `/${segmentsToDefault(parts.slice(1)).join("/")}`
    const canonical = localizePath(internal, "en")
    // Yanlış slug ya da İngilizcesi olmayan sayfa: tek doğru adrese 308.
    if (canonical !== (pathname.replace(/\/$/, "") || "/")) {
      url.pathname = canonical
      return NextResponse.redirect(url, 308)
    }
    url.pathname = `/en${internal === "/" ? "" : internal}`
    return NextResponse.rewrite(url)
  }
  if ((LOCALES as readonly string[]).includes(first ?? "")) {
    const internal = `/${parts.slice(1).join("/")}`
    if (!localesFor(internal).includes(first as (typeof LOCALES)[number])) {
      url.pathname = internal // bu dilde yok: varsayılan dildeki sayfaya
      return NextResponse.redirect(url, 308)
    }
    url.pathname = `/${first}${internal === "/" ? "" : internal}`
    return NextResponse.rewrite(url)
  }
  url.pathname = `/${DEFAULT_LOCALE}${pathname === "/" ? "" : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: [
    "/((?!api/|_next/|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|opengraph-image|og(?:/|$)|twitter-image|icon\\.png|.*\\.(?:avif|jpe?g|png|gif|webp|svg|ico|mp3|m4a|wav|vtt|mp4|webm|pdf|xlsx|txt|xml|json|js|css|woff2?|map)).*)",
  ],
}
```

Eşleşmeyen yollar `app/[locale]/[...rest]/page.tsx` ile o dilin 404 sayfasına düşer. Hiçbir dile ulaşmayan adresler (`/api/<bilinmeyen>`) için kökte küçük bir `app/not-found.tsx` olur (bölüm 14).

### 3.2 Hangi sayfa hangi dilde: `localesFor`

Her sayfanın hangi dillerde var olduğu **tek fonksiyonun** cevabıdır. Listeler:

| Liste | Anlamı | Örnek | `localesFor` sonucu |
|---|---|---|---|
| `LOCAL_MARKET_PATHS` | Ülkeye ya da ana dile özgü sayfalar | Yerel mevzuat rehberi, ana dile özgü örnekler, yerel yasal onay metni | `tr` + `en` |
| `UNTRANSLATED_PATHS` | Talep ölçülmeden çevrilmeyen sayfa ve bölümler (alt sayfaları dahil) | `/araclar`, yalnız yerel pazara yazılmış sektör sayfaları, yerel sorgulara yazılan rehberler, `/karsilastirma` | `tr` |
| `PARTLY_TRANSLATED` | Yukarıdakilerden bir dilin talebiyle açılanlar (birebir adres) | Talebi ölçülen bir araç `tr+en`, başka bir araç `tr+ar`, karşılaştırmalar `tr+en` | listedeki diller |
| `ENGLISH_FOR_ARABIC_PATHS` | Bir dilde (örnekte Arapça) henüz olmayan sayfalar: o dildeki bağlantı İngilizceye gider | Çeviri sürerken dolu, bitince boş | `ar` hariç hepsi |
| `APP_PAGE_LOCALES` | Mobil uygulamanın yasal sayfaları: İngilizce öneksiz adreste (mağaza bağlantıları öyle), Türkçe `/tr/app/…` | `/app/privacy`, `/app/terms`, `/app/delete-account` | `tr` + `en` |
| (hiçbiri) | Normal sayfa | | bütün diller |

Şablonda ilk üç liste vardır; son ikisi gerektiğinde aynı kalıpla eklenir.

`localesFor`'un cevabını kullanan her şey:

| Yer | Ne yapar |
|---|---|
| `alternatesFor` (hreflang) | Yalnız var olan diller + `x-default` |
| `app/sitemap.ts` | Sayfayı yalnız bu dillerde listeler |
| `proxy.ts` | Olmayan dilin adresini varsayılan dile (ya da İngilizceye) 308 ile gönderir |
| `localizePath` | Olmayan dile bağlantı yerine varsayılan dildeki adresi üretir |
| Dil menüsü (`switchLocaleHref`) | Sayfa o dilde yoksa aynı sayfayı yeniden yüklemez, o dildeki en yakın sayfaya gider (aksi hâlde kullanıcı "menü seçimimi yok sayıyor" izlenimi edinir) |
| Altbilgi | Ziyaretçinin dilinde olmayan sayfaya bağlantı göstermez |
| Blog konu kutusu (`blog-hubs.ts` `locales`) | Başka dildeki yazı, o dilde olmayan sayfaya bağlanmaz |
| `generateStaticParams` | Karşılaştırma ve iki dilli sayfalar yalnız açık oldukları diller için üretilir |

### 3.3 Çeviri kararı: önce aç, talebi ölç, sonra çevir

- Yeni araç, şablon ve ülkeye özgü sayfalar önce yalnız varsayılan dilde açılır.
- Bir dilde açmak için talep kanıtı aranır: Google otomatik tamamlama önerileri (örnek: o dilde aracın adını yazınca gelen önerilerin çoğu araç arıyorsa talep vardır), Semrush hacmi ve zorluğu (düşük zorluklu, hacmi olan sorgu iyi adaydır), Search Console'da o dilden gelen gösterim.
- Açılış kanıt defterine hipotez, başarı ölçütü ve okuma tarihiyle yazılır ([09](09-kanit-defteri-ve-raporlama.md)).
- Ana pazara özgü bir sayfanın diğer dillerde kopyası açılmaz; o dillerde bağlantılar varsayılan dildeki sayfaya gider.

### 3.4 Eksik çevirinin bedeli (sağdan sola yazılan dil örneği)

Bir dili kısmen çevrilmiş hâlde açmak birçok sessiz hata üretir. Arapça gibi sağdan sola yazılan bir dilde tipik olanlar:

- `raw in COPY ? raw : "tr"` kalıbı, metni olmayan sayfayı tamamen varsayılan dilde gösterir; çözüm `localeCopy` ile İngilizceye düşmektir.
- `pageMetadata` eksik dilde varsayılan dile düşerse başlık yanlış dilde çıkar. İngilizceye düşürün.
- `/og` Arapça başlıkta 502 verir (Satori). Arapça başlıklar site görselini alır.
- Arapça font yüklenmezse metin bozuk görünür; harf aralığı (`tracking-*`) ve büyük harf (`uppercase`) sınıfları Arapça harf bağlarını koparır. Fiziksel yön sınıflarını (`left`, `pl-*`) mantıksal sınıflara (`start`, `ps-*`) çevirin.
- Arapça sayılarda `en-US`, tarihlerde Miladi takvim (`ar-u-ca-gregory-nu-latn`) kullanın; `ar-SA` Hicri tarih ve Doğu Arap rakamı verir.

Kural: hreflang ile bir dil bildirilen sayfa o dilde gerçek içerik taşımalı. Taşımıyorsa ya çevrilir ya hreflang'den ve site haritasından çıkarılır.

### 3.5 hreflang üretimi

- `alternatesFor(internalPath, locale)`: `canonical` sayfanın kendi dilinde, `languages` yalnız `localesFor` dilleri, `x-default` varsayılan dil.
- Site haritası aynı alternatifleri `alternates.languages` ile yazar; ikisi aynı fonksiyondan beslendiği için çelişmez.
- **Altbilgide düz `<a hreflang>` bağlantıları:** dil menüsü yalnız açılınca çizilen düğmelerden oluşuyorsa sayfa HTML'inde dil sürümleri arasında hiç bağlantı olmaz. Her sayfanın altbilgisine `Türkçe · English · Deutsch` gibi bağlantıları `hrefLang` ve `lang` öznitelikleriyle koyun; yeni diller daha hızlı taranır.
- **Blog yazıları arasında hreflang yok.** Her dilin yazısı ayrı slug'la ayrı yazıysa ve birbirinin çevirisi değilse yazılar yalnız kendi canonical'ını taşır. Dil menüsü bir yazıdan diğer dilin blog listesine gider.
- **noindex sayfaya hreflang verilmez.** Örnek: bir dilde henüz yazı yoksa o dilin blog listesi `noindex` olur ve diğer dillerin listesi ona hreflang vermez (hreflang noindex sayfaya giderse yok sayılır ya da hata sayılır).

### 3.6 Çakışmalar ve yanlış alarmlar

| Tipik bulgu (site denetim aracı) | Gerçek mi | Ne yapılır |
|---|---|---|
| Birbirine yakın bir dilde (ör. Azerice, Türkçeye yakın) yazılmış sayfalarda "dil uyuşmazlığı" | **Çoğu zaman yanlış alarm.** `<html lang>`, hreflang ve içerik doğruysa aracın dil algılayıcısı yakın dilleri karıştırıyor olabilir; araçlar nedeni genelde açıklamaz. Search Console'da bu sayfaların dizin durumuna bakın. | Sayfaları doğruladıktan sonra araçta gizleyin (geri alınabilir). |
| İngilizce adreste yerel dilde metin algılanıyor (ör. yerel yasal onay metni) | İngilizce adreste gerçekten yerel dilde metin duruyorsa uyarı **gerçektir**. | Ya çevirin ya da o dili hreflang ve site haritasından çıkarın. |
| "hreflang çakışması" | **Gerçek** olabilir. Tipik neden: iç bağlantılar `/satis?segment=kurumsal` gibi parametreli adrese gider; parametreli adres ayrı sayfa sayılır, hreflang'i parametresiz adresi gösterdiği için çakışır. | Parametre yerine çapa: `/satis#kurumsal`. |
| Bir dilin sayfalarında hreflang o dil ama içerik İngilizce | Gerçek | Çeviriyi tamamlayın; geçiş süresince `ENGLISH_FOR_ARABIC_PATHS` gibi bir listeyle o dilin bağlantılarını İngilizce sürüme gönderin, çeviri bitince listeyi boşaltın. |

Ders: hreflang uyarısında önce sayfayı açıp `lang` özniteliğine ve içeriğe bakın; sonra Search Console'un dizin durumuna. Aracın dil algısı tek başına kanıt değildir.

### Nerede

- Önerilen dosyalar: `lib/i18n.ts`, `proxy.ts`, `components/footer.tsx` (dil bağlantıları ve süzgeç), `components/language-provider.tsx`, `lib/content/sector-slugs.ts`.
- Şablon: `sablonlar/page-metadata.ts.ornek` (`LOCALES`, `LOCAL_MARKET_PATHS`, `UNTRANSLATED_PATHS`, `PARTLY_TRANSLATED`, `localesFor`, `localizePath`, `switchLocaleHref`, `alternatesFor`). Proxy yukarıda.

### Doğrulama

```bash
# hreflang satırları ve her birinin 200 dönmesi
for u in $(curl -s "https://<ALAN_ADI>/fiyatlandirma" | grep -oE 'hreflang="[^"]+" href="[^"]+"' | sed -E 's/.*href="([^"]+)"/\1/'); do
  case "$u" in http*) full="$u";; *) full="https://<ALAN_ADI>$u";; esac
  echo "$(curl -s -o /dev/null -w '%{http_code}' "$full")  $full"
done

# Olmayan dil sürümü 308 ile varsayılan dile gidiyor mu
curl -sI "https://<ALAN_ADI>/de/araclar" | grep -iE '^HTTP|^location'     # 308, location: /araclar

# Yanlış İngilizce slug tek adrese gidiyor mu
curl -sI "https://<ALAN_ADI>/en/sektorler" | grep -iE '^HTTP|^location'   # 308, location: /en/sectors
```

- Karşılıklılık: A sayfası B'yi gösteriyorsa B de A'yı göstermeli (yukarıdaki döngüyü B için de çalıştırın).
- Search Console > Sayfalar raporunda "Alternatif sayfa (uygun standart etiketle)" dışında hreflang kaynaklı hata olmamalı.

---

## 4. robots.txt ve Cloudflare bot ayarları

### Neden

- **Cloudflare'in yönetilen robots.txt'si:** sitenin kendi robots.txt'si yapay zekâ botlarına izin verse bile Cloudflare'in "managed robots.txt" özelliği açıksa dosyanın başına kendi bloğunu ekler: GPTBot, ClaudeBot, Google-Extended, Applebot-Extended ve başka botlara `Disallow: /`, üstüne `Content-Signal: ai-train=no`. Ayrıca Cloudflare'in "AI botlarını engelle" kuralı açıksa GPTBot ve ClaudeBot doğrudan 403 alır. İki kaynak birbirini tutmaz; botlar katı olanı uygular.
- **`force-static` rota:** Next.js tamamen statik bir rotayı `s-maxage=31536000` ile gönderebilir; Cloudflare dosyanın eski hâlini kenar sunucularda bir yıl tutar. Deploy sonrası robots.txt değişikliği görünmez.
- **`Content-Signal` satırları** robots.txt standardının (RFC 9309) parçası değildir; Semrush gibi denetim araçları bu satırları biçim hatası sayabilir.

### Nasıl

**Önce karar verin: eğitim botlarına izin verilecek mi?** Bu bölümdeki örnek, eğitim botları dahil bütün yapay zekâ botlarına izin verir. Gerekçe: siteyi eğitim verisinde görmüş bir model, arama yapmadan da markayı adıyla anabilir. İçeriğini model eğitiminden korumak isteyen ekipler bu kararı kendileri vermelidir; aşağıdaki tablo hangi botun ne işe yaradığını ayırır.

| Bot (User-Agent) | Ne yapar | Engellerseniz |
|---|---|---|
| `GPTBot` | OpenAI model eğitimi | Gelecekteki modeller sitenizi öğrenmez |
| `OAI-SearchBot` | ChatGPT arama dizini | ChatGPT aramasında kaynak olarak çıkmazsınız |
| `ChatGPT-User` | Kullanıcı bir adresi ChatGPT'ye verince sayfayı getirir | Kullanıcının verdiği bağlantı okunamaz |
| `PerplexityBot`, `Perplexity-User` | Perplexity dizini ve kullanıcı istekleri | Perplexity cevaplarında yok |
| `ClaudeBot`, `Claude-SearchBot`, `Claude-User` | Anthropic eğitimi, arama dizini, kullanıcı istekleri | Aynı ayrım |
| `Google-Extended` | Ayrı bir tarayıcı değil; Googlebot'un topladığının Gemini eğitiminde kullanılmasına izin jetonu | Google Arama etkilenmez, Gemini eğitimi etkilenir |
| `Applebot-Extended` | Applebot verisinin Apple modellerini eğitmesine izin jetonu | Apple aramaları etkilenmez |

Dosya düz metin rotasıdır, çünkü Next'in `app/robots.ts` yapılandırması standart dışı satır yazamaz:

```ts
// app/robots.txt/route.ts
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot-Extended"]

const BODY = [
  "# Content signals: search=yes, ai-input=yes, ai-train=yes",   // bilgi amaçlı yorum, direktif değil
  "User-Agent: *", "Allow: /", "Disallow: /api/", "",
  ...AI_BOTS.map((bot) => `User-Agent: ${bot}`), "Allow: /", "Disallow: /api/", "",
  "Sitemap: https://<ALAN_ADI>/sitemap.xml", "",
].join("\n")

export const revalidate = 3600   // force-static DEĞİL: CDN eski dosyayı bir yıl tutabilir
export function GET() {
  return new Response(BODY, { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
```

- Botlar açıkça listelenir; `User-Agent: *` zaten izin verse de listede durmaları "bilinçli izin" kaydıdır ve bir bot kendi adını arayan ayrıştırıcı kullanıyorsa işe yarar.
- Yalnız `/api/` kapatılır. Sayfa kapatmak için robots.txt değil `noindex` kullanılır (robots.txt ile kapatılan sayfa dizinde "bilgisi olmayan adres" olarak kalabilir).
- Hepsi "evet" olan Content-Signal ile hiç sinyal olmaması aynı anlama gelir; bu yüzden yorum satırına almak davranışı değiştirmez.

**Cloudflare ayarları** (her şeye izin veren karar için; panel menü adları zamanla değişebilir):

| Ayar | Önerilen durum | Neden |
|---|---|---|
| Security > Bots > AI bot politikaları ("Configure AI bot policies" / "Block AI bots") | İzin ver | Engelliyken GPTBot ve ClaudeBot 403 alır |
| Managed robots.txt ("Instruct AI bot traffic with robots.txt") | Kapalı | Kendi `Disallow` bloğunu ve `ai-train=no` sinyalini ekler |
| Bot Fight Mode | Açık olabilir | Doğrulanmış botları (Googlebot, Bingbot, doğrulanmış AI botları) engellemez |
| AI Labyrinth | Kapalı | Botlara sahte sayfa labirenti sunar; izin verdiğiniz botlarla çelişir |
| Robots.txt'yi önbellekten silme (Caching > Purge, tek adres) | Gerektiğinde | Eski bir kopya uzun süreli önbelleğe girdiyse |
| E-posta adresi gizleme (Scrape Shield > Email Address Obfuscation) | Kapalı | Açıkken Cloudflare sayfadaki e-posta adreslerini betikle değiştirir; botlar ve yapay zekâ gerçek adresi göremez |

Bilmeniz gereken yan etki: Cloudflare'in bot algılama özellikleri açıkken her HTML sayfasının sonuna küçük bir `challenge-platform` betiği eklenebilir. Metin/HTML ölçümlerinde (bölüm 14) bu pay sizin kodunuzdan gelmez.

### Nerede

- Önerilen dosya: `app/robots.txt/route.ts`. Kararı ve doğrulama komutlarını sitenizin belgelerine tarihli olarak yazın.
- Şablon: `sablonlar/robots.ts.ornek` (yorumda `app/robots.ts` alternatifi de var).

### Doğrulama

```bash
# Dosya güncel mi, Cloudflare kendi bloğunu ekliyor mu
curl -s "https://<ALAN_ADI>/robots.txt"
curl -s "https://<ALAN_ADI>/robots.txt" | grep -ciE '^user-agent: gptbot'       # 1 (2 ise Cloudflare bloğu geri gelmiş)
curl -s "https://<ALAN_ADI>/robots.txt" | grep -ciE 'ai-train=no'                # 0
curl -sI "https://<ALAN_ADI>/robots.txt" | grep -iE 'cache-control|cf-cache-status'   # s-maxage=3600 civarı, bir yıl değil

# Bot kimlikleriyle erişim (beklenen 200)
for ua in "GPTBot/1.1" "OAI-SearchBot/1.0" "ClaudeBot/1.0" "Claude-User/1.0" "PerplexityBot/1.0"; do
  printf '%-18s %s\n' "$ua" "$(curl -s -o /dev/null -w '%{http_code}' -A "Mozilla/5.0 (compatible; $ua; +https://example.com/bot)" "https://<ALAN_ADI>/")"
done
```

- Kendi makinenizden sahte kimlikle atılan istek gerçek botun IP doğrulamasından geçmez; 403 görürseniz Cloudflare > Security > Events'te hangi kuralın engellediğine bakın. "AI bots" kuralıysa ayar yanlış, "Bot Fight Mode" ise sahte kimlik yüzündendir.
- Search Console > Ayarlar > robots.txt raporu ve Bing Webmaster > robots.txt test aracı hatasız.
- Sunucu günlüğünde (ya da Cloudflare Analytics > Bots) GPTBot, ClaudeBot, PerplexityBot isteklerinin 200 aldığını görün.

---

## 5. Site haritası (`app/sitemap.ts`)

### Neden

- Dil başına sayfa listesi `localesFor`'dan gelmezse var olmayan dil sürümleri haritaya girer; arama motoru 308'e düşen yüzlerce adres bulur.
- Birleştirilen ve arşivlenen blog yazıları haritada kalabilir (yönlendirilen adres haritada olmamalı).
- Arapça gibi Latin olmayan slug'lar kodlanmadan yazılınca XML geçersiz sayılabilir.
- `priority` ve `changefreq` Google tarafından yok sayılır; her derlemede "şimdi" yazan `lastModified` ise güvenilmez sinyaldir.

### Nasıl

| Kural | Uygulama |
|---|---|
| Her statik sayfa bir kez listelenir | `PAGES` dizisi (varsayılan dilin iç yolları) |
| Diller `localesFor`'dan | Her dil için ayrı `<url>`, `alternates.languages` + `x-default` |
| `lastModified` yalnız gerçek tarih | `lib/content/updated.ts`: `PAGE_UPDATED` (sayfa başına) ve `CONTENT_UPDATED` (genel). Yasal metinlerde yok; `/blog` en yeni yazının tarihini alır. |
| `priority`, `changefreq` yok | Yazılmaz |
| Blog yazıları CMS'ten | Dil başına ayrı istek, her biri `.catch(() => [])`: CMS düşerse harita yine çıkar, yalnız yazılar eksik olur |
| Gizli ve yönlendirilen yazılar çıkarılır | `hiddenBlogSlugs(locale)` + `blog-redirects.json` anahtarları (`_` ile başlayan açıklama anahtarları atlanır) |
| Arapça ve özel karakterli slug | `encodeURI(path)` |
| Boş blog dili | O dilde yazı yoksa o dilin blog listesi haritada yok ve `noindex` |
| Mobil uygulama yasal sayfaları | `x-default` İngilizce (mağaza bağlantıları İngilizce adrese gider) |
| Yenileme | `export const revalidate = 3600`: yeni yazılar en geç bir saatte haritaya girer |

Tek dosya çoğu site için yeter (örnek: birkaç yüz adreslik bir site). 50.000 adres ya da 50 MB sınırına yaklaşılırsa `generateSitemaps` ile bölünür.

### Nerede

- Önerilen dosyalar: `app/sitemap.ts`, `lib/content/updated.ts`, `lib/blog-visibility.ts`.
- Şablon: `sablonlar/sitemap.ts.ornek` (CMS çağrısı yer tutucu; istemci örneği yorumda).

### Doğrulama

```bash
# Kaç adres var, hepsi 200 mü (yönlendirme ya da 404 olan adres haritada olmamalı)
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -c '<loc>'
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//' | while read -r u; do
  c=$(curl -s -o /dev/null -w '%{http_code}' -A "Mozilla/5.0" "$u"); [ "$c" != "200" ] && echo "$c $u"
done
# Çıktı boş olmalı.

# Haritadaki adreslerden noindex olan var mı
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -o '<loc>[^<]*' | sed 's/<loc>//' | while read -r u; do
  curl -s -A "Mozilla/5.0" "$u" | grep -q 'name="robots" content="noindex' && echo "noindex: $u"
done
```

- Search Console > Site haritaları: durum "Başarılı", bulunan adres sayısı yukarıdaki sayıyla aynı. Bing Webmaster'a da ayrıca gönderin.
- Arşivlenen bir yazının slug'ı haritada yok: `curl -s …/sitemap.xml | grep -c '<eski-slug>'` → 0.

---

## 6. Yapılandırılmış veri (JSON-LD)

### Neden

- Şirket düğümü yalnız ana sayfadaysa ve sayfalar birbirine `@id` ile bağlanmıyorsa varlık bütünlüğü kurulmaz. Blog yazılarının `publisher`'ı çoğu zaman CMS'in kimliksiz bir şirket taslağıdır (`{"name": "…"}`, `@id` ve logo yok); Google bunu ikinci bir şirket gibi okuyabilir.
- Bazı CMS'ler yazıyı yayınlarken `dateModified`'ı `datePublished`'dan birkaç milisaniye sonra yazar; her yazı "güncellenmiş" görünür.
- Ürüne `SoftwareApplication` türüyle başvuran her sayfa, `offers` ve puan (`aggregateRating` ya da `review`) yoksa geçersiz yapılandırılmış veri sayılır: Google'ın yazılım zengin sonucu bunları ister. Site denetim araçları bunu her sayfa için ayrı hata olarak gösterir. Puanınız yoksa uydurmak da yasaktır.
- Tam Organization düğümü sunucu bileşeninde basılırsa her sayfada iki kez (HTML + RSC verisi) yazılır ve HTML'i şişirir (bölüm 14).

### Nasıl

Kurallar:

1. **Tek kimlik, çok başvuru.** `ORGANIZATION_ID = "https://<ALAN_ADI>/#organization"`, `WEBSITE_ID = "…/#website"`, ürün `…/#product` (dil başına ayrı `@id`). Diğer düğümler bu kimliklere `{"@id": …}` ile bağlanır.
2. **Tam Organization yalnız üç sayfada:** `/`, `/about`, `/iletisim`. Diğer sayfalarda yalnız `@id`, ad, URL ve logo içeren kısa düğüm; sayfadaki her başvuru (`publisher`, `provider`, `worksFor`) yine çözülür. Google şirket işaretlemesini ana sayfadan ya da şirketi anlatan sayfadan okur, her sayfada istemez. Tam düğüm her sayfanın HTML'inde birkaç KB tutar. Bileşen (`components/seo/site-json-ld.tsx`) `"use client"` ve `usePathname()` ile hangi sayfada olduğunu bilir; sunucu bileşeni olsaydı grafik bir kez betik, bir kez de RSC verisi olarak iki kez yazılırdı. İstemci bileşeninde de sunucu aynı betiği HTML'e yazar; RSC verisi yalnız dili taşır.
3. **Ürün `Service` olarak tanımlanır**, `additionalType: "SoftwareApplication"`. Zengin sonuç beklenmeyen bir türün zorunlu alanlarını uydurarak doldurmak yerine, zorunlu alanı olmayan doğru tür seçilir. Diğer sayfalardan ürüne başvuru türsüzdür (`{"@id": "…#product"}`).
4. **Fiyatlar tek kaynaktan.** Ana sayfa ve fiyat sayfasında `Offer` dizisi canlı paketlerden üretilir (bölüm 22): `UnitPriceSpecification`, `unitCode: "MON"`, `valueAddedTaxIncluded: false`; örnek: varsayılan dilde yerel para birimi, diğer dillerde USD.
5. **Puan, yorum, `aggregateRating` asla uydurulmaz.** Sitedeki müşteri yorumlarında yıldız yoksa şemada da olmaz. Mağaza puanı gibi gerçek bir kaynak oluşursa yalnız o sayfada ve kaynağıyla eklenir.
6. **Breadcrumb her alt sayfada.** `PARENT_CRUMBS` ara düzeyleri tanımlar (örnek: `/cozumler/x` → Ana sayfa > Ürün > X).
7. **Yeni sayfalarda FAQPage yazmamayı düşünün.** Google 2023'ten beri SSS zengin sonucunu yalnız tanınmış, yetkili devlet ve sağlık sitelerinde gösteriyor; diğer sitelerde işaretleme zengin sonuç getirmez ama HTML'i büyütür. SSS içeriği sayfada görünür metin olarak kalır (yapay zekâ asistanları onu okur). Önerilen düzen: araç, karşılaştırma ve yeni açılan modül/çözüm/sektör sayfalarında FAQPage yok (sayfa verisinde `faqSchema: false` gibi bir bayrakla); eski sayfalarda var olan FAQPage'i kaldırmak zorunlu değil. Kararı kendi sitenizde verin ve gerekçesiyle birlikte kod yorumuna yazın; "ev kuralı" diye bırakılan gerekçesiz kurallar sonradan sorgulanamaz.
8. **Blog yazısı (`BlogPosting`) CMS'ten gelir ve sitede düzeltilir:** `publisher` şirketin `@id`'si olur; yazar CMS'teki kişi (`Person`), ekipteyse /about'taki ile aynı `@id`; yazar yoksa şirket; boş `keywords` atılır; açıklamaya iddia düzeltici uygulanır; yayın ile değişiklik arası 60 saniyeden kısaysa `dateModified = datePublished`.
9. **Araç sayfaları** `WebPage` + `mainEntity: Service` (`additionalType: "WebApplication"`), `isAccessibleForFree: true`. Araç listesi `CollectionPage`.
10. **Rehber ve pillar sayfaları** `Article` (yazar, yayın ve güncelleme tarihi), metadata ile aynı başlık.
11. **Kaçış:** JSON-LD `<script>` içine yazılırken `<` karakteri `\u003c` yapılır; metindeki bir `</script>` etiketi kapatamaz.
12. **Yalnız sayfada görünen bilgi.** Şemadaki her iddia (fiyat, adres, ekip, SSS) sayfada da görünür olmalı.

Düğümler (şablondaki bileşen adlarıyla):

| Bileşen | Tür | Nerede |
|---|---|---|
| `SiteJsonLd` / `siteGraph(locale, full)` | `Organization` + `WebSite` | Kök layout (tam ya da kısa) |
| `ProductJsonLd` | `Service` + `Offer[]` (karar verdiyseniz ana sayfada ayrıca SSS'ten `FAQPage`) | Ana sayfa, fiyat sayfası |
| `BreadcrumbJsonLd` | `BreadcrumbList` | Her alt sayfa |
| `ArticleJsonLd` | `Article` | Rehber, pillar, veri sayfası |
| `WebPageJsonLd` | `WebPage` | Ürün, modül, sektör sayfaları |
| `ToolPageJsonLd` | `WebPage` + `Service` | Araç sayfaları |
| `FaqJsonLd` | `FAQPage` | Yalnız karar verdiğiniz sayfalarda; önerilen: yeni sayfalarda, araçlarda ve karşılaştırmalarda yok |
| Blog | `BlogPosting` | CMS + `postJsonLd` düzeltmesi |

### Nerede

- Önerilen dosyalar: `components/seo/json-ld.tsx`, `components/seo/site-json-ld.tsx`, `components/home/json-ld.tsx`, `app/[locale]/blog/[slug]/page.tsx` (`postJsonLd`, `syncedModified`, `postAuthor`).
- Şablon: `sablonlar/json-ld.tsx.ornek` (başında 8 kural, istemci `SiteJsonLd` kodu yorumda).

### Doğrulama

```bash
# Sayfadaki JSON-LD türleri
curl -s "https://<ALAN_ADI>/" | grep -o '"@type":"[^"]*"' | sort | uniq -c
# Puan uydurulmamış mı (her sayfa 0)
curl -s "https://<ALAN_ADI>/" | grep -c 'aggregateRating'
# Blog yazısında publisher şirket kimliği mi
curl -s "https://<ALAN_ADI>/blog/<SLUG>" | grep -o '"publisher":{[^}]*}'
```

- Google Rich Results Test (search.google.com/test/rich-results): ana sayfa, bir blog yazısı, bir araç, bir rehber; "geçersiz öğe" yok.
- validator.schema.org: aynı sayfalar, hata yok (uyarılar okunur, gerekiyorsa bırakılır).
- Search Console > Geliştirmeler: Breadcrumb ve diğer raporlarda hata 0. Semrush Site Audit > Markup: geçersiz yapılandırılmış veri 0.

---

## 7. llms.txt

### Neden

Yapay zekâ asistanları bir siteyi özetlerken menü, çerez bandı ve betik yığını arasından anlamlı metni ayıklamak zorunda kalır. `llms.txt` (llmstxt.org) sitenin kendini düz metinle anlattığı, markdown biçiminde tek dosyadır. Google bu dosyayı kullanmadığını söylüyor; maliyeti düşük olduğu ve asistanlara doğru rakam verdiği için yine de önerilir. Etkisini ölçmek zordur; kendi ölçümünüzle karar verin.

### Nasıl

- Dinamik rota: `app/llms.txt/route.ts`, `revalidate = 3600`. Şirket bilgisi `lib/site.ts`'ten, fiyatlar canlı paketlerden okunur; fiyat değişince `/api/pricing/refresh` bu dosyayı da yeniler (`revalidatePath("/llms.txt")`). Statik site için `public/llms.txt` yeterlidir, ama o zaman fiyat ve şirket bilgisi elle güncellenir.
- Bölümler: kısa tanım ve ayırt edici cümle, ürün ve modüller, fiyatlandırma (paket adı, fiyat, dahil olanlar, KDV notu), **asistanlara gerçekten sorulan sorular** birebir ve her birinin cevabı + ilgili sayfanın adresi, güvenlik (bölüm 21 kurallarıyla), entegrasyonlar, diğer önemli sayfalar, iletişim.
- Yazım kuralları: sayfada olmayan bir iddia yazılmaz; rakam sitedeki rakamla aynı; bağlantılar mutlak adres; pazarlama sıfatı yok.
- Proxy matcher `.txt` uzantısını dışarıda bıraktığı için dil öneki almaz.

### Nerede

- Önerilen dosyalar: `app/llms.txt/route.ts`, `app/api/pricing/refresh/route.ts`.
- Şablon: `sablonlar/llms.txt.ornek` (başındaki HTML yorum bloğu yayından önce silinir).

### Doğrulama

```bash
curl -sI "https://<ALAN_ADI>/llms.txt" | grep -iE '^HTTP|content-type'   # 200, text/plain ya da text/markdown
curl -s "https://<ALAN_ADI>/llms.txt" | grep -n '<PAKET_ADI>'               # fiyat ürün API'siyle aynı mı
```

- Fiyat ürün tarafında değişince birkaç saniye içinde (kanca çalıştıysa) ya da en geç bir saatte dosyada görünmeli.
- Dosyadaki her adres 200 dönmeli (bölüm 5'teki döngüyü `llms.txt` için çalıştırın: `grep -oE 'https://<ALAN_ADI>[^ )]*'`).

---

## 8. RSS (`/feed.xml`)

### Neden

Bing, haber toplayıcılar ve bazı yapay zekâ araçları yeni içeriği RSS üzerinden keşfeder. Site haritası saatlik yenilense de RSS daha küçüktür ve yalnız yeni içeriği taşır.

### Nasıl

- `app/feed.xml/route.ts`: varsayılan dilin en fazla 50 yazısı, `revalidate = 3600`.
- Gizli ve yönlendirilen yazılar çıkarılır; açıklamalara iddia düzeltici (`lib/blog-claims.ts`) uygulanır.
- Her sayfanın `<head>`'inde `alternates.types: { "application/rss+xml": "/feed.xml" }` ile duyurulur (bölüm 2).
- Diğer diller için ayrı akış ancak talep görülürse açılır.

### Nerede

`app/feed.xml/route.ts`; duyuru `lib/i18n.ts` `alternatesFor`. Bu dosya için ayrı şablon yok; CMS çağrısı site haritası şablonundaki `fetchBlogEntries` ile aynı mantıktadır.

### Doğrulama

```bash
curl -s "https://<ALAN_ADI>/feed.xml" | head -20
curl -s "https://<ALAN_ADI>/feed.xml" | grep -c '<item>'          # ≤ 50
curl -s "https://<ALAN_ADI>/" | grep -o 'application/rss+xml[^>]*'
```

W3C Feed Validation Service'te geçerli olmalı.

---

## 9. IndexNow ve Bing

### Neden

- IndexNow, adres değişikliğini Bing, Yandex ve diğer katılımcı arama motorlarına anında bildirir. Google IndexNow kullanmaz.
- Bing dizini Copilot'u besler; ChatGPT aramasının da büyük ölçüde Bing'e dayandığı yaygın kabuldür (doğrulanmış bir ölçüm değil, sektör kabulü).
- Bing'de site dizinde görünüp sonuçlarda bastırılmış olabilir: Bing Webmaster'da sayfalar dizinde görünürken `site:<ALAN_ADI>` sorgusu 0 sonuç veriyor ve gösterim uzun süredir 0 ise site sonuçlarda bastırılıyor olabilir. Bastırma bazen destek talebi cevaplanmadan ve nedeni açıklanmadan kalkar; yine de talep açmak gerekir.

### Nasıl

- `instrumentation.ts`: Next sunucusu açılırken bir kez çalışır. Yalnız `NEXT_RUNTIME === "nodejs"` ve `INDEXNOW_SUBMIT === "1"` iken (yalnız canlıda tanımlanır; test ortamı ve yerel geliştirme göndermez) 60 saniye bekler, sonra site haritasındaki bütün adresleri tek istekte `api.indexnow.org/indexnow`'a gönderir (en fazla 10.000 adres).
- Site haritası dışarıdan değil `http://127.0.0.1:<PORT>/sitemap.xml`'den okunur: Cloudflare'in bot sınaması sunucunun kendi isteğine meydan okuyabilir ve site haritası yerine HTML döner.
- Anahtar dosyası: `public/<ANAHTAR>.txt`, içinde yalnız anahtar. Anahtar gizli değildir (herkese açık dosyada durur), yalnız alan adının size ait olduğunu kanıtlar. `openssl rand -hex 16` ile üretilir.
- Blog yayın süreci her yeni yazıyı ayrıca tek adres olarak bildirir (ör. `betikler/indexnow-gonder.mjs`); cevap 200 ya da 202 olmalı.
- Her deploy bütün haritayı yeniden gönderir (birkaç yüz adreslik bir sitede sorun değildir). Bu IndexNow kurallarına aykırı değildir, ama değişmeyen adresleri sık göndermek fayda da sağlamaz; çok sık deploy eden ekipler yalnız değişen adresleri göndermeyi seçebilir.

### Nerede

- Önerilen dosyalar: `instrumentation.ts`, `lib/indexnow.ts`, `public/<anahtar>.txt`.
- Şablon: `sablonlar/indexnow-instrumentation.ts.ornek` (tek dosya; `INDEXNOW_SUBMIT`, `INDEXNOW_HOST`, `INDEXNOW_KEY` ortam değişkenleri; dışa açık `submitToIndexNow(urlList, …)` yayın betikleri için). Elle gönderim için `betikler/indexnow-gonder.mjs`.

### Doğrulama

```bash
curl -s "https://<ALAN_ADI>/<ANAHTAR>.txt"          # yalnız anahtar
docker logs "<KONTEYNER>" 2>&1 | grep -i indexnow    # açılıştan ~60 sn sonra "<N> URL … 200"
```

- Bing Webmaster > IndexNow sayfasında son gönderimler ve adres sayısı görünür.
- Bing'de `site:<ALAN_ADI>` sonuç veriyor olmalı. 0 ise robots.txt ve bot erişimi temiz olsa bile Webmaster > Destek'ten "sitem dizinde değil" talebi açılır.
- Bing Webmaster'a site haritası ayrıca gönderilir; Google Search Console'dan içe aktarılabilir.

---

## 10. Yönlendirmeler ve içerik birleştirme

### Neden

- Sık tahmin edilen adresler (`/pricing`, `/contact`, `/faq`) 404 veriyorsa ya da geçici yönlendirmeyse hem ziyaretçi hem de adresi tahmin eden yapay zekâ asistanı boşa düşer.
- Otomatik içerik üreten CMS'ler aynı aramayı hedefleyen birden fazla yazı üretebilir (yamyamlık): Search Console'da aynı sorguda iki-üç yazı sırayla yer değiştirir, hiçbiri yukarı çıkamaz. Bazı yazılar da sitenin ürün ya da pillar sayfasıyla aynı niyeti hedefler.
- Silinen yazının adresi 404 olunca dış bağlantıların ve dizin geçmişinin değeri kaybolur.

### Nasıl

**Kalıcı mı geçici mi:**

| Durum | Kod | Örnek |
|---|---|---|
| İçerik kalıcı olarak başka adreste | 308 (`permanent: true`) | `/pricing` → `/fiyatlandirma`, birleştirilen yazı → hedef |
| Tahmin edilen adres, hedef değişebilir | 307 (`permanent: false`) | `/demo` → `/#demo`, `/rehber` → `/blog` |
| Eski ürün adı | 308, her dil ayrı | `/eski-urun-adi` → `/yeni-urun-adi`, `/en/old-product-name` → `/en/new-product-name` |
| `/favicon.ico` | 308 | 192 px PNG'ye |
| www | 301, Cloudflare'de | bölüm 17 |

Next 308/307 kullanır (301/302'nin yöntem koruyan karşılıkları); arama motorları 308'i 301 gibi işler.

**Blog yönlendirmeleri** tek JSON dosyasında tutulur; hem `next.config.mjs` hem listeler okur:

```js
// next.config.mjs
import { readFileSync } from "node:fs"
const BLOG_REDIRECTS = JSON.parse(readFileSync(new URL("./lib/content/blog-redirects.json", import.meta.url), "utf8"))
// Birleştirilen yazı kendi dilinde kalır: hedefin dil öneki eski yazının da önekidir.
const blogPostPath = (slug, target) => `${target.match(/^\/(en|de|ar)(?=\/|$)/)?.[0] ?? ""}/blog/${slug}`
const moved = (source, destination) => ({ source, destination, permanent: true })
const to = (source, destination) => ({ source, destination, permanent: false })

export default {
  async redirects() {
    return [
      moved("/pricing", "/fiyatlandirma"),
      to("/demo", "/#demo"),
      ...Object.entries(BLOG_REDIRECTS)
        .filter(([slug]) => !slug.startsWith("_"))        // _doc gibi açıklama anahtarları
        .map(([slug, target]) => moved(blogPostPath(slug, target), target)),
    ]
  },
}
```

`next.config.mjs` yönlendirmeleri proxy'den ve sayfalardan önce çalışır; bu yüzden yönlendirilen yazının sayfası hiç çizilmez.

**Yamyamlık birleştirme süreci** (yazı başına):

1. Search Console > Performans'ta sorguyu filtreleyin, "Sayfalar" sekmesinde aynı sorguda birden fazla adres var mı bakın. Son 3 ayda tık, gösterim ve ortalama sırayı not edin.
2. Kalacak sayfayı seçin: daha çok tık alan, daha kapsamlı ya da ticari niyete daha yakın olan. Yazı bir ürün/pillar sayfasıyla aynı niyetteyse hedef o sayfadır.
3. Giden yazıdaki benzersiz bilgiyi (rakam, örnek, adım) kalacak sayfaya taşıyın.
4. `blog-redirects.json`'a `"eski-slug": "/hedef"` ekleyin. **Zincir yasak:** hedef başka bir yönlendirmenin kaynağı olamaz.
5. CMS'te yazıyı **silmeyin, arşivleyin** (Archive). Silinen yazı çoğu CMS'te geri getirilemez; arşivlenen yazı listelerden düşer ama içeriği durur.
6. Yazı kodda sabitlenmişse (`PINNED_POSTS`, bölüm 12) oradan çıkarın; diğer yazılardan ona giden bağlantılar render sırasında hedefe çevrilir (bölüm 12, `redirected-post`).
7. Kanıt defterine hipotez, ölçüt ve okuma tarihi yazın (örnek ölçüt: "28 günde hedef sayfanın bu sorgudaki ortalama sırası eski en iyi sıradan kötü değil").
8. Deploy sonrası eski adres 308 ile hedefe gitmeli ve site haritasında, RSS'te, blog listesinde olmamalı.

Otomatik içerik üretilen bir blogda bu dosya hızla büyür; birkaç ay içinde onlarca kayda ulaşması olağandır. Her kayıt yukarıdaki süreçten geçmiş olmalıdır.

**Arşivlenen yazılar hub'a:** konusu artık ürün sayfasında anlatılan ya da iddiaları düzeltilemeyecek kadar eskimiş yazılar en yakın hub'a (pillar ya da ürün sayfası) yönlendirilir.

`lib/blog-visibility.ts` `hiddenBlogSlugs(locale)`: yönlendirilen ve elle gizlenen slug'ları blog listesinden, ana sayfadaki son yazılardan, RSS'ten, site haritasından ve ilgili yazılardan aynı anda çıkarır.

### Nerede

- Önerilen dosyalar: `next.config.mjs`, `lib/content/blog-redirects.json`, `lib/blog-visibility.ts`.
- Şablon: `sablonlar/blog-redirects.json.ornek` (`_doc` içinde kurallar).

### Doğrulama

```bash
curl -sI "https://<ALAN_ADI>/pricing" | grep -iE '^HTTP|^location'          # 308 → /fiyatlandirma
curl -sI "https://<ALAN_ADI>/blog/<ESKI_SLUG>" | grep -iE '^HTTP|^location'  # 308 → hedef

# Zincir kontrolü: hiçbir hedef başka bir kaydın kaynağı olmamalı
node -e '
const r = require("./lib/content/blog-redirects.json");
const src = new Set(Object.keys(r).filter(k => !k.startsWith("_")).map(s => "/blog/" + s));
for (const [s, t] of Object.entries(r)) if (!s.startsWith("_") && (src.has(t) || t.endsWith("/blog/" + s))) console.log("ZİNCİR/DÖNGÜ:", s, "→", t);
'

# Hedefler 200 mü
node -e 'const r=require("./lib/content/blog-redirects.json");for(const [s,t] of Object.entries(r)) if(!s.startsWith("_")) console.log(t)' | sort -u | while read -r t; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' "https://<ALAN_ADI>$t")  $t"
done
```

---

## 11. Blog başlığı (`<title>`), H1 ve uzun başlıklar

### Neden

Site denetim araçlarının (ör. Semrush Site Audit) bloglarda en sık verdiği başlık uyarıları:

- Blog yazısında `<title>` ile H1 aynıdır (başlık yazı başlığından üretilir; marka eki sığmayınca ek de düşer).
- Başlık 70 karakteri aşar; Google sonuç satırında kesilir.
- Statik sayfaların bir kısmında da başlık uzundur.
- İki yazının başlığı aynı ortak baş kısımla başlıyorsa (ör. "<Konu>: X" ve "<Konu>: Y"), başlığı iki noktadan önceki kısımda kesmek ikisine aynı `<title>`'ı verir.

### Nasıl

H1 yazının tam başlığı olarak kalır. `<title>` `lib/blog-title.ts` `blogPostTitle` ile şu sırayla seçilir:

| Sıra | Koşul | Sonuç |
|---|---|---|
| 1 | CMS'in SEO başlığı (`meta.title`, en fazla 60 karakter) marka ekiyle 65'e sığıyor | SEO başlığı + `" \| <MARKA>"` |
| 2 | SEO başlığı H1'den farklı ve tek başına 65'e sığıyor | `{ absolute: seo }` (marka eki yok) |
| 3 | Elle yazılmış kısa başlık var (`SHORT_TITLES[dil][slug]`) | kısa başlık + ek |
| 4 | Başlığın iki nokta ya da soru işaretinden önceki kısmı en az 20 karakter, ekle sığıyor ve **başka bir yazının başlığı aynı baş kısmı taşımıyor** | baş kısım + ek |
| 5 | Hiçbiri | Kelime sınırında kesilir, sonuna `…` |

```ts
// lib/blog-title.ts (sadeleştirilmiş)
const BRAND_SUFFIX = " | <MARKA>"
const MAX_TITLE = 65
const len = (t: string) => [...t].length                 // Arapça ve emoji için karakter, bayt değil

export function blogPostTitle(
  { slug, postTitle, metaTitle, siblings = [] }: { slug: string; postTitle: string; metaTitle?: string | null; siblings?: string[] },
  locale: string,
): string | { absolute: string } {
  const h1 = postTitle.trim()
  const seo = (metaTitle ?? "").replace(/\s*\|\s*<MARKA>\s*$/i, "").trim() || h1
  const fits = (t: string) => len(t) + len(BRAND_SUFFIX) <= MAX_TITLE

  if (fits(seo)) return seo
  if (seo.toLocaleLowerCase(locale) !== h1.toLocaleLowerCase(locale) && len(seo) <= MAX_TITLE) return { absolute: seo }
  const short = SHORT_TITLES[locale]?.[slug]
  if (short && fits(short)) return short
  const head = titleHead(seo)                              // "X: Y" → "X" (en az 20 karakter)
  const shared = head && siblings.some((t) => t.trim() !== h1 && titleHead(t)?.toLocaleLowerCase(locale) === head.toLocaleLowerCase(locale))
  if (head && !shared && fits(head)) return head
  return cutAtWord(seo, MAX_TITLE - len(BRAND_SUFFIX))     // "… ile …" → "… ile…"
}
```

- `siblings`: aynı dildeki diğer yazıların başlıkları. Yazı listesi React `cache()` ile sarılmış `allBlogPosts(locale)`'tan gelir; aynı istek içinde CMS'e ikinci kez gidilmez.
- `SHORT_TITLES`, `titleHead` ve `cutAtWord` kısa yardımcılardır: elle yazılmış kısa başlık tablosu, iki nokta/soru işaretinden önceki kısmı döndüren fonksiyon ve kelime sınırında kesip `…` ekleyen fonksiyon.
- Meta açıklama: CMS açıklaması 155 karakterde kelime sınırından kesilir.
- CMS tarafı: yeni yazılarda SEO başlığı (60 karakter) ve H1 ayrı yazılır; bu, sitenin düzeltmesine gerek bırakmaz. Bu kural blog üretim bölümünde de geçer ([06](06-blog-uretim-hatti.md)).
- Statik sayfalarda aynı sınır `pageMetadata`'nın uzunluk uyarısıyla korunur (bölüm 2).

Beklenen sonuç: denetim aracındaki "h1 ve title aynı", "başlık çok uzun" ve "yinelenen başlık" uyarıları sıfıra iner. Önce ve sonra sayıları kanıt defterine yazın.

### Nerede

`lib/blog-title.ts`, `app/[locale]/blog/[slug]/page.tsx` (`generateMetadata`, `siblingTitles`). Bu dosya için ayrı şablon yok; yukarıdaki kod ve `page-metadata.ts.ornek` içindeki `MAX_TITLE`/`BRAND_SUFFIX` sabitleri yeterli.

### Doğrulama

```bash
# Bir yazıda title ve H1 farklı mı
u="https://<ALAN_ADI>/blog/<SLUG>"
curl -s "$u" | grep -o '<title>[^<]*'; curl -s "$u" | grep -o '<h1[^>]*>[^<]*' | sed 's/<h1[^>]*>//'

# Bütün yazılarda aynı title iki kez kullanılmış mı
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -o '<loc>[^<]*/blog/[^<]*' | sed 's/<loc>//' | while read -r u; do
  curl -s -A "Mozilla/5.0" "$u" | grep -o '<title>[^<]*' | head -1
done | sort | uniq -d
# Çıktı boş olmalı.
```

Semrush Site Audit: "Duplicate content in h1 and title", "Title tag is too long", "Duplicate title tag" uyarıları 0.

---

## 12. İç bağlantılar

### Neden

Otomatik içerik üreten CMS'lerin yazılarında sık görülen bağlantı sorunları:

- Kapanış düğmesi ve yazı içi bağlantılar hep "Daha fazla bilgi al", "Detaylı bilgi", "Learn more", "Mehr erfahren" gibi genel metinlerdir. Bağlantı metni hedef sayfanın neyle ilgili olduğunu söyler; genel metin hiçbir şey söylemez.
- Diğer dillerdeki yazılardaki bağlantılar varsayılan dildeki sayfalara gider.
- Bağlantıların bir kısmı taşınmış sayfalara (308) ya da birleştirilmiş yazılara gider.
- İletişim formu, gizlilik metni ve Hakkımızda gibi "zayıf hedefler" yazı içi bağlantı alır.
- "İlgili yazılar" kutusu her sayfada en yeni üç yazıyı gösteriyorsa eski yazılar başka yazılardan bağlantı almaz; denetim araçları bu yazıları "yalnız bir iç bağlantısı olan sayfa" diye işaretler (tek bağlantı blog listesinden gelir).

### Nasıl

**12.1 Render sırasında bağlantı düzeltme.** CMS'teki HTML'e dokunulmaz; yazı sayfası çizilirken `rewriteBlogLinks` her `<a>`'yı kurallara göre yeniden yazar. Kurallar `lib/content/blog-link-rules.json`'dadır; iç yolların hepsi varsayılan dilin yoludur. Bir bağlantı için karar sırası:

| Sıra | Kural | Sonuç (`reason`) |
|---|---|---|
| 1 | Bağlantı metni `generic` desenine uyuyor ("daha fazla bilgi", "learn more", "mehr erfahren"…) | Yazının konu sayfası; metin de konu sayfasının adı olur (`generic`) |
| 2 | Metin bir `cta` desenine uyuyor ("ücretsiz dene", "demo", "fiyat") | Kuralın hedefi: kayıt, demo, fiyat (`cta`) |
| 3 | Metin bir `anchors` desenine uyuyor | **İlk** (en özel) eşleşen kuralın hedefi. Bağlantı yayında olan bir yazıya gidiyorsa yalnız eşleşen kurallardan biri `always: true` ise değiştirilir (`anchor`) |
| 4 | Hedef birleştirilmiş bir yazı | `blog-redirects.json`'daki hedef (`redirected-post`) |
| 5 | Hedef taşınmış bir sayfa (`movedPages`) | Yeni adres, 308'e uğramadan (`moved-page`) |
| 6 | Hedef zayıf sayfa (`weak`: iletişim, gizlilik, hakkımızda…) | Yazının konu sayfası (`weak-target`) |
| 7 | Hiçbiri | Bağlantı aynen kalır, yalnız göreli yola ve sonda `/` olmadan normalleşir |
| - | Dış bağlantı `deadExternal` listesinde | Bağlantı kaldırılır, metin kalır |
| - | Kural yazıyı kendine bağlayacaksa | Eski hedef korunur (kendine bağlantı yasak) |

```js
// lib/blog-links.mjs (sadeleştirilmiş)
export function targetFor({ path, text, compiled, redirects, hidden, hubHref }) {
  const anchor = fold(text)                                   // küçük harf, aksansız, tek boşluk
  const slug = path.startsWith("/blog/") ? path.slice(6) : null
  const keptPost = slug !== null && !(slug in redirects) && !hidden.has(slug)

  if (compiled.generic.test(anchor)) return { href: hubHref, reason: "generic" }
  const cta = compiled.cta.find((r) => r.test.test(anchor))
  if (cta) return { href: cta.href, reason: "cta" }
  const matching = compiled.anchors.filter((r) => r.test.test(anchor))
  if (matching[0] && (!keptPost || matching.some((r) => r.always))) return { href: matching[0].href, reason: "anchor" }
  if (slug !== null && slug in redirects) return { href: redirects[slug], reason: "redirected-post" }
  if (Object.hasOwn(compiled.moved, path)) return { href: compiled.moved[path], reason: "moved-page" }
  if (compiled.weak.has(path)) return { href: hubHref, reason: "weak-target" }
  return { href: path, reason: null }
}
```

Diğer dillerdeki yazılar için iki yardımcı verilir: `toInternal` (`/en/solutions/x` → `/cozumler/x`) bağlantıyı varsayılan dilin yoluna çevirir, kurallar uygulanır, `localize` sonucu yazının diline geri çevirir. Yazının dilinde olmayan sayfa varsayılan dildeki adrese gider (`localizePath`, bölüm 3).

**Kural yazma ipuçları** (`blog-link-rules.json`):

- Desenler `fold` edilmiş metne uygulanır: küçük harf, Türkçe karakterler sadeleşmiş (`ç→c`, `ğ→g`, `ı→i`, `ö→o`, `ş→s`, `ü→u`), tek boşluk.
- **Özelden genele sıralayın.** "restoran stok takibi" kuralı genel "stok takibi" kuralından önce gelir; ilk eşleşen kazanır.
- Dil başına terimler ayrı kuraldır; aynı hedefe birden fazla dilde desen yazılabilir.
- Yanlış eşleşmeyi negatif ileri bakışla önleyin. Örnek: Almanca "Lagerverwaltung einrichten" bir nasıl yapılır yazısına gitmeli, ürün sayfasına değil: `lagerverwaltung(?! einrichten)`.
- `always: true` yalnız yazıdan yazıya giden bağlantı da ürün sayfasına çevrilmeliyse verilir (ticari terim, örnek "fiyat").
- Kurallar hedef olarak hiçbir zaman yazı göstermez; yalnız ürün, çözüm, sektör, rehber, araç ya da pillar sayfası.

**12.2 Konu sayfası (hub) ve "Bu konuda blog yazıları".** `lib/content/blog-hubs.ts` her yazıyı slug ve etiketlerine göre bir ürün/çözüm sayfasına eşler:

- `HUBS` dizisi sıralıdır, **ilk eşleşen kazanır** (özel konu önce: "restoran" → restoran sektör sayfası, sonra "stok" → stok takibi çözümü).
- Her hub'ın `anchor` (bağlantı metni), `pitch` (kutu açıklaması) ve `locales` (hangi dillerde var) alanı vardır; hub o dilde yoksa yazıya bağlantı verilmez ya da `DEFAULT_HUB` (pillar) kullanılır.
- `hubForPost(slug, tags, locale)` tek hub, `hubsForPost(…)` eşleşen bütün hub'lar.
- Yazı sayfasında "İlgili çözüm" kutusu ve kapanış bağlantısı hub'a gider.
- Hub sayfasında `components/page/hub-posts.tsx` "Bu konuda blog yazıları" listesi; böylece bağlantı iki yönlü olur.
- `PINNED_POSTS`: bir hub sayfasında sabit gösterilmesi istenen yazılar. Birleştirilen yazı buradan çıkarılmalıdır.

**12.3 İlgili yazılar: komşu algoritması.** "Blogdan daha fazla" kutusu üç yazı gösterir:

1. Aynı konudaki (aynı ilk hub) yazılar yayın sırasına dizilir; bu yazının bir sonraki ve bir önceki komşusu, sonra bir adım ötesi (`[+1, -1, +2, -2, +3]`, liste başa döner).
2. Yer kalırsa o hub'la da eşleşen diğer yazılar.
3. Yine kalırsa en yeni yazılar.

Böylece üç ve daha fazla yazısı olan bir konuda her yazı iki yanındaki yazıdan bağlantı alır. Beklenen sonuç: denetim aracındaki "yalnız bir iç bağlantısı olan sayfa" sayısı belirgin biçimde düşer.

**12.4 Site içi diğer bağlantılar.**

- Altbilgide dil sürümlerine düz `<a hreflang>` bağlantıları (bölüm 3.5); altbilgi bağlantıları `localesFor` ile süzülür.
- `/blog` listesinin HTML'i bütün yazıları içerir; sayfalama ya da "daha fazla yükle" düğmesi yerine gizlenen kartlar `hidden` özniteliğiyle durur. Botlar her yazıya listeden ulaşır. (Bu, listeyi büyütür; bölüm 14'te liste verisinin nasıl küçültüleceği anlatılır.)
- Pillar ve ürün sayfalarından ilgili rehberlere, araçlara ve sektör sayfalarına bağlam içi bağlantılar.

**12.5 Haftalık bağlantı denetimi.** Sitenizde `scripts/blog-link-audit.mjs` gibi bir betik site haritasındaki bütün yazıları sitenin sunduğu hâliyle gezer ve şunları listeler: yönlendirilen ya da kırık bağlantılar, yanlış sayfaya giden ticari bağlantı metinleri (kurallara göre), kalan genel bağlantı metinleri, "İlgili çözüm" kutusu eksik yazılar. Sorun bulursa çıkış kodu 1 döner; zamanlanmış çalıştırma görünür biçimde başarısız olur. GitHub Actions'ta haftada bir çalıştırılabilir (ör. pazartesi 06:00 UTC; `.github/workflows/blog-link-audit.yml`: `pnpm install`, `pnpm run build`, `pnpm start -p 3000`, sonra `node scripts/blog-link-audit.mjs http://localhost:3000 --out report.md`; rapor iş özetine ve artefakt olarak eklenir). Cloudflare'in bot sınaması GitHub runner'larını engelleyebileceği için canlı siteye değil runner'da açılan siteye bakmak güvenlidir; yazılar yine canlı CMS'ten gelir. Elle çalıştırmada adres verilmezse canlı siteye tarayıcı kimliğiyle gidebilir. Yazı başına canlı kontrol için bu repodaki `betikler/canli-dogrulama.mjs` de gövdedeki iç bağlantıları denetler ([06](06-blog-uretim-hatti.md)).

Tuzak: deploy'dan hemen sonra çalıştırılırsa ISR önbelleği boş olduğundan çok sayıda sahte sorun raporlanır. Bir dakika bekleyip tekrar çalıştırın.

### Nerede

- Önerilen dosyalar: `lib/blog-links.mjs`, `lib/content/blog-link-rules.json`, `lib/content/blog-hubs.ts`, `components/page/hub-posts.tsx`, `app/[locale]/blog/[slug]/page.tsx` (`getRelated`, `RelatedSolution`), `scripts/blog-link-audit.mjs`, `.github/workflows/blog-link-audit.yml`.
- Şablon: `sablonlar/blog-link-rules.json.ornek`, `sablonlar/blog-hubs.ts.ornek`. `rewriteBlogLinks`'in tamamı bu repoda yoktur; yukarıdaki `targetFor` onun çekirdeğidir. Çevresine HTML'deki `<a>` etiketlerini bulan, `targetFor`'u çağıran ve `href`'i (gerekirse metni) değiştiren küçük, bağımlılıksız bir sarmalayıcı yazmanız yeterlidir. Denetim betiği aynı modülü kullanmalıdır ki ikisi aynı sonucu versin.

### Doğrulama

```bash
# Bir yazıda kalan genel bağlantı metni (0 olmalı)
curl -s "https://<ALAN_ADI>/blog/<SLUG>" | grep -oiE '<a [^>]*>(daha fazla bilgi[^<]*|detaylı bilgi|learn more)</a>' | wc -l

# Bir yazıda 308'e giden iç bağlantı var mı
curl -s "https://<ALAN_ADI>/blog/<SLUG>" | grep -oE 'href="/[^"#]*' | sed 's/href="//' | sort -u | while read -r p; do
  c=$(curl -s -o /dev/null -w '%{http_code}' "https://<ALAN_ADI>$p"); [ "$c" != "200" ] && echo "$c $p"
done

# Denetim betiği (yerelde, next start açıkken; adres verilmezse canlı site)
node scripts/blog-link-audit.mjs http://localhost:3000 --out report.md
```

- Semrush Site Audit > "Pages with only one internal link" ve "Orphaned pages": hedef 0'a yakın.
- Search Console > Bağlantılar > Dahili bağlantılar: hub sayfaları en çok bağlantı alanlar arasında olmalı.

---

## 13. Kırık dış bağlantılar

### Neden

Site denetim araçlarının "kırık dış bağlantı" raporunda sık görülen üç kaynak:

- **WhatsApp ve benzeri servisler.** `wa.me` bağlantıları gerçek tarayıcıda çalışır, ama otomatik isteklere 429 (çok fazla istek) döner. Bağlantı üst bilgide ya da altbilgideyse her sayfada ayrı sayılır; sonuç yüzlerce "kırık bağlantı" olur.
- **Her sayfada tekrarlanan logo şeridi.** Müşteri ya da iş ortağı logolarından birinin sitesi kapanırsa o bağlantı her sayfada ayrı kırık bağlantı sayılır.
- **Yanlış alarmlar.** Bazı resmî siteler denetim aracına 404, curl'e 200 verir; kamu kurumu ve büyük platform siteleri 429 ya da bot korumalı 403 döner.

### Nasıl

**WhatsApp kalıbı:** sunucunun ürettiği HTML'de bağlantı sitenin kendi iletişim sayfasındaki WhatsApp satırına gider; tarayıcıda hidrasyondan hemen sonra `wa.me` bağlantısına döner. Botlar kırık bağlantı görmez, ziyaretçi doğrudan WhatsApp'a gider.

```tsx
// lib/whatsapp.ts
export const WHATSAPP_FALLBACK_PATH = "/iletisim#whatsapp"
export const whatsappHref = (locale: string) =>
  `https://wa.me/<NUMARA_E164_ARTISIZ>?text=${encodeURIComponent(GREETING[locale] ?? GREETING.tr)}`

// components/whatsapp-link.tsx
"use client"
import { useSyncExternalStore } from "react"
const noSubscription = () => () => {}

export function useWhatsappHref(locale: string, toHref: (p: string) => string) {
  // Sunucuda ve hidrasyon sırasında false, sonra true: hidrasyon uyuşmazlığı yok, useEffect yok.
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false)
  return hydrated ? whatsappHref(locale) : toHref(WHATSAPP_FALLBACK_PATH)
}
```

İletişim sayfasındaki `id="whatsapp"` satırı numarayı düz metin olarak da gösterir; JavaScript çalışmayan ziyaretçi de numaraya ulaşır. Aynı kalıp botlara 429 dönen başka bağlantılar için de kullanılabilir.

**Diğer kurallar:**

| Durum | Ne yapılır |
|---|---|
| Her sayfada tekrarlanan dış bağlantı (logo, rozet, ortak) | Hedef sitenin ayakta olduğu düzenli kontrol edilir; kapananlar hemen kaldırılır. Tek kırık logo yüzlerce kırık bağlantı sayılır. |
| Blog yazısındaki ölü dış bağlantı | `blog-link-rules.json` `deadExternal` desenine eklenir; render sırasında bağlantı kaldırılır, metin kalır. Örnek: sertifika zinciri eksik olduğu için tarayıcılara hata veren bir kamu sitesi. |
| Araç 429/403/404 diyor ama sayfa açılıyor | Gerçek tarayıcıda açılıp doğrulanır, denetim aracında "gizle" (geri alınabilir) ile işaretlenir. Kaldırılmaz. |
| Kaynak bağlantısı gerekli ama site bot korumalı | Karşılaştırma sayfalarında olduğu gibi kaynak düz metin yazılır (bölüm 23). |

Beklenen sonuç: denetim aracındaki kırık dış bağlantı listesinde yalnız elle doğrulanıp gizlenmiş yanlış alarmlar kalır.

### Nerede

`lib/whatsapp.ts`, `components/whatsapp-link.tsx`, `app/[locale]/iletisim/page.tsx` (`#whatsapp` satırı), `lib/content/blog-link-rules.json` (`deadExternal`), logo şeridi verisi (ör. `lib/content/brands.ts`).

### Doğrulama

```bash
# Sunucu HTML'inde wa.me olmamalı (0)
curl -s "https://<ALAN_ADI>/" | grep -c 'wa.me/'
# Sayfadaki bütün dış bağlantıların durum kodu
curl -s "https://<ALAN_ADI>/" | grep -oE 'href="https?://[^"]+' | sed 's/href="//' | grep -v '<ALAN_ADI>' | sort -u | while read -r u; do
  echo "$(curl -s -o /dev/null -w '%{http_code}' -A 'Mozilla/5.0' --max-time 10 "$u")  $u"
done
```

Tarayıcıda WhatsApp düğmesinin üzerine gelince `wa.me` adresi görünmeli (hidrasyondan sonra).

---

## 14. HTML hafifletme ve metin/HTML oranı

### Neden

Semrush Site Audit görünür metnin HTML boyutuna oranı %10'un altında kalan sayfaları "düşük metin/HTML oranı" diye uyarır. Uyarı tek başına sıralama etkeni değildir, ama aynı ölçüm sayfaların gereksiz ağır olduğunu gösterir. Next.js sitelerinde tipik nedenler:

- Her sayfa aynı üst bilgi ve altbilgiyi taşır; uzun bir Tailwind sınıf listesi sayfada onlarca kez tekrarlanabilir.
- Next.js sunucu bileşenlerini **iki kez** yazar: bir kez HTML olarak, bir kez de sayfa verisi (RSC payload) olarak `<script>` içinde. Sunucu bileşenindeki her sınıf, her ikon ve her JSON-LD iki kez iner.
- Her ikonun SVG yolları çizildiği her yerde (sayfa başına onlarca, bazen yüzlerce ikon) ve RSC verisinde tekrar yazılır.
- Tam Organization JSON-LD'si her sayfada birkaç KB tutar (bölüm 6).
- `/blog` listesi bütün yazıların tam verisini sayfa verisinde taşır.

### Nasıl

İşi iki adımda yapmak güvenlidir: önce büyük kazançlar, sonra küçük ve ayrı ayrı geri alınabilir değişiklikler.

**Birinci adım: büyük kazançlar**

| Teknik | Ayrıntı |
|---|---|
| Kısa sınıf adları | `app/compact.css`: çok tekrar eden Tailwind listeleri `@layer components` içinde `@apply` ile tek sınıfa toplanır. Önekler bileşene göre seçilebilir: `nb-` üst bilgi, `ft-` altbilgi, `ui-` ortak düğme/kart, `ph-` iç sayfa girişi, `pc-` kapanış bandı, `fq-` soru listeleri, `hp-` sayfa altı yazılar, `pg-` iç sayfa başlıkları, `ls-` logo şeridi, `bl-` blog kartları, `tp-` şablonlar, `ig-` entegrasyon çipleri, `fy-` fiyat tablosu. Her kısa sınıf yerini aldığı listenin **birebir** karşılığıdır; components katmanında olduğu için yanına yazılan bir utility yine kazanır. |
| İkon varsayılanları | lucide'in her ikona yazdığı `fill="none" stroke="currentColor" stroke-width="2" …` öznitelikleri `globals.css`'te tek kurala taşınır. |
| Sosyal ağ glifleri | WhatsApp, Instagram gibi glifler `<use href>` ile tek dosyadan çizilir: `public/icons/glyphs-v1.svg` (`lib/glyphs.ts`). Kök layout'ta bir kez çizilen gizli SVG de bir seçenektir ama her sayfanın HTML'ine girer. |
| JSON-LD | Organization RSC verisinde tekrar etmez (istemci bileşeni, bölüm 6). |
| Blog listesi | Listeye yalnız kartın gösterdiği alanlar gider. |

**İkinci adım: ince işler**

| Teknik | Ayrıntı |
|---|---|
| İkon sprite'ı | `scripts/icon-sprite.mjs` her derlemeden önce çalışır (`"build": "node scripts/icon-sprite.mjs && next build"`): kullanılan bütün lucide ikonlarını `public/icons/lucide-<içerik özeti>.svg` dosyasına yazar; ikonlar `<use href="/icons/lucide-<özet>.svg#ad">` ile çizilir. Dosya adı içerikten türediği için bir yıl `immutable` önbelleklenir (`next.config.mjs` `headers`); eski dosyalar silinmez, deploy öncesi önbelleğe girmiş sayfalar onlara bakabilir. |
| Tek istemci modülü | Üst bilgi, altbilgi ve site geneli istemci parçaları tek `SiteChrome` modülünde (`components/site-chrome.tsx`). |
| Küçük kök 404 | `app/not-found.tsx` hiçbir dile düşmeyen adresler için sade bir sayfa; site düzenini yüklemez. |
| Dekoratif altbilgi yazısı | Altbilgideki büyük marka yazısı (metin değeri olmayan süs) hidrasyondan sonra çizilir. |
| Sayfa grubuna özel kısa sınıflar | `app/compact-home.css`, `app/compact-shared.css`. |
| CSS maskeli tikler | Fiyat tablosundaki tikler ve liste işaretleri SVG yerine CSS `mask` ile (`fy-yes`, `fy-no`, `fy-li`). |
| Fiyat sayfası | Kampanya süsleri ve büyük özellik katalogları fiyat sayfasının HTML'ini birkaç katına çıkarabilir. Süsleri hidrasyondan sonra çizin; katalog verisini sunucuda hazırlayıp istemci bileşeninde çizin. |
| İkon `viewBox`'ı | `<symbol>` içinde; çizilen ikonda `svg.lucide { aspect-ratio: 1 }`. |
| Kopyala düğmeleri | Şablon metnini prop olarak ikinci kez taşımaz, karttaki metni okur. |
| Gerçek içerik ekleme | Bir kısım sayfa yalnız hafifletmeyle eşiği geçemez. Bunlara dolgu değil gerçek bilgi eklenir: diğer dillerde çevrilmeden kalmış bölümler çevrilir, rehber ve araç sayfalarına yeni paragraf bölümleri yazılır, vaka sayfalarına "kullanılan özellik nasıl çalışır" ve sektör bölümleri eklenir. |

**Doğrulama yöntemi (her iki adımda da):**

1. Ana dal ve değişiklik dalı aynı blog verisiyle yerelde derlenir.
2. Bütün sayfalarda (ör. site haritasındaki her adres) şu alanlar karşılaştırılır ve **fark 0** olmalıdır: başlık, meta açıklama, canonical, hreflang, robots, JSON-LD, H1-H3, görsel alt metinleri, bağlantılar (adres + metin), görünen metin.
3. Görsel eşitlik: her sayfa tipinden en az bir örnekte, masaüstü ve mobil genişlikte (ör. 1280 ve 390 px) her elemanın hesaplanmış stili ve kutu ölçüleri karşılaştırılır; gerçek fark 0 olmalıdır. Altbilgi gibi ortak parçalar piksel piksel aynı kalmalıdır.
4. Zararsız farklar not edilir: React `useId` değerleri, logo `width/height` öznitelikleri, animasyon zamanlaması.

**Ölçülecekler (önce ve sonra):**

| Ölçüm | Nasıl |
|---|---|
| Bütün sayfaların toplam HTML'i | Yerel derlemede site haritasındaki her adresin HTML boyutu toplanır |
| Ortalama metin oranı | Aynı sayfalarda görünen metin / HTML (aşağıdaki kaba ölçüm ya da denetim aracı) |
| Ana sayfa ve `/blog` HTML boyutu | Tek tek, KB olarak |
| Canlıda örnek sayfalar | Her sayfa tipinden birkaç adres, toplam boyut |
| Denetim aracındaki uyarı sayısı | Semrush Site Audit > "Low text to HTML ratio" |
| Eşiği geçen sayfa sayısı | Aynı rapordan; her değişiklik turundan sonra |

**Kalan uyarılar:** hafifletmeden sonra da eşiği geçemeyen sayfaların uyarısını bırakmak meşru bir karardır; oranın Google sıralamasına doğrudan etkisi yoktur. Bu sayfalar genelde içeriği doğası gereği kısa ya da düzeni ağır sayfalardır: iade politikası, iletişim, kurumsal, satış, kurulum anlatımı, müşteriler ve blog listesi. Bunlara dolgu metin eklemeyin; kararı tarihiyle kanıt defterine yazın.

**İleride kod yazarken (dikkat edilecekler):**

- Görsel süs için kart yerine düz paragraf ve başlık yeterliyse kart açmayın.
- Kampanya süsleri (yılbaşı, indirim bandı) gibi metni olmayan büyük bileşenleri hidrasyondan sonra çizin; sunucu HTML'ine girmesinler.
- React `key` değerini uzun metinden üretmeyin; key RSC verisinde de yazılır. Kısa kimlik kullanın.
- Büyük sabit metin dizilerini (`"use client"` dosyasında) istemci bileşenine prop olarak geçirmeyin; prop RSC verisine yazılır. Sabiti istemci modülünün içinde tanımlayın.
- Bir bileşenin alt elemanlarındaki varyant sınıfları (`hover:`, `md:`) kısaltılırken birebir eşlik korunmalı; emin değilseniz kısaltmayın.
- SVG'den `viewBox` kaldırırsanız oranı korumak için `aspect-ratio: 1` verin.
- `experimental.inlineCss` her sitede kazanç getirmez; bazı sitelerde HTML'i büyütüp ölçümleri kötüleştirir. Açmadan önce ve sonra ölçün.
- Cloudflare'in eklediği bot betiği sizin kontrolünüzde değildir (bölüm 4).

### Nerede

`app/compact.css`, `app/compact-home.css`, `app/compact-shared.css`, `app/globals.css`, `scripts/icon-sprite.mjs`, `components/icons/`, `lib/glyphs.ts`, `public/icons/`, `components/site-chrome.tsx`, `components/seo/site-json-ld.tsx`, `app/not-found.tsx`, `components/footer.tsx`.

### Doğrulama

```bash
# Bir sayfanın HTML boyutu ve kabaca görünür metin oranı
u="https://<ALAN_ADI>/"
html=$(curl -s -A "Mozilla/5.0" "$u"); total=$(printf '%s' "$html" | wc -c)
text=$(printf '%s' "$html" | sed -E 's/<script[^>]*>.*<\/script>//g; s/<style[^>]*>.*<\/style>//g; s/<[^>]+>/ /g' | tr -s ' \n' ' ' | wc -c)
echo "HTML: $total bayt, metin: $text bayt, oran: $(( text * 100 / total ))%"
```

Bu kaba bir ölçümdür (betikleri tek satırda yakalar); kesin sonuç için Semrush Site Audit > "Low text to HTML ratio". Değişiklik öncesi ve sonrası için yukarıdaki dört adımlı karşılaştırma yöntemi kullanılır; araç olarak Playwright ile sayfa sayfa `getComputedStyle` + `getBoundingClientRect` toplanıp karşılaştırılabilir.

---

## 15. Performans

### Neden

| Belirti | Sık görülen neden |
|---|---|
| Lighthouse performans puanı düşük | Erken yüklenen betikler; sohbet (web chat) bileşeninin her sayfada açılışta yüklenmesi |
| Alt sayfalarda LCP geç | Giriş başlığı (H1) animasyon kütüphanesiyle (ör. framer-motion) `opacity: 0`'dan başlar; JavaScript gelene kadar görünmez |
| Mobil Speed Index yüksek | Ses ya da video örnekleri `preload="metadata"` ile süre okumak için büyük bir dosyayı baştan sona indirir (dosyanın dizini, yani m4a/mp4'teki `moov` kutusu, dosyanın sonundadır) |

### Nasıl

| İş | Ayrıntı | Dosya |
|---|---|---|
| Web chat erteleme | Ziyaretçinin ilk etkileşiminde (dokunma, tuş, kaydırma) ya da `load` olayından birkaç saniye (ör. 8 sn) sonra yüklenir. Üçüncü taraf sohbet bileşenleri onlarca istek ve yüzlerce KB tutabilir; sayfa transferinin büyük bir payı olabilir. Süre `load`'dan sayılır: yavaş telefonda sayfa sabit süreden uzun sürer. | `components/deferred-webchat.tsx` |
| Analitik betikleri | Google Analytics `strategy="lazyOnload"`. | `components/site-chrome.tsx` |
| H1 animasyonu | Animasyon kütüphanesi yerine CSS animasyonu; HTML'de metin baştan görünür. | `components/page/primitives.tsx` |
| Gecikmeli hidrasyon | İlk ekranın altındaki bölümlerin HTML'i sayfada durur (botlar okur), JavaScript'i ilk etkileşimde ya da yüklemeden birkaç saniye (ör. 4 sn) sonra istenir. Çok kısa bir gecikme (ör. 1 sn) bütün bölümlerin hidrasyonunu yavaş telefonda yüklemenin ortasına denk getirip Speed Index'i bozabilir. | `components/lazy-hydrate.tsx` |
| Medya süreleri derlemede | Sayfadaki ses ya da video örneklerinin süresi bir betikle önceden okunup JSON'a yazılır; tarayıcı dosyayı indirmez. Betik `--faststart` (ffmpeg `-movflags +faststart`) ile m4a dizinini dosyanın başına da taşır. | `scripts/audio-durations.mjs`, `lib/content/audio-durations.json` |
| Görseller | `next/image`, `formats: ["image/avif", "image/webp"]`; CMS'in büyük PNG'leri küçük WebP/AVIF'e dönüşür (`remotePatterns` ile CMS deposu). | `next.config.mjs` |
| Fontlar | `next/font`, `latin-ext` alt kümesi, `display: swap`. Arapça gibi ek bir alfabenin fontu `preload: false` ve yalnız `html[lang="ar"]` altında kullanılır; diğer dillerin sayfaları indirmez. | `app/[locale]/layout.tsx` |
| Favicon | Büyük dosya yerine 192 px. | `public/logo/` |
| Statik dosya önbelleği | İçerik özetli ikon dosyaları bir yıl `immutable`. | `next.config.mjs` |
| Ölçmeden açılmaması gereken | `experimental.inlineCss`: bazı sitelerde ölçümleri kötüleştirir. | |

**Ne kaydedilir:** her performans değişikliğinden önce ve sonra Lighthouse mobil 5 ölçümün medyanı (performans puanı, Speed Index, FCP, TBT, sayfa ağırlığı, istek sayısı), ayrıca yerel ve canlı ölçüm ayrı ayrı. Sonuçlar tarihle birlikte kanıt defterine yazılır ([09](09-kanit-defteri-ve-raporlama.md)).

### Nerede

Yukarıdaki tablodaki dosyalar. Ayrıntılı notları sitenizin belgelerinde tutun (hangi değişiklik, hangi ölçüm, hangi sonuç).

### Doğrulama

```bash
# Lighthouse mobil, 5 kez, medyanı alın (Chrome kurulu olmalı)
for i in 1 2 3 4 5; do
  npx lighthouse "https://<ALAN_ADI>/" --only-categories=performance --form-factor=mobile --quiet \
    --chrome-flags="--headless=new" --output=json --output-path=./lh-$i.json
done
node -e 'const r=[1,2,3,4,5].map(i=>require("./lh-"+i+".json").audits["speed-index"].numericValue/1000).sort((a,b)=>a-b);console.log("SI medyan:",r[2].toFixed(2),"sn")'
```

- Tek Lighthouse ölçümüne güvenmeyin; aynı sayfada iki ölçüm arasında 1-2 sn fark olabilir. En az 5 ölçümün medyanı.
- Search Console > Core Web Vitals (gerçek kullanıcı verisi, 28 günlük) asıl ölçüttür; Lighthouse laboratuvar ölçümüdür.
- Değişiklik sonrası ağ sekmesinde ilk yüklemede web chat isteklerinin olmadığını görün.

---

## 16. HTTPS, HSTS ve güvenlik başlıkları

### Neden

Next.js varsayılan olarak bu güvenlik başlıklarını göndermez (üstüne `X-Powered-By` gönderir). Bazı SEO denetim araçları ve güvenlik puanlama siteleri bunu düşük puanla gösterir; daha önemlisi, HSTS olmadan ilk istek HTTP'ye düşebilir.

### Nasıl

Başlıkları bilerek küçük tutun ki hiçbir şey bozulmasın:

| Başlık | Değer | Not |
|---|---|---|
| `Strict-Transport-Security` | `max-age=31536000` | `includeSubDomains` ve `preload` yok: bütün alt alan adlarının yalnız HTTPS olduğu doğrulanmadan eklenmez (preload listesinden çıkmak aylar sürer). |
| `Content-Security-Policy` | Yalnız `frame-ancestors 'self' <izinli rapor araçları>` | Tıklama hırsızlığına karşı. Sayfayı çerçeve içinde açan analitik araçlarının (ısı haritası, oturum kaydı) alan adları listelenir; listelenmeyen araç çalışmaz. `X-Frame-Options` kullanılmaz, birden fazla kaynak yazamaz. Betik/stil yönergeleri ancak `Report-Only` denemesinden sonra eklenebilir. |
| `X-Content-Type-Options` | `nosniff` | |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | |
| `Permissions-Policy` | `camera=(), geolocation=(), microphone=(self "https://<WEB_CHAT_ALAN_ADI>"), browsing-topics=()` | Kullanılan izinleri açık bırakın, diğerlerini kapatın (örnekte mikrofon yalnız sohbet bileşeni için açık) |
| `X-Powered-By` | Gönderilmez | `poweredByHeader: false` |

HSTS'yi birden fazla katmanda verebilirsiniz: CDN (Cloudflare > SSL/TLS > Edge Certificates; ör. 12 ay, `includeSubDomains` ve `preload` kapalı), uygulama önündeki ters vekil sunucu ve `next.config.mjs`. Değerler birbiriyle aynı olmalıdır. Cloudflare'de "Always Use HTTPS" açık olmalıdır.

### Nerede

`next.config.mjs` (`SECURITY_HEADERS`, `headers()`), Cloudflare > SSL/TLS > Edge Certificates.

### Doğrulama

```bash
curl -sI "https://<ALAN_ADI>/" | grep -iE 'strict-transport|content-security|x-content-type|referrer-policy|permissions-policy|x-powered-by'
curl -sI "http://<ALAN_ADI>/" | grep -iE '^HTTP|^location'     # 301 → https://
```

securityheaders.com raporunda bu başlıklar görünmeli; eksik CSP yönergeleri için düşük not beklenir ve bilinçlidir.

---

## 17. www ve tek alan adı

### Neden

`www.<ALAN_ADI>` ve `<ALAN_ADI>` ikisi de 200 dönerse aynı içerik iki adreste dizine girer.

### Nasıl

Cloudflare'de `www` → çıplak alan adı **301** (Rules > Redirect Rules ya da Page Rules; yol ve sorgu korunur). Canonical, site haritası ve bütün şema adresleri çıplak alan adını kullanır (`metadataBase`, `SITE.url`). Tersini (çıplak → `www`) seçerseniz her yerde onu kullanın; önemli olan tek adres olmasıdır.

### Doğrulama

```bash
curl -sI "https://www.<ALAN_ADI>/fiyatlandirma?x=1" | grep -iE '^HTTP|^location'   # 301 → "https://<ALAN_ADI>/fiyatlandirma?x=1"
```

---

## 18. Dizine girmemesi gerekenler (noindex)

### Neden

- Giriş gerektiren panel ve portal adresleri Bing ve Google'da görünebilir; özellikle Bing eski panel adreslerini ve test ortamlarını uzun süre dizinde tutabilir.
- Test (pre-prod) ortamı canlının kopyasıdır; dizine girerse yinelenen içerik olur ve yarım işler arama sonucunda görünür.

### Nasıl

| Ne | Nasıl |
|---|---|
| Panel/portal (`<PANEL_ALAN_ADI>`) | Ters vekil sunucuda her yanıta `X-Robots-Tag: noindex, nofollow` |
| Test sitesi (`<PREPROD_ALAN_ADI>`), test API'si, geçici test alan adları | Aynı başlık |
| Sitedeki 404 sayfaları | `app/[locale]/not-found.tsx` metadata'sında `robots: { index: false }` |
| Boş blog dili | O dilde yazı yoksa liste `noindex` ve haritada yok |
| `/api/` | robots.txt `Disallow` (sayfa değil, uç nokta) |

Kurallar:

- `noindex` olan sayfaya robots.txt ile `Disallow` verilmez; bot sayfayı okuyamazsa `noindex`'i de göremez.
- `noindex` olan sayfa site haritasına ve hreflang'e girmez.
- Ters vekilde başlık yazarken başlığın uygulamanın kendi başlığını ezmesi ya da yanıt gönderildikten sonra eklenmesi (sunucu yazılımına göre "defer" seçeneği) kontrol edilir; ekleyip curl ile doğrulamadan geçmeyin.
- Zaten dizine girmiş panel adresleri `noindex` görünce kendiliğinden düşer; acele varsa Search Console > Kaldırmalar ile geçici kaldırma istenir.

### Doğrulama

```bash
curl -sI "https://<PANEL_ALAN_ADI>/" | grep -i x-robots-tag              # noindex, nofollow
curl -sI "https://<PREPROD_ALAN_ADI>/" | grep -i x-robots-tag            # noindex, nofollow
curl -s "https://<ALAN_ADI>/olmayan-bir-adres" | grep -o '<meta name="robots"[^>]*>'   # noindex
```

Google'da `site:<PANEL_ALAN_ADI>` ve `site:<PREPROD_ALAN_ADI>` zamanla 0 sonuca inmeli.

---

## 19. ISR önbellek süreleri ve iki tuzak

### Neden

Sayfalar her istekte yeniden üretilirse CMS ve API yavaşladığında site de yavaşlar; hiç yenilenmezse yeni yazı ve fiyat görünmez. ISR (Incremental Static Regeneration) sayfayı önbellekten verir, süre dolunca arka planda yeniler.

### Nasıl

| Sayfa/dosya | `revalidate` | Neden |
|---|---|---|
| Ana sayfa, fiyat sayfası, çözüm sayfaları, pillar, fiyat rehberi | 300 sn | Fiyat ve son yazılar ürün API'sinden/CMS'ten |
| `/blog` ve blog yazısı | 300 sn | Yeni yazı 5 dakikada görünür |
| `sitemap.xml`, `robots.txt`, `llms.txt`, `feed.xml` | 3600 sn | Sık değişmez; Cloudflare'in uzun süre tutmasını da önler |
| Diğer içerik sayfaları | Statik (derlemede) | İçerik kodda |

- Blog yazısı rotasında `export function generateStaticParams() { return [] }`: derlemede hiçbir yazı üretilmez, ilk istekte üretilip önbelleğe alınır. Bu fonksiyon yoksa rota tamamen dinamik olabilir ve her yazı `Cache-Control: private, no-store` ile gider.
- Fiyat değişikliğinde 300 sn beklenmez: ürün tarafındaki kanca `revalidatePath` ile ilgili sayfaları hemen yeniler (bölüm 22).

**Tuzak 1: yayından önce istenen adres "Sayfa bulunamadı" olarak önbelleğe girer.** Yazı CMS'te yayınlanmadan önce adresine istek atılırsa (kontrol betiği, önizleme, IndexNow'a erken gönderim) sayfa `notFound()` döner ve 404 metadata'sı (`<title>Sayfa bulunamadı</title>`, `robots: noindex`) o adres için önbelleğe girer. ISR süresi (ör. 300 sn) dolunca kendiliğinden düzelir. Önlem: yazı yayınlandıktan **en az 5 dakika sonra** başlık ve robots etiketi kontrol edilir; yayından önce adres istenmez. Arama motoru tam o pencerede gelirse `noindex` görür; Search Console'da "noindex ile hariç tutuldu" görünürse yeniden tarama istenir.

**Tuzak 2: Next veri önbelleği zaman aşımını yutar.** Next, `fetch`'i yamar ve ISR yenilemesi sırasında bayat veri önbelleği girdisini yenilerken isteğin `AbortSignal`'ini düşürebilir. Sonuç: takılan tek bir CMS isteği zaman aşımına uğramaz ve sayfa (ör. `/blog`) eski içerikte donar. Çözüm: CMS ve fiyat API'si çağrıları Next'in yamalamadığı orijinal `fetch` ile yapılır ve her çağrıya yeni bir zaman aşımı sinyali verilir:

```ts
// lib/blog.ts
const TIMEOUT_MS = Number(process.env.BLOG_TIMEOUT_MS) || 4000
type PatchedFetch = typeof fetch & { _nextOriginalFetch?: typeof fetch }

export function cmsFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const baseFetch = (globalThis.fetch as PatchedFetch)._nextOriginalFetch ?? globalThis.fetch
  return baseFetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) })
}
```

`_nextOriginalFetch` Next'in iç alanıdır; Next sürümü yükseltilince hâlâ var olduğu kontrol edilmelidir (yoksa kod normal `fetch`'e düşer ve sorun geri gelebilir). Önbellekleme sayfa düzeyindeki ISR ile yapılır.

### Nerede

`export const revalidate` satırları: `app/[locale]/page.tsx`, `app/[locale]/fiyatlandirma/page.tsx`, `app/[locale]/cozumler/[slug]/page.tsx`, `app/[locale]/<pillar>/page.tsx`, `app/[locale]/rehber/<fiyat-rehberi>/page.tsx`, `app/[locale]/blog/page.tsx`, `app/[locale]/blog/[slug]/page.tsx`, `app/sitemap.ts`, `app/robots.txt/route.ts`, `app/llms.txt/route.ts`, `app/feed.xml/route.ts`. CMS isteği `lib/blog.ts`, fiyat isteği `lib/live-pricing.ts`.

### Doğrulama

```bash
curl -sI "https://<ALAN_ADI>/blog/<SLUG>" | grep -iE 'cache-control|x-nextjs-cache'   # s-maxage=300…, HIT/STALE; "private, no-store" OLMAMALI
# Yayından 5+ dakika sonra
curl -s "https://<ALAN_ADI>/blog/<YENI_SLUG>" | grep -oE '<title>[^<]*|<meta name="robots"[^>]*>'
```

---

## 20. Okunabilirlik

### Neden

Site denetim araçları (ör. Semrush Site Audit) düşük okunabilirlik ve çok uzun paragraflar için "içerik optimizasyonu gerekiyor" uyarısı verir. Otomatik üretilen İngilizce yazılarda Flesch puanı çok düşük çıkabilir (30'un altı "çok zor" sayılır); elle yazılmış sade İngilizce metinler genelde 50-70 aralığındadır. Kısa cümleli, sade metin hem okurlar hem de yapay zekâ özetleri için daha kolay alıntılanır.

### Nasıl

- Ölçüt: Flesch Reading Ease (`textstat` Python kütüphanesi), İngilizce metin için hedef **en az 50**. Flesch formülü İngilizce için geliştirildi; Türkçe metinlere doğrudan uygulamayın (Türkçe için Ateşman gibi uyarlanmış formüller vardır).
- Düşük puanlı yazıların gövdesi yeniden yazılır. Yayın tarihleri korunur; CMS'teki önceki hâller yedeklenir.
- Yeniden yazımı bir doğrulama betiği denetler. Korunması gerekenler: bağlantı adresleri ve bağlantı metinleri, kimliği olan başlıklar, görseller, dipnotlar, SSS ve tablo yapısı. Engellenenler: aslında olmayan bir sayı, yasak ürün iddiası (bölüm 21).
- "Paragraflar çok uzun" uyarısında çoğu zaman paragrafları kelime değiştirmeden bölmek yeterlidir.
- Yasal metinler (gizlilik, şartlar) sade dille yeniden yazılacaksa aslına sadık kalınır ve hukuk onayı alınır; puanı 50'ye zorlamak gerekmez.
- Önce ve sonra puanlar ile denetim aracındaki uyarı sayısı kanıt defterine yazılır.

### Doğrulama

```bash
pip install textstat
python3 -c 'import sys, textstat; t=open(sys.argv[1]).read(); print(textstat.flesch_reading_ease(t))' yazi.txt
```

---

## 21. Güvenlik ve iddia kuralları (sayfa metni)

### Neden

Yapay zekâ asistanları güvenlik sayfasındaki ifadeleri olduğu gibi alıntılar. Doğrulanamayan bir iddia (sertifika, sunucu konumu, uçtan uca şifreleme) hem hukuki risk hem de asistanın yanlış bilgi yaymasıdır. Otomatik içerik üreten CMS'lerin yazdığı yazılarda da bu tür iddialar sık görülür.

### Nasıl

| Yazılmaz (şirket onaylamadıysa) | Yerine |
|---|---|
| Sunucu konumu (şehir, ülke, veri merkezi adı) | "Kurumsal kurulumda kendi sunucularınızda" gibi doğrulanabilir ifade |
| Yapay zekâ sağlayıcı adları | Genel tanım: "büyük dil modelleri ve <ürününüzün kullandığı model türleri>"; kurum içi kurulum varsa "yerel modeller" |
| "Uçtan uca şifreleme" | "Aktarımda ve depolamada şifreleme" (gerçekten öyleyse) |
| Sahip olunmayan sertifikalar (ISO 27001, SOC 2…) | Hiçbir şey; yalnız sahip olunan belge yazılır |
| Güvenlik sayfasında çalışma süresi (uptime) oranı | Yazılmaz |
| Entegrasyon altyapısının sağlayıcı adı | Yalnız kullanıcının gördüğü entegrasyon adları |
| Rakip hakkında olumsuz iddia | Hiçbir yerde (bölüm 23) |

- `lib/blog-claims.ts`: otomatik içerik üreten bir CMS, ürünün yapmadığı iddiaları yazabilir (ör. "uçtan uca şifreleme", ürünün desteklemediği kanallar ya da özellikler, "sınırsız kullanıcı", sahip olunmayan ISO 27001 belgesi, AES-256 gibi doğrulanmamış teknik ayrıntılar, "bağımsız güvenlik testleri", yedek veri merkezi). Düzeltici her kuralda yalnız iddiayı değiştirir, cümlenin geri kalanına dokunmaz. Yazı gövdesine, meta açıklamaya, şemadaki açıklamaya, RSS'e ve ana sayfadaki son yazı özetlerine uygulanır. Doğrunun kaynağı güvenlik sayfasının ifadesidir. Kalıcı çözüm eski yazıları CMS'te düzeltmektir; düzeltici, CMS şablonu bu ifadeleri yazmayı bırakana kadar emniyet ağıdır.
- Yayından önce taslakları denetlemek için bu repodaki `betikler/check-claims.mjs` ve `sablonlar/IDDIALAR-sablonu.md` kullanılabilir ([06](06-blog-uretim-hatti.md)).
- Bu kurallar llms.txt'nin güvenlik bölümünde ve karşılaştırma sayfalarında da geçerlidir.

### Doğrulama

```bash
for w in "uçtan uca" "end-to-end" "ISO 27001" "SOC 2" "uptime" "%99"; do
  printf '%-12s %s\n' "$w" "$(curl -s "https://<ALAN_ADI>/guvenlik" | grep -oi "$w" | wc -l)"
done
```

Her biri 0 olmalı (sahip olunan bir belge varsa o hariç). Aynı taramayı bütün site haritası için de çalıştırın.

---

## 22. Fiyatlar tek kaynaktan (ürün API'si → Redis → site)

### Neden

Fiyatlar sitede elle yazılırsa ürün tarafında paket değişince site, llms.txt ve şema eski fiyatı göstermeye devam eder. Yapay zekâ asistanları eski fiyatı alıntılar.

### Nasıl

```
Ürünün yönetim panelinde paket kaydedilir
  → <URUN_API> kancası: POST https://<ALAN_ADI>/api/pricing/refresh   (başlık: x-pricing-hook-secret)
      → site, <URUN_API>'nin herkese açık paket ucunu okur (ör. GET /api/public/packages, 4 sn zaman aşımı)
      → Redis'e yazar (ör. anahtar site:pricing:packages)
      → revalidatePath: ana sayfa, fiyat sayfası, llms.txt
Sayfa üretilirken: Redis'teki kopya (1 sn zaman aşımı) → yoksa API bir kez → o da yoksa koddaki statik planlar
```

- Kanca sırrı `timingSafeEqual` ile karşılaştırılır; sır boşsa her istek reddedilir.
- API okunamazsa kanca 502 döner, Redis'teki kopyaya dokunulmaz; site son fiyatı göstermeye devam eder.
- Redis 1 saniyede cevap vermezse vazgeçilir (Docker imajı derlenirken Redis yoktur; istemci sonsuza kadar denemesin).
- Para birimi dile göre seçilebilir (örnek: varsayılan dilde yerel para birimi, diğer dillerde USD). KDV dahil ya da hariç olduğu açıkça yazılır.
- Fiyat sayfası ve fiyat gösteren çözüm sayfaları `revalidate = 300`; kanca çalışmazsa en geç 5 dakikada güncellenir.

Ortam değişkenleri (değerleri asla belgeye ya da depoya yazılmaz):

| Taraf | Değişken | Anlamı |
|---|---|---|
| Site | `PRICING_HOOK_SECRET` | Kanca sırrı |
| Site | `PRICING_API_URL` | Paketlerin okunduğu API kökü |
| Site | `REDIS_URL` | Redis bağlantısı |
| Ürün API'si | `PRICING_HOOK_URLS` | Kancanın çağıracağı site adresleri |
| Ürün API'si | `PRICING_HOOK_SECRET` | Sitedeki `PRICING_HOOK_SECRET` ile aynı |

### Nerede

`lib/live-pricing.ts`, `lib/redis.ts`, `app/api/pricing/refresh/route.ts`, `components/home/json-ld.tsx` (şemadaki `Offer`'lar), `app/llms.txt/route.ts`.

### Doğrulama

```bash
# Kanca sırsız çağrılınca 401
curl -s -o /dev/null -w '%{http_code}\n' -X POST "https://<ALAN_ADI>/api/pricing/refresh"
# Fiyat ürün tarafıyla aynı mı (sayfa, llms.txt, şema)
curl -s "https://<ALAN_ADI>/fiyatlandirma" | grep -o '<PAKET_FIYATI>' | head -1
curl -s "https://<ALAN_ADI>/llms.txt" | grep '<PAKET_ADI>'
curl -s "https://<ALAN_ADI>/fiyatlandirma" | grep -o '"price":"[^"]*"' | sort -u
```

Ürün tarafında test amaçlı fiyat değiştirmek canlıyı etkiler; bunu yalnız yetkili kişi onayla yapar.

---

## 23. Karşılaştırma ve alternatif sayfaları

### Neden

"X vs Y", "X alternatifleri" ve "en iyi …" sorguları satın almaya yakın aramalardır ve yapay zekâ asistanları bu sorulara cevap verirken karşılaştırma tablolarını alıntılar. Hedefleri anahtar kelime aracından seçin (ör. iki platformun "vs" sorgusu, "<firma> alternatives", "best <kategori>"; hacmi olan ve zorluğu düşük sorgular önce). Yerel dilde "alternatifleri" sorgularının ölçülebilir hacmi olmayabilir; o dildeki sayfa yine de yerel alıcılar ve yapay zekâ cevapları için anlamlı olabilir.

### Nasıl

**Kurallar:**

1. Diğer firmalar hakkında **yalnız kendi sitelerinde ve belgelerinde yazanlar**. Sloganları tırnak içinde, geri kalanı kendi cümlenizle.
2. **Olumsuz iddia yok.** Bir sitede bir özellik ya da dil geçmiyorsa "yok" yazılmaz, o hücre boş ya da "sitede belirtilmemiş" kalır. Bir firmanın iki sayfası çelişiyorsa yalnız ikisinin de desteklediği kısım kullanılır.
3. **Kaynaklar sayfada düz metin** olarak listelenir, firma adlarına bağlantı verilmez.
4. Kendi ürününüz için yalnız sitede zaten yayında olan iddialar (bölüm 21 kurallarıyla).
5. **Okuma tarihi** sayfada yazar (`CHECKED_ON`: "<GG Ay YYYY>"); her sayfanın altında bir açıklama metni (`compareDisclosure`) "bilgiler firmaların kendi sitelerinden şu tarihte okundu" der. Bir bilgiyi değiştirmeden önce site yeniden okunur; yeniden okuma için bir tarih planlanır (ör. üç ayda bir).
6. **FAQPage şeması yok** (SSS yalnız sayfada).
7. Yalnız talebi olan dillerde (ör. `tr` ve `en`, `PARTLY_TRANSLATED`).

**Veri yapısı** (`lib/content/comparisons.ts`):

| Ad | İçerik |
|---|---|
| `VENDORS` | Firma başına: kimlik, ad, site adresi (yalnız yapılandırılmış veri için; sayfada bağlantı yok), okunan sayfalar (`sources`, sayfada düz metin), dil başına (`tr`/`en`) kısa tanım, kime uygun ve ölçüt başına bilgi |
| `ROWS` | Ölçütlerin etiketleri (ör. kitle, kurulum, temel özellikler, diller, fiyatlandırma modeli, başlangıç fiyatı, entegrasyonlar, veri ve gizlilik) |
| `ROWS_BY_TYPE` | Sayfa tipine göre (ör. genel platform karşılaştırması, belirli bir kullanım senaryosu listesi) hangi ölçütlerin gösterileceği |
| `COMPARISONS` | Sayfa başına: slug, başlık, giriş, hangi firmalar, tip (vs / alternatifler / liste), okuma tarihi |
| `CHECKED_ON` | Varsayılan okuma tarihi (sayfa kendi tarihini taşıyabilir) |
| `compareDisclosure(lang, checkedOn)` | Açıklama metni |

Örnek (uydurma firmalarla):

```ts
// lib/content/comparisons.ts (kısaltılmış)
export const CHECKED_ON = "<GG Ay YYYY>"

export const VENDORS = {
  "firma-a": {
    name: "Firma A",
    site: "https://firma-a.example",                 // yalnız yapılandırılmış veri; sayfada bağlantı yok
    sources: ["firma-a.example/pricing", "firma-a.example/features"],   // sayfada düz metin
    tr: { summary: "<Kendi sitesindeki tanımın özeti>", fit: "<Kime uygun>", cells: { pricing: "<Sitede yazan>", languages: "" } },
    en: { summary: "<Summary from their own site>", fit: "<Best for>", cells: { pricing: "<As stated>", languages: "" } },
  },
  "firma-b": { /* aynı yapı */ },
  "firma-c": { /* aynı yapı */ },
} as const
// Boş hücre "sitede belirtilmemiş" olarak çizilir; "yok" yazılmaz.

export const COMPARISONS = [
  { slug: "firma-a-alternatifleri", type: "alternatives", vendors: ["firma-a", "firma-b", "firma-c"], checkedOn: CHECKED_ON },
  { slug: "firma-a-vs-firma-b", type: "vs", vendors: ["firma-a", "firma-b"], checkedOn: CHECKED_ON },
]
```

Sayfa: `app/[locale]/karsilastirma/[slug]/page.tsx`; liste `app/[locale]/karsilastirma/page.tsx`. URL biçimi `/karsilastirma/<FIRMA>-alternatifleri`, `/karsilastirma/<A>-vs-<B>`.

### Doğrulama

- Her firma için kaynak adreslerini tarayıcıda açıp tablodaki her hücreyi kaynakla eşleştirin (okuma tarihinde).
- `curl -s https://<ALAN_ADI>/karsilastirma/<SLUG> | grep -c '"FAQPage"'` → 0.
- Sayfada firma adlarına giden `<a>` yok: `curl -s … | grep -oE 'href="https?://[^"]+' | grep -v '<ALAN_ADI>'` yalnız kendi sosyal hesaplarınızı göstermeli.

---

## 24. Ücretsiz araçlar ve şablon sayfaları (`/araclar`)

### Neden

Ürünle doğrudan ilgili hesaplayıcı, dönüştürücü ve şablon sorguları (örnek site için "KDV hesaplama", "fatura şablonu", "stok sayım çizelgesi") çoğu zaman zorluğu düşük ve kayıt gerektirmeden fayda verilebilen aramalardır. Araç sayfaları doğal bağlantı alır ve ürüne geçiş noktasıdır.

### Nasıl

- Yapı `lib/content/tools/`: `TOOLS_PATH = "/araclar"`, `TEMPLATE_PAGES` (şablon sayfaları, tek dinamik rota `app/[locale]/araclar/[slug]`), `STANDALONE_TOOLS` (kendi klasörü olan hesaplayıcılar ve dönüştürücüler), `TOOL_CARDS` (liste kartları), `TOOL_GROUPS` (liste sayfasında bölümler; her bölümün kısa girişi ve ilgili ürün sayfasına bağlantısı).
- Yalnız varsayılan dilde açılır (`UNTRANSLATED_PATHS`); talep ölçülen araçlar `PARTLY_TRANSLATED` ile başka dile açılır.
- Şema: liste `CollectionPage`, araç `WebPage` + `Service` (bölüm 6). SSS sayfada görünür, `FAQPage` işaretlemesi yok.
- Her araç sonucunda tek "sonraki adım" kutusu (ürün sayfası ya da kayıt), sayfada tek ana çağrı.
- **Başarı ve kapatma kuralı** (kanıt defterinde, örnek eşikler): 15 gün içinde ilk sayfaya girer ve tıklanma oranı %5'i geçerse başarı. 30 gün sonra gösterim 0 ise kapatılır ya da benzer bir sayfayla birleştirilir (bölüm 10'daki süreçle). Eşikleri kendi sitenizin verisine göre ayarlayın.

### Doğrulama

- `curl -sI https://<ALAN_ADI>/de/araclar` → 308, `location: /araclar` (bölüm 3).
- Site haritasında araç sayfaları yalnız açık olduğu dillerde.
- Search Console > Performans > sayfa filtresi `/araclar/`: 15. ve 30. günde okuma.

---

## 25. Rehberler, pillar ve veri sayfaları

### Neden

Yapay zekâ cevapları ve Google'ın öne çıkan sonuçları, sorunun cevabını ilk paragrafta veren, tarihli ve kaynaklı sayfaları alıntılar. Blog yazıları CMS'ten otomatik geliyorsa en önemli konuları kodda, elle yazılmış rehberler olarak tutmak kaliteyi sizin denetiminizde bırakır.

### Nasıl

| Sayfa tipi | Adres | Özellik |
|---|---|---|
| Pillar | `/<pillar>` (örnek site için `/on-muhasebe-programi`) | Ana ticari konu; bütün ilgili çözüm, sektör, rehber ve blog yazılarına bağlantı; blogun varsayılan hub'ı (`DEFAULT_HUB`) |
| Rehber | `/rehber/<slug>` (`lib/content/guides.ts`) | `ArticleJsonLd`, ayrı `metaTitle`, **cevap önce** giriş paragrafı (sorunun cevabı ilk 2-3 cümlede), içindekiler, "Son güncelleme" tarihi, kaynaklar |
| Fiyat rehberi | `/rehber/<fiyat-rehberi>` | "… fiyatları" sorgusunu hedefler; fiyatlar ürün API'sinden, `revalidate = 300` |
| Veri sayfası | `/rehber/<istatistik-sayfası>` | Yalnız kamu verisi (resmî kurum raporları), her rakamın kaynağı ve dönemi; yeni dönem yayımlanınca rakamlar, tablolar ve `lib/content/updated.ts` tarihi birlikte güncellenir |

Kurallar:

- Bir rehberle aynı aramayı hedefleyen blog yazısı varsa ikisinden biri seçilir (bölüm 10); ikisi birden açılmaz.
- Kendi veriniz temsil edici değilse (ör. birkaç büyük müşteri toplamı belirliyorsa) "anonim kullanım raporu" yayımlanmaz; kamu verisi tercih edilir.
- Yıl yazan başlıklar yıl dönümünde içerikle birlikte güncellenir; yalnız başlıktaki yılı değiştirmek yasak.
- "Son güncelleme" tarihi yalnız içerik gerçekten değişince ilerler; site haritasındaki `lastModified` ile aynı kaynaktan gelir.

### Nerede

`lib/content/guides.ts`, `app/[locale]/rehber/[slug]/page.tsx`, `app/[locale]/<pillar>/page.tsx`, `lib/content/updated.ts`, `lib/content/module-guide-types.ts` (modül rehberlerinde `faqSchema` alanı).

### Doğrulama

- Giriş paragrafı sorunun cevabını veriyor mu: sayfanın ilk `<p>`'sini okuyun (`curl -s … | grep -o '<p[^>]*>[^<]*' | head -2`).
- "Son güncelleme" tarihi ile site haritasındaki `lastmod` aynı.
- Rich Results Test'te `Article` geçerli.

---

## 26. Hangi iş nerede: site kodu mu, blog servisi/CMS mi

Blogunuz ayrı bir servisten (headless CMS ya da birden fazla siteye hizmet veren kendi blog servisiniz) geliyorsa, bu bölümdeki işlerin bir kısmı her sitede tekrar yazılmak yerine servise taşınabilir. Genel ilke: **kalıcı çözüm içeriğin üretildiği yerde (servis/CMS), emniyet ağı sitede.** Site, servis düzeltilmiş olsa bile kendi kurallarını uygulamaya devam eder; böylece servisteki bir gerileme canlıya yansımaz.

| İş | Site kodunda (emniyet ağı) | Blog servisinde / CMS'te (kalıcı çözüm) |
|---|---|---|
| SEO başlığı ≠ H1, ≤ 60 karakter | `lib/blog-title.ts` başlığı düzeltir | Servis yazarken zorlar; H1 ile aynı SEO başlığını kabul etmez |
| `dateModified` milisaniye farkı | `syncedModified` yayın ile değişikliği eşitler | Servis yayınlarken `dateModified`'ı ayrıca yazmaz; yalnız içerik değişince günceller |
| `publisher` taslağı | Site şirket `@id`'siyle değiştirir | Site başına `publisher` ayarı (ad, `@id`, logo) |
| Yasak iddialar | `lib/blog-claims.ts` gösterimde düzeltir + yayın öncesi denetim | Site başına iddia listesi; yayın öncesi zorunlu kontrol |
| Genel bağlantı metni, taşınmış sayfa, ölü dış bağlantı | `rewriteBlogLinks` render sırasında düzeltir | Kurallar JSON'u site başına serviste tutulur; bağlantı motoru yazarken uygular |
| Konu sayfası (hub) eşlemesi | `blog-hubs.ts` | Yazıya yayında "hub" alanı |
| Birleştirme yönlendirmeleri | `blog-redirects.json` + `next.config.mjs` | Servis "arşivlendi, hedef: …" bilgisini API'de verir; site haritası ve yönlendirme oradan beslenir |
| IndexNow (yazı başına) | Yayın betiği | Servis yayın anında gönderir |
| Site haritası, RSS, llms.txt | Sitede kalır (site geneli bilgi) | Servis yalnız yazı listesini sağlar |

Birden fazla siteye hizmet veren bir SEO/blog platformu tasarlıyorsanız bu ayrımın platform tarafı (site profili, iddia denetimi, iç bağlantı kural motoru, dizin takibi) [11-cok-siteli-seo-platformu-mimarisi.md](11-cok-siteli-seo-platformu-mimarisi.md) dosyasında anlatılır.

---

## 27. Dersler ve sık yapılan hatalar (kısa liste)

| # | Ders | Bölüm |
|---|---|---|
| 1 | Cloudflare'in managed robots.txt'si sizin dosyanızın başına kendi `Disallow` bloğunu ekler. Robots.txt'yi her zaman canlı adresten okuyun. | 4 |
| 2 | `force-static` rota bir yıllık `s-maxage` gönderebilir; CDN eski robots.txt ve site haritasını bir yıl tutar. `revalidate` kullanın. | 4 |
| 3 | `Content-Signal` robots.txt standardında yok; denetim araçları hata sayabilir. Yorum satırı olarak tutun. | 4 |
| 4 | Kök layout'a yazılan canonical bütün alt sayfaları ana sayfaya bağlar. | 2 |
| 5 | Sayfa düzeyindeki `openGraph` layout'takini tamamen ezer; `siteName` ve `locale` her sayfada tekrar yazılmalı. | 2 |
| 6 | Eksik çeviri varsayılan dile düşerse başlık da yanlış dilde çıkar; İngilizceye düşün. | 3 |
| 7 | Parametreli iç bağlantı (`?segment=`) ayrı sayfa sayılır ve hreflang çakışması doğurur; çapa (`#`) kullanın. | 3 |
| 8 | Denetim aracının dil algısı kanıt değildir; `lang` özniteliğine, içeriğe ve Search Console'a bakın. | 3 |
| 9 | Zorunlu alanlarını dolduramadığınız şema türünü (puansız `SoftwareApplication`) kullanmayın; doğru ve sade tür seçin. Puan asla uydurulmaz. | 6 |
| 10 | CMS yayında `dateModified`'ı milisaniyeler sonra yazabilir; her yazı "güncellenmiş" görünür. | 6 |
| 11 | Next.js sunucu bileşenleri her şeyi iki kez yazar (HTML + RSC). Büyük JSON-LD ve tekrar eden sınıflar sayfayı şişirir. | 6, 14 |
| 12 | `wa.me` gibi bazı servisler botlara 429 döner; her sayfadaki tek bağlantı yüzlerce kırık bağlantı sayılır. | 13 |
| 13 | Her sayfada tekrarlanan tek ölü dış bağlantı (ör. logo şeridindeki kapanmış bir site) yüzlerce hata üretir. | 13 |
| 14 | Yayından önce istenen adres "Sayfa bulunamadı" + `noindex` olarak ISR süresi boyunca önbellekte kalır. | 19 |
| 15 | Next'in `fetch` yaması ISR yenilemesinde zaman aşımı sinyalini düşürebilir; takılan bir CMS isteği sayfayı dondurur. | 19 |
| 16 | Deploy'dan hemen sonra çalışan bağlantı denetimi boş önbellek yüzünden sahte sorun raporlar; bir dakika bekleyin. | 12 |
| 17 | "İlgili yazılar"da hep en yeni üç yazıyı göstermek eski yazıları yetim bırakır; komşu yazıları gösterin. | 12 |
| 18 | "Daha fazla bilgi al" bağlantı metni hedef hakkında hiçbir şey söylemez; konu sayfasının adını yazın. | 12 |
| 19 | Yazı silinmez, arşivlenir; yönlendirmede zincir yasak. | 10 |
| 20 | Tek Lighthouse ölçümü yanıltır; en az 5 ölçümün medyanı. | 15 |
| 21 | Animasyon kütüphanesiyle `opacity: 0`'dan başlayan başlık, JavaScript gelene kadar görünmez ve LCP'yi geciktirir. | 15 |
| 22 | `preload="metadata"` süre okumak için büyük bir ses dosyasını baştan sona indirebilir. | 15 |
| 23 | `experimental.inlineCss` gibi "iyi bilinen" optimizasyonlar her sitede kazanç getirmez; açmadan önce ve sonra ölçün. | 14, 15 |
| 24 | Bot korumalı siteler otomatik araçlara 403/429 döner; "profil yok" ya da "bağlantı kırık" demeden önce gerçek tarayıcıda açın. | 1, 13 |
| 25 | Bing'de site dizinde görünüp sonuçlarda bastırılmış olabilir; `site:` sorgusunu ayrıca kontrol edin. | 9 |
| 26 | Bir denetim uyarısını kapatmak için sayfaya dolgu metin eklenmez; etkisi olmayan uyarı bilinçli olarak bırakılabilir. | 14 |
| 27 | Gerekçesi yazılmamış kural ("ev kuralı") sonradan sorgulanamaz; her SEO kararını gerekçesi ve tarihiyle kod yorumuna ya da kanıt defterine yazın. | 6, 9 |

Rehberin genel kural ve ders listesi: [10-kurallar-ve-dersler.md](10-kurallar-ve-dersler.md).

---

## 28. Kontrol listeleri

### 28.1 Yeni bir sitede sıfırdan teknik SEO kontrol listesi

Sıra önemlidir: önce alan adı ve tarama erişimi, sonra metadata ve dil, en son içerik altyapısı ve performans. Her maddenin ayrıntısı parantezdeki bölümde.

**A. Alan adı, HTTPS ve CDN**

- [ ] Tek alan adı seçildi; `www` → çıplak alan adı (ya da tersi) 301, yol ve sorgu korunuyor (17)
- [ ] HTTP → HTTPS 301; CDN'de "her zaman HTTPS" açık (16)
- [ ] HSTS `max-age=31536000`; `includeSubDomains` ve `preload` yalnız bütün alt alan adları doğrulanınca (16)
- [ ] Güvenlik başlıkları: `nosniff`, `Referrer-Policy`, `Permissions-Policy`, CSP `frame-ancestors`; `poweredByHeader: false` (16)
- [ ] Yapay zekâ botları kararı verildi ve yazıldı (eğitim botları dahil mi) (4)
- [ ] Cloudflare: AI bot politikası karara uygun, managed robots.txt kapalı, AI Labyrinth kapalı, e-posta gizleme kapalı; Bot Fight Mode doğrulanmış botları engellemiyor (4)
- [ ] Panel, test (pre-prod) ve geçici alan adlarında `X-Robots-Tag: noindex, nofollow` (18)

**B. Site bilgisi ve metadata**

- [ ] `lib/site.ts`: ad, yasal unvan, kare ve geniş logo (ölçüleriyle), ayırt edici tanım, adres, iletişim, sosyal hesaplar; yalnız tarayıcıda doğrulanmış dizin profilleri (1)
- [ ] Kök layout: `metadataBase`, başlık şablonu `"%s | <MARKA>"`, `robots` `max-image-preview: large` ve `max-snippet: -1`; kökte canonical ve `og:url` yok; `keywords`/`author`/`generator` yok (2)
- [ ] Her sayfa `pageMetadata` ile: benzersiz başlık (ek dahil ≤ 65), açıklama (≤ 155-160), canonical, `og:url`, `og:locale`, `og:site_name`, `og:image` (2)
- [ ] `/og` görsel rotası imzalı; çizilemeyen alfabeler için site görseline düşüyor (2)
- [ ] Favicon 192 px PNG; `/favicon.ico` yönlendirmesi (2, 10)

**C. Dil (çok dilli siteler)**

- [ ] URL düzeni kararı: varsayılan dil öneksiz mi, slug'lar çevrilecek mi (3.1)
- [ ] `localesFor` listeleri dolduruldu; çevrilmeyen sayfa diğer dillerde 308 ile varsayılan dile (3.2)
- [ ] Yeni sayfa talep ölçülmeden çevrilmiyor (3.3)
- [ ] hreflang yalnız var olan diller + `x-default`; karşılıklı; `noindex` sayfaya hreflang yok (3.5)
- [ ] `<html lang dir>` URL'deki dilden (3.1)
- [ ] Altbilgide `<a hreflang>` dil bağlantıları; altbilgi bağlantıları dile göre süzülüyor (3.5)
- [ ] Eksik çeviri İngilizceye düşüyor, başlık dahil (3.4)
- [ ] İç bağlantılarda parametre yerine çapa (3.6)

**D. Tarama ve keşif dosyaları**

- [ ] `robots.txt` rota olarak, `revalidate = 3600`; botlar karara göre; `Disallow: /api/`; `Sitemap:` satırı (4)
- [ ] `sitemap.ts`: `localesFor` dilleri, `alternates`, gerçek `lastModified`, gizli ve yönlendirilen yazılar yok, `encodeURI`, CMS hatasında boş liste, `revalidate = 3600` (5)
- [ ] `llms.txt`: tanım, ürün, fiyat, sorulan sorular ve cevapları, güvenlik, iletişim; şirket bilgisi ve fiyat tek kaynaktan (7)
- [ ] `/feed.xml` ve her sayfanın `<head>`'inde duyurusu (8)
- [ ] IndexNow: `public/<ANAHTAR>.txt`, `instrumentation.ts`, `INDEXNOW_SUBMIT=1` yalnız canlıda (9)
- [ ] Search Console ve Bing Webmaster doğrulandı, site haritası ikisine de gönderildi ([03](03-olcum-altyapisi.md), [07](07-dizine-ekleme-ve-tarama.md))

**E. Yapılandırılmış veri**

- [ ] Organization tam hâliyle yalnız ana sayfa, Hakkımızda ve İletişim'de; diğer sayfalarda kısa düğüm; her şey `@id` ile bağlı (6)
- [ ] `WebSite` düğümü (6)
- [ ] Ürün `Service` (+ `additionalType`), teklifler gerçek fiyatlardan; diğer sayfalardan türsüz başvuru (6)
- [ ] Hiçbir yerde uydurma puan ya da yorum yok (6)
- [ ] `BreadcrumbList` her alt sayfada (6)
- [ ] Blog: `publisher` şirket `@id`'si, yazar `Person`, `dateModified` düzeltmesi (6)
- [ ] FAQPage kararı verildi ve gerekçesi yazıldı (6)
- [ ] JSON-LD'de `<` kaçışı (6)
- [ ] Rich Results Test ve validator.schema.org temiz (6)

**F. İçerik altyapısı**

- [ ] Sık tahmin edilen adresler (`/pricing`, `/contact`, `/faq`) doğru sayfaya 308 (10)
- [ ] `blog-redirects.json` + `next.config.mjs` 308; CMS'te silme yerine arşiv (10)
- [ ] `blogPostTitle`: başlık ≠ H1, ≤ 65, kardeş yazı kontrolü (11)
- [ ] `blog-link-rules.json` + `rewriteBlogLinks` (12.1)
- [ ] `blog-hubs.ts`, yazıda "İlgili çözüm" kutusu, hub sayfasında "Bu konuda blog yazıları" (12.2)
- [ ] İlgili yazılarda komşu algoritması (12.3)
- [ ] Haftalık bağlantı denetimi iş akışı (12.5)
- [ ] Botlara 429 dönen bağlantılar için sunucu HTML'inde kendi sayfanız (WhatsApp kalıbı) (13)
- [ ] Her sayfada tekrarlanan dış bağlantılar canlı (13)
- [ ] Güvenlik ve iddia kuralları yazıldı; CMS içeriği için iddia düzeltici (21)
- [ ] Fiyatlar tek kaynaktan (ürün API'si → site), sayfa, llms.txt ve şema aynı (22)

**G. Performans ve HTML ağırlığı**

- [ ] Sohbet bileşeni ilk etkileşimde ya da `load`'dan birkaç saniye sonra; analitik `lazyOnload` (15)
- [ ] İlk ekran metni JavaScript'siz görünür (`opacity: 0` animasyonu yok) (15)
- [ ] İlk ekranın altı gecikmeli hidrasyon, HTML'i sayfada (15)
- [ ] `next/image` AVIF/WebP; CMS görselleri `remotePatterns` ile (15)
- [ ] Fontlar `latin-ext`, `display: swap`; kullanılmayan alfabe önceden yüklenmiyor (15)
- [ ] İkonlar sprite'tan, tekrarlanan uzun sınıf listeleri kısaltılmış, site geneli JSON-LD RSC verisinde tekrar etmiyor (14)
- [ ] Lighthouse mobil, 5 ölçüm medyanı not edildi; ana sayfa HTML boyutu not edildi (14, 15)

**H. Önbellek**

- [ ] `revalidate` süreleri tabloya göre; blog yazısı rotasında `generateStaticParams() { return [] }` (19)
- [ ] CMS ve API istekleri `_nextOriginalFetch` + istek başına zaman aşımı (19)
- [ ] Yayın sürecinde "yayından önce adresi isteme" kuralı yazılı (19)

**I. Ölçüm**

- [ ] Her teknik değişiklik kanıt defterine hipotez, ölçüt ve okuma tarihiyle yazılıyor ([09](09-kanit-defteri-ve-raporlama.md))
- [ ] Semrush (ya da benzeri) Site Audit tabanı alındı: sağlık puanı, hata ve uyarı sayıları

### 28.2 Her deploy sonrası kontrol listesi

**Otomatik kısım.** Aşağıdaki betik deploy'dan 1-2 dakika sonra (ISR önbelleği ısındıktan sonra) çalıştırılır. Değişkenleri kendi sitenize göre doldurun. Betiğin sözdizimi `bash -n` ile kontrol edildi; ilk kullanımda çıktısını bir kez elle doğrulayın.

```bash
#!/usr/bin/env bash
# deploy-kontrol.sh  ·  Kullanım: ALAN=<ALAN_ADI> bash deploy-kontrol.sh
# İsteğe bağlı: TAHMIN=/pricing HEDEF=/fiyatlandirma YAZI=/blog/<SLUG> PANEL=<PANEL_ALAN_ADI>
set -u
A="https://${ALAN:?ALAN değişkeni gerekli, ör. ALAN=example.com}"
TAHMIN="${TAHMIN:-/pricing}"; HEDEF="${HEDEF:-/fiyatlandirma}"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
FAIL=0
ok()  { printf '  OK    %s\n' "$1"; }
bad() { printf '  HATA  %s\n' "$1"; FAIL=1; }
eq()  { if [ "$2" = "$3" ]; then ok "$1 ($2)"; else bad "$1: beklenen $3, gelen $2"; fi; }
code(){ curl -s -o /dev/null -w '%{http_code}' -A "${2:-$UA}" "$1"; }
loc() { curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -A "$UA" "$1"; }
cnt() { grep -ciE "$1" || true; }

echo "1. Erişim"
eq "ana sayfa" "$(code "$A/")" 200
for b in GPTBot/1.1 OAI-SearchBot/1.0 ClaudeBot/1.0 PerplexityBot/1.0; do
  eq "$b" "$(code "$A/" "Mozilla/5.0 (compatible; $b)")" 200
done

echo "2. robots.txt"
R=$(curl -s -A "$UA" "$A/robots.txt")
eq "GPTBot satırı tek"    "$(printf '%s' "$R" | cnt '^user-agent: gptbot')" 1
eq "ai-train=no yok"      "$(printf '%s' "$R" | cnt 'ai-train=no')" 0
eq "Sitemap satırı"       "$(printf '%s' "$R" | cnt '^sitemap:')" 1

echo "3. Yönlendirmeler"
W=$(loc "https://www.${ALAN}/"); case "$W" in 301*"https://${ALAN}/"*) ok "www → çıplak ($W)";; *) bad "www: $W";; esac
H=$(loc "http://${ALAN}/");      case "$H" in 30[18]*"https://${ALAN}/"*) ok "http → https ($H)";; *) bad "http: $H";; esac
T=$(loc "$A$TAHMIN");           case "$T" in 308*"$HEDEF"*) ok "$TAHMIN → $HEDEF ($T)";; *) bad "$TAHMIN: $T";; esac

echo "4. Ana sayfa etiketleri"
P=$(curl -s -A "$UA" "$A/")
eq "title"            "$(printf '%s' "$P" | grep -o '<title>' | head -1)" "<title>"
eq "canonical"        "$(printf '%s' "$P" | cnt 'rel="canonical"')" 1
eq "og:url"           "$(printf '%s' "$P" | cnt 'property="og:url"')" 1
[ "$(printf '%s' "$P" | cnt 'application/ld\+json')" -ge 1 ] && ok "JSON-LD var" || bad "JSON-LD yok"
eq "noindex yok"      "$(printf '%s' "$P" | cnt 'name="robots" content="noindex')" 0
eq "uydurma puan yok" "$(printf '%s' "$P" | cnt 'aggregateRating')" 0
eq "wa.me sunucu HTML'inde yok" "$(printf '%s' "$P" | cnt 'wa\.me/')" 0

echo "5. Keşif dosyaları"
for f in /sitemap.xml /llms.txt /feed.xml; do eq "$f" "$(code "$A$f")" 200; done
N=$(curl -s -A "$UA" "$A/sitemap.xml" | grep -c '<loc>' || true)
[ "$N" -gt 0 ] && ok "site haritası $N adres" || bad "site haritası boş"

echo "6. Güvenlik başlıkları"
HD=$(curl -sI -A "$UA" "$A/")
for h in strict-transport-security x-content-type-options referrer-policy; do
  [ "$(printf '%s' "$HD" | cnt "^$h:")" -ge 1 ] && ok "$h" || bad "$h yok"
done

if [ -n "${YAZI:-}" ]; then
  echo "7. Yeni yazı (yayından en az 5 dakika sonra)"
  Y=$(curl -s -A "$UA" "$A$YAZI")
  eq "yazı 200" "$(code "$A$YAZI")" 200
  [ "$(printf '%s' "$Y" | cnt 'Sayfa bulunamadı|Page not found')" -eq 0 ] && ok "başlık 404 değil" || bad "başlık 'Sayfa bulunamadı' (önbellek tuzağı, bölüm 19)"
  eq "noindex yok" "$(printf '%s' "$Y" | cnt 'name="robots" content="noindex')" 0
fi

if [ -n "${PANEL:-}" ]; then
  echo "8. Panel noindex"
  [ "$(curl -sI "https://$PANEL/" | cnt '^x-robots-tag:.*noindex')" -ge 1 ] && ok "panel noindex" || bad "panelde X-Robots-Tag yok"
fi

[ "$FAIL" -eq 0 ] && echo "Sonuç: hepsi geçti" || { echo "Sonuç: hata var"; exit 1; }
```

**Elle kısım:**

- [ ] Betik hatasız geçti (yukarıda)
- [ ] Sunucu günlüğünde açılıştan yaklaşık 60 sn sonra IndexNow gönderimi 200/202 (9)
- [ ] Blog içeriği ya da bağlantı kuralları değiştiyse, deploy'dan en az 1 dakika sonra bağlantı denetimi temiz (`node scripts/blog-link-audit.mjs`) (12.5)
- [ ] Yeni yazı yayınlandıysa, yayından 5+ dakika sonra başlık ve robots kontrolü; yazı başına ayrıntılı kontrol için `betikler/canli-dogrulama.mjs` ([06](06-blog-uretim-hatti.md)) (19)
- [ ] Şemaya dokunulduysa Rich Results Test: ana sayfa + değişen sayfa tipinden bir örnek (6)
- [ ] Yeni ya da başlığı değişen sayfalar için Search Console > URL denetimi > "Dizine eklenmesini iste" ([07](07-dizine-ekleme-ve-tarama.md))
- [ ] Yönlendirme eklendiyse: eski adres 308 ile hedefe, eski adres site haritasında yok, zincir yok (10)
- [ ] Fiyat değiştiyse: fiyat sayfası, llms.txt ve şemadaki fiyat ürün tarafıyla aynı (22)
- [ ] Performansa dokunulduysa: Lighthouse mobil 5 ölçüm medyanı öncekinden kötü değil (15)
- [ ] HTML'e dokunulduysa: ana sayfa ve bir blog yazısının HTML boyutu öncekinden belirgin büyük değil (14)
- [ ] Kanıt defterine canlıya çıkış tarihi ve sürüm yazıldı ([09](09-kanit-defteri-ve-raporlama.md))

---

## 29. Kendi sitenizde doğrulayın

Bu bölümdeki yöntemler genel Next.js ve Cloudflare davranışlarına dayanır; bazıları zamanla değişebilir. Uygulamadan önce kendi sitenizde ve güncel belgelerde doğrulayın:

| Konu | Neden doğrulanmalı |
|---|---|
| Cloudflare panel menü adları ve varsayılanları | Cloudflare bot ve robots.txt özelliklerini sık yeniden adlandırır; yeni hesaplarda varsayılan ayar farklı olabilir. Ayarı panelde görün, robots.txt'yi canlı adresten okuyun. |
| Denetim aracı (Semrush vb.) eşikleri ve uyarı adları | Metin/HTML oranı eşiği, başlık uzunluğu sınırı ve dil algılama davranışı araç sürümüne göre değişebilir. |
| Google'ın FAQPage ve yazılım zengin sonucu politikası | Zengin sonuç kuralları değişebilir; karar vermeden önce Google Search Central belgelerine bakın. |
| llms.txt'nin etkisi | Etkisi doğrudan ölçülemez; yapay zekâ görünürlük ölçümünüzle ([08](08-geo-yapay-zeka-gorunurlugu.md)) birlikte değerlendirin. |
| Next.js iç davranışları | `_nextOriginalFetch`, `force-static` önbellek başlıkları ve RSC verisinin biçimi Next sürümüyle değişebilir; sürüm yükseltmesinden sonra bölüm 19 ve 14'teki kontrolleri tekrarlayın. |
| Şablonlar | Next.js 16 tipleri ve `strict` mod gözetilerek yazıldı; JSON şablonları ayrıştırıldı. Gerçek bir projede derleyip (`tsc --noEmit`, `next build`) çalıştırarak doğrulayın. |
| Bölüm 3'teki sadeleştirilmiş `proxy.ts` | Şablondaki `lib/i18n.ts` ile birlikte çalışacak biçimde yazıldı; kendi URL düzeninizde rewrite ve 308 kararlarını tablodaki örnek adreslerle deneyin. |
| Belgedeki curl komutları ve `deploy-kontrol.sh` | Yalnız sözdizimi kontrol edildi; ilk kullanımda çıktıyı elle doğrulayın. Bazı siteler (bot koruması) sahte kimlikli isteklere farklı yanıt verir. |
| Örnek rakamlar ve eşikler | "Örnek" diye işaretlenen her rakam (gecikme süreleri, başarı eşikleri, karakter sınırları) başlangıç noktasıdır; kendi verinize göre ayarlayın. |
