# 05. Anahtar kelime ve içerik stratejisi

Bu bölüm, bir sitenin blogunu ve içerik sayfalarını **ticari aramalardan talep getirecek** biçimde nasıl planlayacağınızı anlatır: kelimeyi nasıl bulursunuz, hangi kelimeye hangi sayfa tipini verirsiniz, sayfalarınızın birbiriyle yarışmasını nasıl engellersiniz, yazıları nasıl dalgalar hâlinde planlarsınız ve yazılarda yanlış iddia çıkmasını nasıl önlersiniz.

> **Örnekler hakkında:** Bu bölümde yöntemi göstermek için tek bir uydurma ürün kullanılır: küçük işletmelere yönelik bir ön muhasebe ve e-fatura yazılımı. Örnekteki kelimeler, hacimler, KD değerleri, sayfa adresleri ve ürün özellikleri **uydurmadır**; gerçek bir siteye ya da ölçüme dayanmaz. Kendi sitenizde aynı adımları kendi verinizle yapın.

Yer tutucular:

| Yer tutucu | Anlamı |
|---|---|
| `<ALAN_ADI>` | Sitenizin alan adı (ör. `ornek.com`) |
| `<MARKA>` | Ürün ya da marka adı |
| `<SITE_ANAHTARI>` | Sitenin blog API'sindeki (headless CMS) kısa adı |
| `<BLOG_API_ADRESI>` | Blog API'sinin kök adresi |
| `<HEDEF_SAYFA>` | Sorgunun sahibi olan ticari sayfanın yolu (ör. `/cozumler/e-fatura`) |

Bu bölümde geçen dosyalar:

| Dosya | Nerede | Ne işe yarar |
|---|---|---|
| `KONULAR.md` | site başına bir tane | Konu ilgi şartı, kategoriler, birincil kaynaklar, korunan ticari sorgular. Şablon: `sablonlar/KONULAR-sablonu.md` |
| `IDDIALAR.md` | site başına bir tane | Ürün hakkında yazılabilecekler ve yazılamayacaklar, makine denetim kuralları. Şablon: `sablonlar/IDDIALAR-sablonu.md` |
| `SAYFALAR.md` | site başına bir tane | Link verilecek sayfalar ve çapa metni tablosu (yapısı 7.3'te) |
| `KELIMELER.md` | dalga başına bir tane | Dalganın kelime tablosu ve elenenler. Şablon: `sablonlar/KELIMELER-sablonu.md` |
| `BRIEF.md` | dalga başına bir tane | Yazar ajanlara verilen ortak talimat + yazı listesi. Şablon: `sablonlar/BRIEF-sablonu.md` |
| `blog-redirects.json`, `blog-hubs.ts`, `blog-link-rules.json` | sitenin deposunda | Birleştirme yönlendirmeleri, "İlgili çözüm" kutusu kuralları, çapa kuralları. Örnekler: `sablonlar/*.ornek` |
| `betikler/check-overlap.mjs` | ortak | Yamyamlık denetimi |
| `betikler/check-claims.mjs` | ortak | Yasak iddia denetimi |
| `betikler/gemini-gorsel.mjs` | ortak | Gerçekçi fotoğraf + logo üretimi |

---

## 1. Tek bakışta kurallar

1. **Baş ticari terimi blog yazısı taşımaz, ticari sayfa taşır.** Blog yazıları ticari sayfaya link verir, onunla yarışmaz.
2. Her sorgu kümesinin **tek bir sahibi** (tek URL) vardır. İkinci sayfa açmak yerine var olanı güçlendirin.
3. Kelime seçmeden önce **elenecekleri** eleyin: sitede sayfası olan, mevcut yazıyla çakışan, tüketici ya da iş arayan niyetli sorgular.
4. Ürün hakkında yalnız `IDDIALAR.md`'de yazanı yazın. Orada yoksa yazmayın, sorun.
5. Her olgu birincil kaynaktan doğrulanır. Açamadığınız kaynaktan rakam yazmayın.
6. Blog konusu ürünün işiyle **doğrudan** ilgili olmalı. Alakasız yazı yerine o gün atlanır.
7. Her yayın dalgasının başarı ölçütü **veriye bakmadan önce** kanıt defterine yazılır, okuma tarihi belirlenir.

---

## 2. Ticari anahtar kelime bulma (ücretli API olmadan)

DataForSEO, Ahrefs gibi ücretli bir API anahtarınız yoksa talebi şu dört kaynaktan ölçebilirsiniz:

| Kaynak | Ne verir | Ne vermez | Maliyet |
|---|---|---|---|
| Google Autocomplete | Sorgunun gerçekten arandığını, yan kalıpları ("... nasıl", "... fiyatları") | Hacim rakamı | Ücretsiz |
| GSC sorgu ve sayfa tabloları | Sitenin zaten gösterim aldığı sorgular, sıra, tıklanma, hangi sayfanın aldığı | Sitenin hiç görünmediği sorgular | Ücretsiz |
| Semrush Keyword Overview / Keyword Magic Tool | Aylık hacim, KD (zorluk), niyet, yan kelimeler | Kesin değer (tahmindir) | Ücretli (deneme sürümüyle başlanabilir) |
| Keyword yönetim aracınız (varsa) | Markanın kelime listesi, hizmet/ürün grupları, sınıflandırma | Bazı araçlarda hacim alanı boş kalır | Araca göre |

Dikkat: Otomatik çalışan bir ajanın sizin adınıza ücretli üçüncü taraf API'lerine istek atması, ajanın izin sistemine ya da şirketinizin onay kuralına takılabilir. Hangi anahtarın, hangi bütçeyle, kim tarafından kullanılacağına işe başlamadan karar verin.

### 2.1 Tohum listesi

Önce ürünün çözdüğü işleri ve sektörleri yazın. Uydurma örnek ürün için tohumlar: ön muhasebe, e-fatura, e-arşiv, cari hesap, stok takibi, tahsilat takibi, gelir gider takibi, teklif hazırlama, sektörler (kuaför, oto servis, emlak ofisi, kafe, e-ticaret...). İngilizce için: invoicing software, small business bookkeeping, expense tracking, accounts receivable.

Her tohum için şu kalıpları ekleyin: `nedir`, `nasıl yapılır`, `nasıl alınır`, `programı`, `sistemi`, `fiyatları`, `örnekleri`, `<sektör> + tohum`.

### 2.2 Google Autocomplete

Amaç hacim değil, **talebin var olduğunu** ve aramanın nasıl ifade edildiğini görmek.

1. Gizli pencerede, hedef ülke ve dil ayarıyla Google'ı açın.
2. Tohumu yazın, önerileri not edin. Sonra tohumun sonuna boşluk + harf ekleyerek (a, b, c ...) genişletin.
3. Önerilerde kalıp olarak tekrar eden ifadeleri kümeye ekleyin (uydurma örnek: "e-fatura sorgulama", "e-fatura iptal").
4. Öneride hiç çıkmayan bir ifadeye yazı açmayın; GSC'de de gösterimi yoksa talep kanıtı yoktur.

Not: Ölçümü elle yapıyorsanız tarihini ve kullandığınız dil/ülke ayarını `KELIMELER.md`'ye yazın; sonradan aynı ölçümü tekrarlayabilmek için bu kayıt gerekir.

**Betikle ölçmek.** [betikler/autocomplete-talep.mjs](betikler/autocomplete-talep.mjs) tohum listesindeki her ifadeyi ve isteğe bağlı genişletmelerini (harf ekleme, ticari ve soru kalıpları) öneri ucuna sorar; önerileri ve tohum başına bir "talep sinyali" (yuksek / orta / dusuk / yok) yazar. Bağımlılık gerektirmez (Node 18+).

```bash
node betikler/autocomplete-talep.mjs --tohum tohumlar.txt --hl tr --gl tr --genislet soru --ozet ozet.tsv > oneriler.tsv
node betikler/autocomplete-talep.mjs --tohum tohumlar.txt --kuru     # istek atmadan hangi sorguların gideceğini gösterir
```

`ozet.tsv` içindeki `sinyal` sütunu bir eleme aracıdır: "yok" çıkan ifadeye yazı açmayın, "yuksek" ve "orta" çıkanların hacmini Semrush, Google Ads Anahtar Kelime Planlayıcı ya da GSC gösterimiyle doğrulayın. Betiğin kullandığı uç Google'ın resmî olarak belgelenmiş bir API'si değildir: düşük hızda, önbellekle ve yalnız kendi araştırmanız için kullanın, toplu ve sürekli sorgu yapmayın; Google'ın hizmet koşullarını kendiniz değerlendirin.

### 2.3 GSC sorgu ve sayfa tabloları

GSC, sitenizin **zaten görünür olduğu** ama sırası kötü olan ticari sorguları gösterir. En hızlı kazanç buradadır.

**Arayüzden okuma.** Performans raporu adres parametreleriyle açılabilir:

```
https://search.google.com/u/<HESAP_NO>/search-console/performance/search-analytics
  ?resource_id=sc-domain%3A<ALAN_ADI>
  &start_date=YYYYMMDD&end_date=YYYYMMDD
  &query=<filtre>
  &breakdown=<query|page>
  &metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION
```

| Filtre | Anlamı | Örnek |
|---|---|---|
| `*x` | içerir | `*e-fatura` |
| `!x` | tam eşleşme | `!e-fatura programı` |
| `-x` | içermez | `-<marka>` (marka dışı sorgular) |

Tablo DOM'da 1.000 satıra kadar eksiksiz durur. Tarayıcı konsolunda `document.querySelector('table').rows` ile satırları okuyup kopyalayabilirsiniz. Toplamlar sayfa metnindeki "Toplam tıklama" kutularındadır.

**API'den okuma.** Bir hizmet hesabına mülkte yalnız okuma yetkisi verip Search Analytics API'yi kullanın. Bu yetki (`siteRestrictedUser`) site haritası gönderemez ve dizine ekleme isteği atamaz; yalnız okuma ve URL denetimi yapar. Hizmet hesabı anahtarı sunucuda kalsın, rehbere ya da depoya girmesin. Ayrıntı: [03](03-olcum-altyapisi.md).

**Eşitlenmiş veriden okuma.** GSC verisini kendi veritabanınıza ya da bir analitik servisine eşitliyorsanız satırların yinelenip yinelenmediğine bakın. Bazı eşitleme işleri her çalıştığında aynı günü yeniden ekler. Toplam alırken `(tarih, sorgu[, sayfa])` başına en büyük değeri (MAX) alıp tekilleştirin; sayfa alanı boş olan satırlar sorgu düzeyidir.

**Karşılaştırma yöntemi (önce/sonra).**

- Sonrası: değişikliğin canlıya çıktığı günden son veri gününe kadar.
- Öncesi: aynı gün sayısı, değişiklikten hemen önce biten dönem.
- Sıra ve tıklanma oranı doğrudan karşılaştırılır; gösterim ve tık **gün başına** karşılaştırılır.
- Asıl soru: sorguda gösterim alan sayfa blog yazısından ticari sayfaya geçti mi, tıklanma oranı arttı mı?
- Yönlendirme sonrası birkaç hafta sıra geçici düşebilir; bunu not edin.

### 2.4 Semrush Keyword Overview ve Keyword Magic Tool

Yöntem:

1. **Toplu Keyword Overview:** aday listesini partiler hâlinde verin (araç tek seferde sınırlı sayıda kelime kabul eder). Her aday için aylık hacim, KD ve niyet alın.
2. **Keyword Magic Tool:** 2-3 tohumla yan kelimeleri genişletin.
3. **Sektördeki bir sitenin organik sıralamalarını** (Organic Research) tarayın: bir altyapı sağlayıcısı ya da pazarın büyük bir oyuncusu iyi seçimdir. Alıcının aradığı ama sizin hiç sayfanız olmayan sorgular buradan çıkar.
4. Sonuç tablosunu `KELIMELER.md`'ye yazın (şablon: `sablonlar/KELIMELER-sablonu.md`).

Pratik notlar:

- Dışa aktarma kotanız yoksa Semrush tablolarını sayfa metninden ayrıştırmak işe yarar.
- Keyword Overview'da "veri yenileme" kotası ayrıdır (plana göre değişir); kullanmadan da hacim okunur.
- Position Tracking'de bir projeye tek hedef (ülke/cihaz) bağlanabiliyor. İki ülkeyi ayrı projelerde takip edin.
- Hacimler tahmindir. İki aday arasında küçük fark varsa karar için GSC gösterimine ve Autocomplete'e bakın.

### 2.5 Keyword aracında hacim boşsa talebi nasıl ölçersiniz

Bazı keyword yönetim araçlarında hacim alanı hiç dolmaz; yalnız bir sınıf ya da öncelik etiketi görünür. Bu durumda talebi şöyle ölçün:

1. Kelime Autocomplete'te çıkıyor mu? (2.2)
2. GSC'de son 90 günde gösterimi var mı, hangi sayfaya düşüyor? (2.3)
3. Semrush'ta hacim ve KD nedir? (2.4)
4. Üçünün sonucunu keyword'ün **Not** alanına yazın: hedef sayfa + talep kanıtı (uydurma örnek: "GSC 90g 240 gösterim, sıra 12; Semrush 880/ay; hedef `/cozumler/...`").

Baş ticari terimleri, blog konusu seçen otomatik bir üretim aracının keyword listesine **bilerek eklemeyin**: araç o kelimelerle blog yazısı üretir ve yazı ticari sayfayla yarışır. Bu terimleri ticari sayfalar taşır.

### 2.6 Hangi kaynaktan neyi alacağınız (özet)

| Soru | Kaynak |
|---|---|
| Bu sorgu aranıyor mu? | Autocomplete, Semrush hacmi |
| Site bu sorguda görünüyor mu, hangi sayfayla? | GSC sorgu + sayfa kırılımı |
| Sorgu ticari mi, bilgi mi? | Semrush niyet etiketi + SERP'e elle bakmak (ilk 10'da ürün sayfası mı, liste yazısı mı?) |
| Zor mu? | Semrush KD; ayrıca SERP'teki sitelerin otoritesi |
| Başka sitede alıcı bu sorguyla geliyor mu? | Rakip/altyapı firması organik sıralamaları |

---

## 3. Eleme, kümeleme ve önceliklendirme

### 3.1 Eleme kuralları

Aday listesinden şunları çıkarın. Her eleneni gerekçesiyle `KELIMELER.md`'nin "Elenenler" tablosuna yazın; aynı adayı bir sonraki dalgada yeniden değerlendirmeyin.

| Elenme nedeni | Örnek (uydurma) |
|---|---|
| Korunan ticari sorgu (sayfası var) | "e-fatura programı": e-fatura çözüm sayfasının sorgusu |
| Birleştirilmiş konu | "e-arşiv fatura nedir": e-fatura rehberiyle birleştirilmiş |
| Korunan ürün sorgusu | "stok takip programı / stok yazılımı": stok modülü sayfası |
| Mevcut yazılar zaten karşılıyor | "kuaför gelir gider takibi": 3 mevcut yazı |
| Mevcut yazıya slug benzerliği yüksek | "cari hesap takip programı": mevcut bir yazıya %60 benzer |
| Mevcut yazı kapsıyor | "e-fatura nasıl kesilir", "toplu e-fatura gönderme" |
| Araç sayfası karşılıyor | "kdv hesaplama" |
| Tüketici niyeti | "elektrik faturası sorgulama" |
| İş arayan niyeti | "muhasebe elemanı iş ilanı" |

Kendi sayfanızın **başlığındaki** terim hiçbir yazıya ana kelime olarak verilmez. Bu kontrol brif yazılırken atlanırsa dalganın son anında birkaç konuyu değiştirmek zorunda kalırsınız.

### 3.2 Kümeleme

- Bir ana kelime + 2-6 yan kelime = bir küme = bir URL.
- Yan kelimeler aynı SERP'i paylaşıyorsa aynı kümededir (uydurma örnek: "e-fatura sorgulama", "e-fatura nasıl sorgulanır", "gelen e-fatura görüntüleme").
- Eski adı ve yeni adı olan ürünler aynı kümedir (ör. "Google İşletme Profili" ve eski adı "Google Benim İşletmem").
- SERP örtüşmesine bakarak kümelemek için `seo-cluster` becerisi kullanılabilir (bkz. [02](02-skill-ve-ajan-katalogu.md)).
- Kümenin başlığı arama niyetine tam cevap vaat etmeli: "... Nasıl Açılır? Adım Adım", "... Programı: Seçim Kriterleri".

### 3.3 Öncelik

Önceliği yalnız sezgiyle vermek yerine şu altı soruyu basit bir puanlamaya çevirebilirsiniz (öneri; ağırlıkları ekibiniz belirler):

| Ölçüt | Puan | Not |
|---|---|---|
| Aylık hacim | 0-3 | 0: <100, 1: 100-500, 2: 500-2.000, 3: 2.000+ |
| KD (Semrush) | 0-2 | 2: KD ≤ 20, 1: 21-35, 0: 35+ |
| Ticari niyet | 0-3 | 3: "programı/fiyatı/hizmeti", 2: "nasıl kurulur/alınır", 1: "nedir", 0: tüketici/iş arayan |
| Ürünle doğrudan ilgi | 0-3 | 3: ürünün kendisi ya da tek adım ötesi; 0: bağlanabilir ama ilgisiz |
| Sitenin mevcut gösterimi | 0-1 | GSC'de sıra 8-30 arası gösterim varsa 1 |
| Mevsimsellik | -1 / 0 | Yalnız bir dönem aranıyorsa ve dönem geçtiyse -1 |

8 ve üstü: bu dalgaya al. 5-7: kuyrukta tut. 4 ve altı: alma.

Uydurma örnek: "oto servis programı" (ayda ~700, alıcı niyeti, ürünün servis iş emri özelliğine doğrudan bağlı) yüksek puan alır; "nakit akışı nedir" (ayda ~100, bilgi niyeti) düşük puan alır ama raporlama sayfasına iç link taşıyorsa dalgaya bilgi yazısı olarak girebilir. Puan karar aracıdır; gerekçeyi `KELIMELER.md`'ye yazın.

---

## 4. İlk 5'teki marka dışı sorgular analizi

Amaç: "ortalama sıramız kötü" şikâyetini doğru hedefe çevirmek.

### 4.1 Yöntem

1. GSC'de son 90 günü açın, filtre `-<marka>` (marka dışı), kırılım `query`.
2. Tabloyu dışa alın, sırayı dört kovaya ayırın: 1-5, 6-10, 11-20, 20+.
3. Her kova için sorgu sayısı, toplam gösterim, toplam tık hesaplayın.
4. 1-5 kovasındaki sorguların hacmine bakın: çoğu düşük hacimli uzun kuyruk mu?
5. 20+ kovasındaki sorguları "hedeflediğiniz" ve "hedeflemediğiniz" diye ayırın.
6. Hedeflediğiniz **çekirdek ticari sorguları** (çoğu sitede 15-30 arası) ayrı bir tabloya alın; her biri için GSC'de `page` kırılımıyla **kaç sayfanızın** gösterim aldığına bakın.

### 4.2 Bu analizden tipik olarak ne çıkar

| Tipik bulgu | Ne anlama gelir |
|---|---|
| Marka dışı ilk 5'teki sorguların çoğu düşük hacimli; toplam tık az | Trafik oradan büyümez |
| 20. sıranın gerisinde çok sayıda sorgu var ve gösterimin büyük kısmı orada | Hedeflenmeyen uzun kuyruk site ortalamasını aşağı çeker |
| Bazı çekirdek terimlerin hacmi beklenenden çok küçük | Hedef listesi hacme göre güncellenir |
| Bir çekirdek sorguda sitenin 3-4 sayfası yarışıyor (pillar, blog yazısı, rehberler; hepsi ilk 20'nin gerisinde) | Yamyamlık (bölüm 6) |

Sonuç ve karar:

- Site geneli ortalama sıra **ilk 5 olamaz**; hedeflenmeyen uzun kuyruk ortalamayı aşağı çeker. Doğru hedef: çekirdek ticari sorgularda ilk 5.
- İlk 5'teki sorguların çoğu düşük hacimliyse trafik oradan büyümez. Büyüme, hacmi olan ama sayfanız olmayan sorgulardan (bölüm 8'deki dalgalar) ve ücretsiz araç sayfalarından gelir.
- Aynı sorguda birden fazla sayfanız görünüyorsa önce **yamyamlık** temizliği (bölüm 6), sonra başlık/H1 çalışması.
- SERP liste ve blog ağırlıklıysa ürün sayfası tek başına zorlanır. SERP biçimine elle bakmadan sayfa tipi seçmeyin (bölüm 5).

---

## 5. Sayfa tipleri ve hangi sorgu hangi tipe gider

| Sayfa tipi | Sorgu biçimi | Örnek (uydurma) | Kural |
|---|---|---|---|
| **Modül / çözüm sayfası** (ticari) | Baş ticari terim: "ön muhasebe programı", "e-fatura programı", "stok takip programı", "invoicing software" | `/cozumler/e-fatura`, `/moduller/stok-takibi`, `/en/solutions/invoicing` | Başlık/H1'de alıcı kelimeleri ("yazılım", "program", "sistem", "fiyat") olsun. Blog bu sorguya yalnız link verir. |
| **Sektör sayfası** | "<sektör> + ürün": "kuaför ön muhasebe", "eczane muhasebe programı" | `/sektorler/kuafor`, `/sektorler/eczane` | Yalnız **iş niyetli** arama varsa açılır. Talebi ölçülmeyen sektöre sayfa açmayın; talep çok düşükse erteleyin. Sektörün tek bir alıcı sorgusu varsa önce bir seçim yazısıyla (ör. "oto servis programı") talebi ölçebilirsiniz; talep doğrulanınca sektör sayfası açılır ve yazı ona link verir. Üründe o sektöre özgü bir akış ya da örnek yoksa uydurmayın. |
| **Rehber / pillar** | "X nedir", "X fiyatları", "X mi Y mi" | `/rehber/e-fatura-nedir`, `/rehber/on-muhasebe-programi-fiyatlari` | Birleştirilen eski yazıların sorgularını toplar. Bir kümenin tek merkez sayfası. |
| **Karşılaştırma** | "X alternatifleri", "X vs Y", "best X" | `/karsilastirma/...`, `/en/compare/best-invoicing-software` | Karşılaştırma sorgularının hacmi pazara göre çok değişir: bir pazarda "X vs Y" aranırken diğerinde "X alternatifleri" hiç aranmayabilir. Her pazarda ayrı ölçün. Kurallar bölüm 14'te. |
| **Ücretsiz araç / şablon** | "X örnekleri", "X hesaplama", "X şablonu" | KDV hesaplama aracı, fatura şablonu, tahsilat hatırlatma mesajı örnekleri | Hacimli ve görece az rekabetli sorgular için güçlü bir giriş kapısıdır; marka dışı trafiğin önemli bir kısmını getirebilir. Okuma kuralı (öneri): 15 günde ilk sayfa ve tıklanma oranı %5 üstü; 30 günde gösterim 0 ise kapat ya da birleştir. |
| **Veri sayfası** | "Türkiye e-fatura istatistikleri" gibi, yapay zekâ aramalarının alıntılayacağı rakamlar | `/rehber/turkiye-e-fatura-istatistikleri` | Kendi veriniz temsil edici değilse (ör. birkaç büyük müşteriye yığılıyorsa) **kamu verisi** kullanın (ulusal istatistik kurumu, sektör düzenleyicisi, gelir idaresi). Kaynak yeni dönemi yayımlayınca güncellenir (ör. çeyreklik bülten). |
| **Blog yazısı (kalıcı)** | Bilgi ve uzun kuyruk: "X nasıl yapılır", "X programı", "<sektör> invoicing software" | dalga yazıları | Kendi ticari sayfasına doğal iç link verir. |
| **Blog yazısı (haber)** | Haber kancalı: "e-fatura geçiş sınırı değişikliği 2027" | günlük otomasyon | Ana kelime haber/bilgi aramasına dönük olmalı; ticari sorgu yanında yıl, ay, kurum adı gibi kanca olmadan ana kelime olamaz. |

**Karar ağacı (kısa):**

1. Sorgu sitedeki bir sayfanın başlığında mı? → O sayfayı güçlendir, yazı açma.
2. Sorgu alıcı niyetli ve ürünün kendisi mi? → Modül/çözüm sayfası.
3. "<sektör> + ürün" ve iş niyetli arama var mı? → Sektör sayfası; yoksa blog yazısı.
4. Kullanıcı bir şey hesaplamak, üretmek, kopyalamak mı istiyor? → Araç/şablon sayfası.
5. "nedir / fiyatları / mi" ve bir kümenin merkezi mi? → Rehber.
6. Geri kalan bilgi ve uzun kuyruk → Blog yazısı.

---

## 6. Yamyamlık önleme

Sık görülen tablo: blog yazıları ticari sorgularda ürün sayfalarının önüne geçer, bir sorgunun gösterimi çok sayıda yazıya bölünür ve pillar sayfanın ortalama sırası gerilerde kalır. Özellikle otomatik üretilmiş çok sayıda yazısı olan sitelerde yazıların önemli bir kısmı yamyam çıkabilir. Çözüm iki adımlıdır: mevcut yamyamları birleştirip 308 ile ticari sayfalara yönlendirmek (6.4) ve yeni yazıların yamyam olmasını yayından önce engellemek (6.1-6.3). Uzun süre dizine alınmayan zayıf yazılar da aynı yolla birleştirilebilir.

### 6.1 Korunan ticari sorgular

Ticari sayfaların hedeflediği sorgular bir listede tutulur (`KONULAR.md` içindeki `korunan-sorgular` bloğu). Liste şunlardan oluşur:

- Ticari sayfaların baş terimleri (uydurma örnek: "ön muhasebe programı", "e-fatura programı", "stok takip programı"...).
- Sitenin "İlgili çözüm" kutularının çapa metinleri.
- Birleştirilmiş konuların sorguları (uydurma örnek: "e-arşiv fatura", "online tahsilat"...).

Kural:

- Yazının ana kelimesi korunan bir sorguyla **aynıysa** yazı açılmaz; yazı o sayfaya link verir.
- Ana kelime korunan sorguyu **içeriyorsa** yanında bir **haber kancası** olmalı: yıl (2027), ay, kurum adı (gelir idaresi, KVKK), platform adı, düzenleme türü (yönetmelik, tebliğ, karar), araştırma/rapor/duyuru, sezon (bayram, yılbaşı). Uydurma örnek: "e-fatura programı" korunur, "e-fatura programı yeni tebliğ 2027" haber yazısı olabilir.

### 6.2 Slug benzerliği (Jaccard)

Slug kelimelere ayrılır (tireyle), 2 harften kısa kelimeler ve dolgu kelimeleri (TR: için, ile, nedir, nasıl, rehber, rehberi; EN: for, the, and, how, what, guide, with) atılır. İki kelime kümesinin Jaccard benzerliği = ortak kelime / toplam farklı kelime.

| Karşılaştırma | Eşik | Sonuç |
|---|---|---|
| Yayındaki ya da yönlendirilmiş bir yazının slug'ı | ≥ 0,6 | Durdur: aynı konu büyük ihtimalle var |
| Sitenin rehber, çözüm, modül, sektör, araç, karşılaştırma sayfası slug'ı | ≥ 0,5 | Durdur: yazı yerine o sayfaya link ver |

Uydurma örnek: `cari-hesap-takip-programi` mevcut bir yazıya %60 benzediği için elenir. `kuafor-cari-hesap-takibi` benzerlik uyarısı alsa da farklı bir niyete (sektöre özgü kullanım) hitap ediyorsa bilinçli olarak yayınlanabilir. Bilinçli istisnada gerekçe dalganın `SUMMARY.md`'sine yazılır.

### 6.3 check-overlap nasıl çalışır

```
node betikler/check-overlap.mjs <taslak-klasörü> \
  --kurallar KONULAR.md \
  --sayfalar SAYFALAR.md \
  [--yonlendirmeler blog-redirects.json] [--kutular kutular.json]
```

Betiğin işleri:

1. `meta.json` içindeki `primaryKeyword`'ü korunan sorgulara karşı denetler (6.1).
2. Blog API'sinden yazının dilindeki tüm yayındaki slug'ları çeker (ya da `--yazilar` dosyasından okur), yönlendirilmiş slug'ları ekler, Jaccard ≥ 0,6 olanları raporlar.
3. Site sayfalarının slug'larıyla Jaccard ≥ 0,5 olanları raporlar.
4. `--kutular` verilirse sitenin bu yazıya hangi "İlgili çözüm" kutusunu koyacağını yazar (7.1).
5. Sorun varsa çıkış kodu 1 döner; dalga hattı o yazıda durur.

Türkçe karakterler karşılaştırmadan önce sadeleştirilir (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).

### 6.4 Birleştirme ve 308

Aynı kümede birden fazla sayfa varsa:

1. Kümenin sahibi olacak sayfayı seçin (genelde ticari sayfa ya da rehber).
2. Diğer yazıların işe yarar bölümlerini sahibe taşıyın.
3. Eski adresi sitenin yönlendirme dosyasına yazın (örnek: `sablonlar/blog-redirects.json.ornek`; site bunu 308 kalıcı yönlendirmeye çevirir ve adresi liste/site haritasından düşürür).
4. Yazıyı CMS'te **arşivleyin** (silmeyin; geri açılabilir). Birçok serviste arşivlenen yazının API'si 404 döner; sitenizin bu durumda yönlendirmeyi uyguladığını doğrulayın.
5. Site, birleşen yazıya verilmiş iç linkleri gösterim sırasında hedefe çevirebilir. Çevirmiyorsa ya da yalnız yazının kendi adresi 308'e gidiyorsa, o linklerin bulunduğu gövdeleri CMS'te elle düzeltin.
6. Zincir oluşmadığını (A→B→C) ve hedeflerin 200 döndüğünü doğrulayın.
7. Yönlendirmeyi kanıt defterine yazın. Okuma kuralı: eski adresin sorgu kümesi 28 gün içinde hedef sayfada görünmeye başlarsa başarı.

`SAYFALAR.md`'de bir "Birleştirilen konular" tablosu tutun: bu konularda yeni yazı açılmaz, yalnız belirli bir haber kancasıyla (yeni düzenleme, fiyat değişikliği, araştırma) açılır.

---

## 7. Hub/pillar ve iç bağlantı stratejisi

### 7.1 "İlgili çözüm" kutusu ve sabit yazılar

- Site, her blog yazısının başına bir **"İlgili çözüm"** kutusu koyar. Kutuyu yazının **slug'ı ve etiketleri** belirler (örnek: `sablonlar/blog-hubs.ts.ornek`; ilk eşleşen kural kazanır, Türkçe etiketlerdeki boşluklar tireye çevrilip aranır).
- Kural sırası önemlidir: genel desenler (ör. "hatırlatma", "reminder") öndeyse daha özel kutulara ait yazıları kendine çeker. Bir kutu başka bir kutunun yazılarını "çalmasın" diye sonra eklenen kurallar listenin sonuna konur.
- Etiket yanlış kutu çıkarıyorsa etiketi düzeltin (ör. `kvkk` etiketi kutuyu güvenlik sayfasına çekiyor ama yazı güvenlikle ilgili değilse etiketi çıkarın).
- Ticari sayfalar da kendi konusundaki blog yazılarını gösterir ("Bu konuda blog yazıları", sayfa başına 6 yazı). Önce kutusu o sayfayı gösteren yazılar, sonra ikincil eşleşenler listelenir.
- Birleştirmeden sonra kalan önemli yazıları ilgili ticari sayfalarda **sabitleyin**.

### 7.2 Çapa metnine göre link yeniden yazımı

Site, yazıdaki her iç linki **çapa metnine** göre yeniden yazabilir (örnek kural dosyası: `sablonlar/blog-link-rules.json.ornek`):

- Çapa küçük harfe çevrilir, Türkçe harfler sadeleştirilir, kurallar listesinde **ilk eşleşen** kural hedefi belirler.
- Yazarın verdiği adres çapaya uymuyorsa link **sessizce** başka sayfaya gider.
- `weak` listesi: link verilmeyecek sayfalar (iletişim, yasal, "nasıl çalışır" gibi). Bu sayfalara verilen link denetimde reddedilir.
- `movedPages`, `deadExternal` (ör. resmî ama botlara/tarayıcılara açılmayan alan adları) ve dil kuralları da aynı dosyadadır.
- Haftalık bir denetim işi canlı yazıların linklerini tarar. Deploy'dan hemen sonra boş önbellek yüzünden yanlış alarm verebilir; bir dakika sonra tekrar çalıştırın.

Bu katman özellikle CMS'te çok sayıda eski ya da otomatik üretilmiş yazı varsa işe yarar (bkz. 06, bölüm 12): CMS'teki eski yazıları tek tek düzeltmeden sitede doğru link görünür. Aynı mantıkla bir "gösterimde iddia düzeltme" listesi de kurabilirsiniz.

Bilinen tuzak tipleri (kendi kurallarınızı yazarken aynı tipte tuzak arayın; örnekler uydurmadır):

| Tuzak tipi | Örnek (uydurma) | Ne yapılır |
|---|---|---|
| Geniş bir kelime içeren her çapa tek sayfaya gider | içinde "fatura" geçen her çapa e-fatura modülüne gidiyor | Araç sayfasına link verilecekse çapada o kelime geçmesin ya da araç kuralını listede üste alın |
| Tek başına genel ifade | tek başına "otomatik hatırlatma" tahsilat modülüne gidiyor | Başka modül için daha özel çapa ("stok azalınca hatırlatma") |
| Eş anlamlılar farklı sayfalara gider | "stok programı" stok modülüne, "depo yönetimi" bir sektör sayfasına gidiyor | Çapa tablosunu (`SAYFALAR.md`) yazarlara verin |
| Aynı terim iki farklı kitleye hitap eder | düz "muhasebe uygulaması" bireysel uygulama sayfasına gidiyor, işletme yazısı için yanlış | İşletme yazısında "<sektör> ön muhasebe" gibi niteleyici çapa |
| Veri sayfası çapası bir ürün kelimesi içerir | "e-fatura istatistikleri" çapası e-fatura modülüne gidiyor | Veri sayfasına özgü çapa ("Türkiye e-belge kullanım istatistikleri") ya da kuralı üste alın |
| Başka dildeki çapa | İngilizce yazıda Türkçe kural eşleşmiyor, link varsayılan sayfaya düşüyor | Dil başına ayrı kural |

Yazı yazıldıktan sonra her iç link için "bu çapa nereye gider?" denetimi yapılır (her satır `OK` olmalı, `FARKLI` çıkarsa çapa değişir). Bu denetim sitenin kural motoruna bağlı olduğu için ortak betiklerde yok; kendi sitenizin kural dosyasıyla birkaç satırlık bir betik yazın: `post.html`'deki her `<a>` için çapayı kural motorundan geçirip çıkan hedefi yazarın verdiği adresle karşılaştırır.

### 7.3 SAYFALAR.md yapısı

Yazar ajanların link vereceği sayfaları bilmesi için site başına bir `SAYFALAR.md` tutun (örnek satırlar uydurmadır):

```markdown
# Link verilecek site sayfaları

Her yazı 2-4 ürün/sektör/rehber sayfasına ve uygunsa 1-2 eski yazıya link verir.
Site içi linkler kök yoldan yazılır (/cozumler/...), dil öneki ve alan adı yok.

## Çapa metni kuralı
| Çapada geçen ifade | Gideceği sayfa |
|---|---|
| e-fatura, elektronik fatura | /cozumler/e-fatura |
| ... | ... |

"Daha fazla bilgi", "buraya tıklayın", "incele" gibi genel çapalar kullanılmaz.

## Sayfalar ve ne zaman link verilir
| Sayfa | Ne anlatıyor | Hangi yazıda |
|---|---|---|
| /cozumler/e-fatura | E-fatura kesme, gönderme, iptal | fatura kesme, fatura iptali, e-belge geçişi |
| /fiyatlandirma | Paketler | yalnız yazının sonundaki tek harekete geçirme cümlesinde |

## Birleştirilen konular
| Konu | Tek sayfa |
|---|---|

## "İlgili çözüm" kutusu
Kutuyu slug ve etiketler belirler; kutu konuya uymuyorsa etiketlere doğru sayfanın kelimesini ekleyin.

```text site-sayfalari
/cozumler/e-fatura
/rehber/e-fatura-nedir
...
```
```

Son blok (`site-sayfalari`), `check-overlap.mjs --sayfalar SAYFALAR.md` ile slug benzerliği denetiminde kullanılır.

### 7.4 Yazı başına link kuralları

| Kural | Değer |
|---|---|
| Site sayfasına link | 2-4 (en az 2 ürün/sektör/rehber sayfası; denetim sayar) |
| Mevcut yazılara link | 1-2 |
| Aynı dalgadaki kardeş yazıya link | yazı başına en fazla 2 |
| Harekete geçirme linki | yazının sonunda, SSS'den önce, tek cümle, tek link (genelde fiyat ya da ilgili ürün sayfası) |
| Dış link | yalnız birincil kaynaklara, `target="_blank" rel="noopener"` |
| Yasak hedefler | `weak` listesindeki sayfalar, dil önekli iç adresler |

Kardeş yazılar henüz yayında olmadığı için link denetimi onlara "yok" diyebilir. **Yayından önce kardeş yazının adresine istek atmayın**: yayından önce istek atılan bir yazı sayfası, ilk canlı üretimde "Sayfa bulunamadı" başlığı ve `noindex` ile önbelleğe girebilir ve ancak önbellek süresi dolunca (çoğu kurulumda birkaç dakika) kendiliğinden düzelir. Bu yüzden kardeş linkleri link denetiminde atlayın ve yayından 5+ dakika sonra başlık/robots kontrolü yapın (06, bölüm 8).

### 7.5 Geriye dönük iç link

Yeni yazı yayınlanınca **eski** yazılardan ona link verin; yoksa yeni yazı yetim kalır ve dizine girmesi gecikir.

- Dalga yayınlandıktan sonraki birkaç gün içinde bir "geriye dönük link" turu planlayın: konu olarak yakın eski yazılardan yeni yazılara link, yeni yazılar arasında eksik kalan kardeş linkler.
- Yöntem: sunucudaki gövdeye "tam metin bul-değiştir" (06, bölüm 10). Yayın tarihi korunur.
- Yeni bir rehber ya da veri sayfası açınca, o konudaki 4-6 yazıya ve sabit sayfalara link verin.
- Yayındaki yazıda gövde değişikliği canlı içerik değişikliğidir; ekibinizin onay kuralına göre onay alın.

---

## 8. Blog dalgası planlama

### 8.1 Dalga mı, günlük yazı mı

| | Günlük otomasyon | Dalga |
|---|---|---|
| Amaç | Güncel gelişme (haber), tazelik | Hacimli ticari/bilgi sorgularını bir seferde kapsamak |
| Ana kelime | Haber kancalı | Hacim aracıyla seçilmiş, sitede sayfası olmayan sorgu |
| Hız | Günde 1, onaylı | 10-40 yazı aynı gün ya da birkaç partide |
| Görseller | HTML şablondan bilgi görseli | Gerçekçi fotoğraf + logo |
| Uzunluk | 1.500-2.500 kelime | 1.600-2.200 kelime |
| Yazan | Tek ajan, zamanlayıcıyla | Paralel yazar alt ajanları, ortak BRIEF |

Dalga hattı teknik olarak 06'da anlatılır (bölüm 7).

### 8.2 Planlama adımları

1. **Kelime araştırması:** bölüm 2-3. Sonuç `KELIMELER.md`.
2. **Her yazı için tek satırlık brif:** `slug | ana kelime (hacim) | yan kelimeler | açı | zorunlu linkler | kaynak ipuçları | etiketler`. Açı, kardeş yazılardan farkını söyler (uydurma örnek: "oto servis yazısıyla aynı yapıyı kopyalama: burada sezonluk lastik değişimi ve iş emri ağırlıklı").
3. **Mevcut yazılarla çakışmayı brifte çözün:** "Mevcut `/blog/x` uygulama özelliklerini anlatıyor; burada masaüstü ve ekip kullanımı; ona bir link ver."
4. **Ortak kurallar:** yazılmayacaklar, fiyat kuralı, kaynak kuralları, yasak link alan adları, görsel kuralları, uzunluk. Şablon: `sablonlar/BRIEF-sablonu.md`.
5. **Kanıt defterine kayıt:** dalganın hipotezi ve başarı ölçütü, veriye bakmadan önce.
6. **Dizine ekleme kapasitesi:** GSC arayüzünden günde yaklaşık 10-11 dizine ekleme isteği atılabildiği gözlenir (24 saatlik kayan pencere; Google bu sınırı değiştirebilir). 20 yazılık dalga en az 2 günlük istek demektir; sırayı önceden belirleyin (önce yüksek hacimli ve ticari olanlar). Ayrıntı: [07](07-dizine-ekleme-ve-tarama.md).

### 8.3 Örnek dalga planı (uydurma)

Aşağıdaki tablo bir dalga planının biçimini gösterir. Kelimeler, hacimler ve KD değerleri **uydurmadır**.

| Slug | Ana kelime | Hacim / KD (uydurma) | Tip |
|---|---|---|---|
| e-arsiv-fatura-iptali | e-arşiv fatura iptali | 1.900 / 12 | rehber yazı |
| oto-servis-programi | oto servis programı | 700 / 15 | seçim yazısı |
| fatura-vade-takibi | fatura vade takibi | 300 / 8 | rehber yazı |
| emlak-ofisi-on-muhasebe | emlak ofisi ön muhasebe | 150 / 5 | sektör yazısı |
| on-muhasebe-maliyeti | ön muhasebe maliyeti | 400 / 20 | maliyet yazısı |
| invoicing-software-for-contractors | invoicing software for contractors | 1.000 / 20 | sektör yazısı (EN) |

Dalga planından çıkan genel kurallar:

- Sektör yazıları aynı akışı tekrarlamasın: her sektörün kendine özgü ayrıntısını öne çıkarın (uydurma örnek: oto serviste parça ve işçilik ayrımı, emlak ofisinde komisyon faturası, kuaförde günlük kasa kapanışı). Sektörün kendi mevzuatı ya da gizlilik kuralı varsa (ör. sağlıkta hasta verisi) ona ayrı bir cümle ayırın.
- Ana kelime ticari sayfanın baş terimi olamaz; yakın ama farklı niyetli bir kelime seçin (uydurma örnek: "invoicing software" modül sayfasının sorgusu, yazıya "invoicing software for contractors" verilir).
- Dalga bir kümeye yeni yazılar ekliyorsa çapa kurallarını aynı gün güncelleyin: o kümedeki çapalar doğru ticari sayfaya gitsin.
- Okuma ölçütünü ve tarihini brifle birlikte yazın (8.4).

### 8.4 Seçim yöntemi ve başarı ölçütü

**Seçim:** toplu hacim sorgusu (partiler hâlinde) + yan kelime genişletme + sektördeki bir sitenin organik sıralamaları. Ardından mevcut yazılar, site sayfaları, korunan sorgular ve birleştirilen konularla çakışanlar elenir (3.1).

Bir dalgada iki tür yazıyı dengeleyin: hacimli bilgi yazıları iç linkle modül/çözüm sayfalarına trafik taşır; "program/yazılım" yazıları doğrudan alıcı niyetlidir.

**Başarı ölçütü şablonu** (sayıları kendi sitenize göre koyun):

- 28 gün sonra N yazının en az %75'i dizinde.
- Dalganın toplam gösterimi en az X.
- En az 3 yazı kendi ana sorgusunda ilk 20'de.
- 90 günde büyük sorgulardan en az biri ilk 10'da.
- Mevsimlik yazı yalnız sezon içindeki gösterimle okunur.

Yayından bir gün sonra yazıların bir kısmı kendiliğinden dizine girebilir. Kalanlar için dizine ekleme isteklerini kota sırasına koyun; kota dolunca kalanları ertesi günün sırasına alın ([07](07-dizine-ekleme-ve-tarama.md)).

### 8.5 Dalgalardan çıkan genel dersler

| Durum | Ders |
|---|---|
| Aynı gün çok sayıda yazı yayınlamak | Bir gün sonra yazıların önemli kısmı "taranmış, dizine eklenmemiş" kalabilir. Dizin için iç link ve istek sırası şart; büyük dalgayı partilere bölün. |
| Brif yazılırken site sayfalarının başlıkları kontrol edilmedi | Kendi sayfanızın başlığındaki terim yazıya hedef verilirse konular son anda değişir. Dalgayla çakışan kelimeleri keyword aracınızda pasife alın (06, bölüm 11). |
| Kısa yazılar | Ticari dalga yazılarında 1.600-2.200 kelime makul bir aralıktır; 1.200-1.800 kelimelik yazılar rakip sayfaların kapsamına yetişmeyebilir. |
| Görsel adresi yüklemeden önce kontrol edildi | CDN 404'ü önbelleğe alır; görselleri yeni adla (`-v2`) yeniden yüklemek gerekir (06, bölüm 5). |
| Toplu fotoğraf üretimi | Görsellerin bir kısmı gözle kontrolde yeniden üretilir; takvime pay bırakın (bölüm 12). |

---

## 9. İçerik kalitesi ve iddia güvenliği

### 9.1 IDDIALAR.md

Site başına bir `IDDIALAR.md`: ürün hakkında **yazılabilecek her şeyin** tek kaynağı. Şablon: `sablonlar/IDDIALAR-sablonu.md`. Yapısı:

- **Kaynak ve tarih:** her maddenin hangi kararla, hangi tarihte netleştiği.
- **Yazılabilir:** modül modül, özellik özellik, ürün ekibinin onayladığı ifadeler. Rakamlar yalnız buradaki biçimiyle ("pakete göre 5'e kadar"; "hazır paketlerde 5" değil).
- **Yazılmaz:** üründe olmayan özellikler, "yakında" olanlar, sertifikalar, sunucu konumu, kullanılan model/sağlayıcı, müşteri adları, ürün için her türlü oran ve rakam, rakip adları, yaşanmamış deneyim.
- **Yazım:** marka adının yazılışı, kullanılmayan kelimeler (ör. okurun yanlış anladığı ya da eski bir çağrışımı olan bir ürün kelimesi yerine ekibin seçtiği güncel ad).
- **Makine kuralları:** `check-claims.mjs`'in okuduğu JSON blok.

Ürün değiştikçe güncelleyin. Bir özellik canlıya çıktığında tarihle eklenir (ör. "X entegrasyonu (YYYY-AA-GG)"); sitede henüz anlatılmayan özellik sormadan yazılmaz.

### 9.2 check-claims ve insan okuması

```
node betikler/check-claims.mjs <taslak-klasörü> --kurallar IDDIALAR.md
```

- Metin `title`, `metaTitle`, `metaDescription`, `excerpt` ve gövdeden çıkarılır, cümlelere bölünür.
- **Her yerde yasak** kurallar her cümlede aranır ("uçtan uca şifreleme", "binlerce eş zamanlı", uptime oranı, yaşanmamış deneyim kalıpları).
- **Marka cümlesinde yasak** kurallar yalnız markadan söz eden cümlelerde aranır (sertifika, sunucu, model/sağlayıcı adı, olmayan özellik, oran/rakam).
- Markadan söz eden tüm cümleler `marka-cumleleri.md` dosyasına yazılır. **İnsan yayından önce yalnız bu listeyi okur.** Marka 8 cümleden fazla geçiyorsa uyarı verir: yazı tanıtım yazısına dönmesin.
- İçindekiler tablosunda nokta olmadığı için başlıklar tek "cümle"ye yapışır ve yanlış alarm üretir (marka adı ile "sunucu" aynı cümleye düşer). Betik varsayılan olarak `<nav>` bölümünü çıkarır.

Önemli: makine denetimi yasakların **bir kısmını** yakalar. Toplu iddia temizliklerinde asıl sorunlar genellikle denetimin yakalamadığı anlamsal iddialardır (olmayan bir akışı varmış gibi anlatmak); bunlar marka cümlelerinin tek tek okunmasıyla bulunur.

### 9.3 Eski yazılarda sık rastlanan yanlış iddia tipleri

Özellikle otomatik üretilmiş eski yazılarda aşağıdaki kalıplar sık çıkar. Tablo genel kalıpları gösterir; "ne zaman yanlış" sütununu kendi ürününüzün gerçeğine göre okuyun ve `IDDIALAR.md`'ye işleyin.

| Yanlış iddia kalıbı | Ne zaman yanlış | Doğru ifade / işlem |
|---|---|---|
| "gerçek zamanlı analiz", "anlık uyarı" | Analiz sonradan (ör. gün sonunda) yapılıyorsa | "gün sonunda rapor" |
| "uçtan uca şifreleme" | Belgesi yoksa ya da teknik olarak doğru değilse | "aktarımda ve depolamada şifrelenir" (doğruysa) |
| "binlerce eş zamanlı kullanıcı", "sınırsız kullanıcı" | Ölçülmediyse ya da paket sınırı varsa | Paket tablosundaki biçim ("pakete göre N'e kadar; kurumsal tekliflerde artar") |
| veri merkezi, yerel sunucu, çoklu bölge | "Altyapı yazılmaz" kararı varsa | cümle çıkarılır |
| ISO 27001, SOC 2 | Sertifika yoksa | cümle çıkarılır |
| Olmayan entegrasyon, kanal ya da modül | Üründe yoksa | çıkarılır |
| "%70 tasarruf", "%99,9 uptime" | Kaynaksız ürün rakamı | çıkarılır |
| "Yayın Kurulu" gibi kurum adlı yazar kartı | Gerçek yazar yokmuş gibi görünür, güven kırar | kart kaldırılır, gerçek yazar gösterilir |
| Sonradan aktarılan veriyi anlık gibi anlatmak | Aktarım işlem bitince ya da gece yapılıyorsa | "kayıtlar işlem bitince aktarılır" |
| "her kullanımdan öğrenir" | Kullanıcı verisi model eğitiminde kullanılmıyorsa | "verdiğiniz kurallar ve belgelerle çalışır" |

Çalışma düzeni (yöntemi kopyalayın): değişiklikten önce her gövdenin yedeği (`tr/`, `en/`), değişiklik listeleri (`edits-*.json`, her `old` sunucudaki gövdede tam bir kez geçmeli), içindekiler çıkarılarak check-claims, uygulama kaydı (`apply.log`). Araç: `betikler/blog-api-istemcisi.mjs duzelt` (06, bölüm 10). Temizlikten sonra değişen adresleri IndexNow'a bildirin; gövde dışında hiçbir alanı ve yayın tarihini değiştirmeyin.

### 9.4 Mevzuat ve rakam doğrulama

- Her olgu (tarih, rakam, kurum kararı, yürürlük, madde numarası) **birincil kaynakta** doğrulanır: mevzuat metni, Resmî Gazete, kurumun kendi duyurusu, resmî istatistik, platformun kendi yardım/değişiklik sayfası. Haber siteleri yalnız konu bulmak içindir.
- Her taslağın yanında bir `sources.md`: olgu, birincil kaynak adresi, kaynakta görülen ifade, kaynağın tarihi. Yazı bu listeye dayanır.
- **Madde numarası yazacaksanız metni açıp görün.** Bir yönetmeliğin güncel metni mevzuat bilgi sisteminde farklı bir numarayla durabilir; arama sonucunda ilk bulunan numara eski ya da yanlış metne gidebilir. Bazı mevzuat sayfalarında metin yalnız sayfanın gömülü çerçeve (iframe) adresinden okunabilir.
- Açamadığınız kaynaktan rakam yazmayın; cümleyi rakamsız kurun.
- Kaynaklar çelişiyorsa bunu açıkça yazın ya da bilgiyi kullanmayın.
- **Dış hizmet fiyatı yazılmaz** (kaynakla bile olsa); "fiyatı belirleyen etkenler" anlatılır. Resmî veri (asgari ücret, SGK prim oranı, resmî tarife) hizmet fiyatı değildir, kaynağıyla yazılabilir.
- Temsili örnekler "temsili örnek" diye işaretlenir.
- Kişi alıntısı yalnız kaynakta birebir geçiyorsa yapılır.

### 9.5 Hukuki ve mali içerik notları

- Mevzuata değinen her yazının sonundaki tarihli bilgilendirme notuna şu cümle eklenir: "Bu yazı hukuki danışmanlık değildir; kendi durumunuz için uzmana danışın."
- Maaş/maliyet yazılarına "mali müşavirinize danışın" notu eklenir.
- **Hukukçuya baktırın:** şablon metin, iskelet ya da tablo içeren hukuk yazıları. Tipik örnekler: ihtarname ya da dilekçe iskeleti, KVKK hukuki sebep tablosu, bir kutlama ya da bilgilendirme iletisinin ticari ileti onayı (İYS) gerektirip gerektirmediği, hatırlatma mesajları için izin.
- Ürünün kendisini ilgilendiren hukuk soruları (ör. bir rapor özelliğinin bir yasadaki tanıma girip girmediği) blogda yorumlanmaz; ürün ve hukuk ekibine iletilir.

### 9.6 Dış link kuralları

- Yalnız birincil kaynaklara, `target="_blank" rel="noopener"`.
- Sitenizin "ölü dış link" listesini tutun. Tipik örnekler: botlara ve bazı tarayıcılara açılmayan resmî alan adları (bu durumda aynı metnin mevzuat bilgi sistemindeki kopyasına link verin), sitenizin düz metne çevirdiği kısa link ya da mesajlaşma bağlantıları.
- Bot korumalı siteler otomatik denetime 401/403/429 döner (bazı kamu istatistik siteleri, meslek kuruluşları, büyük platformların yardım sayfaları, standart kuruluşları, araştırma şirketleri). Bu **kırık link değildir**; uyarı olarak raporlanır, gerçek tarayıcıda açılıyorsa bırakılır. Tarayıcıda da açılmayan kaynak bağlantısız düz metin olarak bırakılır.
- Bazı platformlar tarayıcı başlıkları olmadan her isteğe 400 döner; denetimde `sec-fetch-*` ve `upgrade-insecure-requests` başlıklarını gönderin (`betikler/canli-dogrulama.mjs` bunu yapar).

---

## 10. Konu ilgi kuralı (KONULAR.md)

Sık yapılan hata: ilgi kuralını çok geniş yazmak ("müşterilerimizi etkileyen her şey"). Günlük otomasyon bu durumda ürünle bağı zayıf konular üretir (uydurma örnek: ön muhasebe yazılımının bloguna genel bir taksitli satış düzenlemesi) ve işletme sahibi haklı olarak "ürünle ne alakası var?" der. Kuralı şöyle yazın:

**İlgi şartı:** gelişmenin **kendisi** ürünün işiyle ilgili üç alandan birinde olmalı. Yazının bir bölümünde bağlanabiliyor olması yetmez. Uydurma örnek ürün için üç alan: (1) faturalama ve e-belge işi, (2) vergi ve kayıt tutma mevzuatı, (3) küçük işletmenin tahsilat ve nakit yönetimi araçları.

**Test sorusu:** "Bu gelişme, bir işletmenin fatura kesme, kayıt tutma ya da tahsilat biçimini doğrudan değiştiriyor mu?" Cevap "işletme sahibinin bunu da bilmesi iyi olur" düzeyindeyse konu alakasızdır.

**Alakasız konu yerine gün atlanır.** Alakasız bir yazı, boş bir günden kötüdür. Ajan atladığı günün nedenini `SUMMARY.md`'ye yazar.

Kural sıkılaştırıldığında yapılacaklar: ilgi şartına uymayan taslakları reddedin; yeni kurala göre alakasız kalan yayındaki yazıları ilgili sayfalara 308 ile yönlendirin; her taslağın özetine tek cümlelik "ilgi gerekçesi" satırını zorunlu yapın (yazılamıyorsa konu alakasızdır).

`KONULAR.md`'nin diğer bölümleri:

- **Yazılmayacaklar listesi** (ürünün işine dokunmayan genel tüketici/ticaret hukuku, genel ceza artışları, bir sektörün kendi ürün düzenlemesi, genel bilişim haberleri).
- **Kategoriler ve haftalık dağılım** (uydurma örnek: e-belge 2, vergi ve mevzuat 2, tahsilat 2, işletme yönetimi 1). Haftalık sayı **takvime göre** sayılır: yayın gününden önceki 7 günde yayımlananlar. "Son 7 yazı"ya göre sayılırsa, tek günde birkaç yazı çıktığında ya da gün atlandığında kategori kilitlenir ve otomasyon günlerce konu seçemez (06, bölüm 6.7).
- **Konu seçme kuralları:** son 7 gün (gerekirse 14, en fazla 30), ülke etkisi, birincil kaynak, tekrar yok, ticari sayfalarla yarışmayan ana kelime, sezon kancası yalnız resmî veri varsa.
- **Birincil kaynak listesi** (ülke kurumları, AB/ABD kurumları, platformların değişiklik kayıtları).
- **Makine blokları:** `korunan-sorgular` ve `haber-kancalari` (check-overlap okur).

Şablon: `sablonlar/KONULAR-sablonu.md`.

---

## 11. Yazı yapısı, meta alanları ve yazı sonu CTA bölümü

### 11.1 Gövde yapısı

Çoğu blog API'si ve CMS gövdeyi temizler (sanitize): `style` ve `<script>` silinebilir, `class` ve `id` genellikle korunur. Kendi servisinizde neyin korunduğunu bir deneme taslağıyla görün. Bu rehberde site, gövdedeki `post-*` sınıflarını biçimlendirir; önek `SINIF_ONEKI` ortam değişkeniyle değişir (06, bölüm 14). Gövde iskeleti:

```html
<div class="post-reading-time"><span>N dk okuma</span></div>
<p><strong>Soruyu doğrudan cevaplayan ilk cümle (ana kelime burada).</strong> Devamında 2-3 cümle.</p>
<nav class="post-content-nav" aria-label="İçindekiler"><h2>İçindekiler</h2>
<ul><li><a href="#bolum-1" class="post-toc-link">Bölüm</a></li></ul></nav>

<h2 id="bolum-1">Bölüm başlığı</h2>
<p>Metin.<sup>1</sup></p>
<figure><img src="https://<ALAN_ADI>/uploads/<dosya>.webp" alt="..." width="1600" height="900" /><figcaption>Kısa altyazı.</figcaption></figure>
<table class="comparison-table responsive-table content-table">...</table>
<aside class="post-inline-faq"><p>Hızlı Bilgi</p><p>Soru?</p><p>Kısa cevap.</p></aside>
<aside class="post-callout"><p><span>!</span>Uyarı başlığı</p><p>Açıklama.</p></aside>

<div class="post-faq-section"><h2 id="sss">Sıkça Sorulan Sorular</h2>
<div class="post-faq-item"><h3>Soru?</h3><div class="post-faq-answer">Cevap.</div></div></div>

<section class="post-references-section"><h2>Kaynakça</h2>
<ol class="post-references"><li><span>Kurum</span>: <a href="https://..." target="_blank" rel="noopener">Kaynak (tarih)</a></li></ol></section>
<div class="post-disclaimer"><strong>Bilgilendirme:</strong> Bu yazı, <tarih> itibarıyla ...</div>
```

Zorunlu öğeler (denetim sayar): okuma süresi, kalın giriş, içindekiler (içerikteki tüm h2/h3'lerde küçük harfli `id`, içindekiler linkleri bir `id`'ye gider), en az 1 tablo, en az 2 `post-inline-faq`, kontrol listesi, 4-5 soruluk SSS, en az 3 kaynaklı numaralı kaynakça (her `<sup>N</sup>` bir kaynağa, her kaynak en az bir `<sup>`'a karşılık gelir), tarihli bilgilendirme notu, gövdede en az 2 kendi görseliniz, en az 2 site sayfasına link. Gövdede `h1` yok (başlık şablondan gelir). Bazı servisler `<ol start>` gibi öznitelikleri siler; numaralı listeyi buna göre kurun.

Kalıcı yazıların bölüm sırası: kalın giriş → içindekiler → kısa cevap/tanım → adım adım / seçim kriterleri → örnekler veya karşılaştırma tablosu → kontrol listesi → "Bu iş <ürün türü> ile nasıl kolaylaşır?" (150-250 kelime, yalnız `IDDIALAR.md`, satış dili yok) → tek cümlelik harekete geçirme → SSS → kaynakça → bilgilendirme notu.

Haber yazılarının bölüm sırası: ne oldu (3-5 madde özet) → kimleri etkiliyor → işletmeniz için ne anlama geliyor → şimdi ne yapmalı (kontrol listesi) → (uygunsa kısa) ürün bölümü → SSS → kaynakça → not.

### 11.2 meta.json

```json
{
  "slot": "YYYY-MM-DD",
  "locale": "tr",
  "slug": "turkce-karaktersiz-kucuk-harf-tireli",
  "title": "Arama niyetine tam cevap veren başlık (en fazla 90-95 karakter)",
  "metaTitle": "Arama sonucu başlığı, ana kelime başta (en fazla 60)",
  "metaDescription": "120-160 karakter; ana kelime, somut fayda",
  "excerpt": "Liste ve paylaşımlarda görünen 1-2 cümle",
  "primaryKeyword": "ana kelime",
  "tags": ["kutuyu belirleyen 3-5 etiket"],
  "keywords": "virgülle ayrılmış 6-10 kelime",
  "cover": { "file": "<slug>-kapak.webp", "alt": "Kapak görselini anlatan açıklama" },
  "category": "kategori",
  "sources": ["birincil kaynak adresleri"]
}
```

Ana kelime başlıkta, `metaTitle`'da, ilk paragrafta ve en az bir h2'de doğal geçer; yan kelimeler h2/h3 ve SSS'te. Doldurma yok. Slug yalnız küçük harf, rakam, tire; en fazla 80 karakter.

Dikkat: Sitenizde yazı sayfasının `<title>`'ının hangi alandan geldiğini kontrol edin. Şablon `metaTitle` yerine `title`'ı kullanıyorsa uzun başlıklar arama sonucunda kesilir. Başlık üretimine bir karakter sınırı (ör. 65) koyun ve uzun başlıklar için elle kısaltma listesi tutun.

### 11.3 Yazı sonu CTA bölümü

- Siteniz her yazının sonuna kendiliğinden bir harekete geçirme bölümü koyuyorsa (ör. "ürünü 3 adımda kurun" + kayıt butonu; yazının kutu sayfasından doğru ürünü seçen ve gerçek ürün ekran görüntüsü gösteren bir bölüm), yazar yazıya ayrıca kayıt butonu ya da "ücretsiz deneyin" kutusu **eklemez**.
- Yazının içindeki tek harekete geçirme: SSS'den önce **tek cümle, tek link**, yazının talep sayfasına. Başka yerde tanıtım yok.
- Sık yapılan hata: otomatik üretilen yazılarda CTA butonunun markanın ana sayfasına gitmesi ("Daha Fazla Bilgi Al"). Ana sayfaya giden genel CTA talep getirmez; CTA'yı konuya en yakın ticari sayfaya bağlayın.

---

## 12. Görsel üretimi

### 12.1 İki yol

| Yol | Ne zaman | Araç |
|---|---|---|
| **HTML şablondan bilgi görseli** | Haber yazıları: takvim, akış, kontrol listesi, "kim etkilenir" kartları | Hazır HTML şablonlar (kapak 1600×900, kartlar, akış, zaman çizelgesi, liste) + başsız Chrome ile ekran görüntüsü + WebP'ye çevirme |
| **Gerçekçi fotoğraf + logo** | Kalıcı ticari yazılar | `betikler/gemini-gorsel.mjs` |

HTML şablon kuralları: palet ve fontları değiştirmeyin; görseldeki her tarih ve rakam `sources.md`'de olsun; renk tek başına anlam taşımasın (✓/✕/! ve metin de kullanın); "yapay zekâ şablonu" kalıplarından kaçının (parlama/radyal gradyan zemin, ızgara deseni, harf aralığı açılmış büyük harfli etiketler, gradyan metin, emoji, robot/beyin/devre kartı çizimi). Render sonrası PNG kopyasını açıp taşma, kırpılma, Türkçe karakter sorunu ve altta fazla boşluk kontrol edin.

### 12.2 Gemini ile fotoğraf + logo

Her yazıda 3 fotoğraf: 1 kapak + gövdede 2. Hepsi 1600×900.

```
GEMINI_API_KEY=... node betikler/gemini-gorsel.mjs \
  --model <MODEL_ADI> --boyut 1600x900 \
  --istem "<İngilizce sahne tarifi>" \
  --logo-dosyasi <logo.png> --logo-yeri "printed small on the white coffee mug on the desk" \
  --cikti <slug>/images/<slug>-kapak.webp
```

- Sahne istemi **İngilizce** yazılır. Betik kendi stilini ekler: gerçekçi editoryal stok fotoğraf, doğal ışık, yerel küçük işletme/ofis ortamı (`--ortam` ile değişir), ekranlar okunmaz, hiçbir yerde yazı/marka/tabela yok.
- Sahne yazının konusuna **doğrudan** uysun (uydurma örnekler: oto serviste tezgâhta iş emri yazan teknisyen; emlak ofisinde dosyalara bakan ofis yöneticisi).
- Logo ikinci bir çağrıyla eklenir: ilk fotoğraf + logo dosyası + "logoyu şu nesneye küçük, doğal, perspektife uygun yerleştir, başka hiçbir şeyi değiştirme" talimatı. Bu yüzden sahne isteminde logonun konacağı nesne **açıkça** bulunmalı: "a laptop with its lid facing the camera", "a white ceramic coffee mug on the desk", "a smartphone lying face down showing its back case", "a closed notebook on the desk".
- `--logo-yeri` örnekleri: "as a small matte sticker on the back of the laptop lid facing the camera", "printed small on the white coffee mug on the desk", "as a small sticker on the back of the smartphone case", "printed small on the cover of the closed notebook".
- **Kapakta logo zorunlu**; gövdede en az birinde, doğal duruyorsa.
- Logo yalnız simgedir (yazısız); görsele marka adı yazdırılmaz.
- Laptop kapağına konan logo bazen yan döner; kupada genellikle daha düzgün çıkar. Logo bozuk çıkarsa başka bir nesneye koyun.
- Çıktılar: `<ad>.webp` (kalite 84, yayına giden), `<ad>.png` (gözle kontrol için), logolu ise `<ad>-logosuz.png`.
- Toplu üretim: plan dosyası ile (`--plan`, örnek: `sablonlar/gorsel-plani-ornek.json`). 5 eşzamanlı üretim makul bir başlangıçtır; API kotanıza göre ayarlayın (`--esz`).
- Model adı parametredir; güncel görsel modelinin adını Gemini API belgelerinden alın. Model adı değişirse yalnız parametreyi (`--model` ya da `GEMINI_GORSEL_MODELI`) değiştirin.
- Anahtar yalnız `GEMINI_API_KEY` ortam değişkeninden okunur; ekrana, loga, depoya yazılmaz.

### 12.3 Marka yüzleri (referans yüz) yöntemi

Blog fotoğraflarında kişileri hep **aynı iki yüzle** (ör. bir erkek, bir kadın) üretmek görsellere tutarlı bir marka dili kazandırır: okur aynı kişileri farklı sahnelerde görür.

Yöntem:

1. İki kişinin net, önden çekilmiş fotoğrafı alınır. **Kişilerin yazılı onayı alınır.** Dosyalar kısıtlı izinle (yalnız sahibi okur) tutulur; depoya, loga, rehbere, paylaşılan klasöre kopyalanmaz.
2. Üretimde referans görseller isteğe eklenir: `--yuz "the man=<dosya>" --yuz "the woman=<dosya>"`. Sahne isteminde kişilere aynı adla seslenilir: "The man ...", "The woman ...".
3. Talimat: yüz hatları birebir aynı kalsın; referanstaki kıyafet, takı, saç aksesuarı, çiçek ve arka plan kopyalanmasın; sahneye uygun gündelik iş kıyafeti giysinler; diğer kişiler küçük ve bulanık kalsın.
4. Model referanstaki saç modelini her görselde tekrarlıyorsa o kişi için yalnız **yüzü** referans alın. Betikte `--yalniz-yuz "the woman"` saçı listeden rastgele seçer; `--sac` ile elle verilir.
5. Tek ve gündelik olmayan (ör. stüdyo ışığında, makyajlı) bir referansla benzerlik zayıf kalabilir. Mümkünse her kişi için 2 gündelik referans kullanın; betik aynı etikete birden fazla `--yuz` dosyası kabul eder.
6. Yakın çekim/avatar için `--portre` (arka plan bulanık), oran 1:1.

Hukuk notu (doğrulanmadı): gerçek kişilerin yüzünden sentetik görsel üretiyorsanız kişilerin onayı şarttır; hedef pazarda yapay zekâ ile üretilmiş görsellerin etiketlenmesine dair bir yükümlülük olup olmadığını (ör. AB Yapay Zeka Yasası'nın şeffaflık kuralları) hukukçunuza sorun.

### 12.4 Her üretimden sonra gözle kontrol

PNG kopyasını açın ve beş soruyu sorun:

1. Görselde harf, yazı, rakam, tabela var mı?
2. Eller, yüzler, nesneler doğal mı? Aynı yüz iki kez çıktı mı?
3. Logo doğru mu (şekil ve renk doğru; bozuk, ters, fazla büyük ya da iki tane değil)?
4. Ekranlar okunmuyor mu?
5. Sahne yazıyla ilgili ve hedef ülkede geçiyor gibi mi?

Sorun varsa istemi düzeltip yeniden üretin (en fazla 4 deneme). Toplu üretimde bütün görselleri bir kontak sayfasında yan yana görün. Toplu üretimde görsellerin bir kısmının yeniden üretilmesi olağandır; takvime pay bırakın.

### 12.5 Yaygın hatalar ve istem düzeltmeleri

| Hata | İsteme eklenen düzeltme (İngilizce) |
|---|---|
| Laptopta tanınır üretici logosu | "a plain unbranded matte gray laptop with no logo or apple mark anywhere on its lid" |
| Aynı yüz iki kez (iki kişi aynı yüzle) | "exactly two people"; üçüncü kişi gerekiyorsa "a third colleague seen from behind, out of focus" |
| Kâğıtta/tahtada okunur İngilizce yazı | "the text on the pages is tiny and unreadable, no visible headings or words"; "plain walls, no whiteboard, no posters" |
| Kulaklık takılıyken elde ahize | "wearing a wireless headset (no handheld phone)"; "the handset stays in its cradle" |
| Sahnede çocuk | "in a small office with only adults ... No children anywhere." |
| Yabancı sokak/şehir görünümü | "Turkish concrete apartment buildings" (kendi ülkenizin yapı tarifini yazın) |
| Evden çalışma sahnesi ofise dönüşüyor | "Nobody else is in the room; this is clearly a private home, not an office." |
| Ekranda okunur arayüz | "screen angled away from the camera" (betik stili zaten ekler; yine çıkarsa sahneye de yazın) |
| Logo laptop kapağında yan dönmüş | Logoyu kupaya ya da kapalı deftere taşıyın |
| Referanstaki kıyafet/takı kopyalanmış | Betik talimatı ekler; yine çıkarsa sahneye kıyafeti açıkça yazın ("wearing a navy work shirt") |

### 12.6 Alt metin, altyazı, dosya adı

- **Alt metin** sahneyi anlatır; kişi yalnız "kadın" / "erkek" ve yaptığı işle anlatılır. Saç ya da yaş yazılmaz ("kıvırcık saçlı", "orta yaşlı" yok).
- **Altyazı** sahneyi yazının konusuna bağlayan kısa bir cümledir. Fotoğraftaki kişi müşteriniz ya da çalışanınız gibi tanıtılmaz. Altyazıya "yapay zekâ ile üretildi" notu yazıp yazmamak şirket ve hukuk kararıdır; kendi pazarınız için 12.3'teki hukuk notuna bakın.
- **Dosya adı** slug'la başlar, küçük harf ve tire: `<slug>-kapak.webp`, `<slug>-<sahne>.webp`. Aynı adı iki yazı kullanmasın.
- Gövdede: `<figure><img src="https://<ALAN_ADI>/uploads/<dosya>.webp" alt="..." width="1600" height="900" /><figcaption>...</figcaption></figure>`.
- **Yeni görselin canlı adresine yüklemeden önce istek atmayın** (CDN 404'ü saatlerce önbelleğe alabilir; 06, bölüm 5).

---

## 13. İçerikte kişi adları

- Örnek diyaloglarda, temsili senaryolarda, demo ekranlarında rastgele ad uydurulmaz. Şirket birkaç **sabit kurgu ad** seçer ve hep onları kullanır.
- Örneğin iki kadın ve bir erkek adı seçip soyadlarını aynı tutabilirsiniz; yalnız ad geçecekse ilk ad yeterlidir. Ekibiniz kendi sabit adlarını seçsin ve `IDDIALAR.md`'nin "Yazım" bölümüne yazsın.
- İşletme adı uydurulmaz: "bir oto servis", "bir emlak ofisi" denir.
- Telefon numarası gerekiyorsa açıkça kurgu olduğu belli bir biçim kullanılır.
- Gerçek müşteri adı ve vakası yalnız yazılı izinle yazılır.

---

## 14. Rakip anma kuralları

| Yer | Kural |
|---|---|
| Blog yazıları | Rakip marka haber konusu yapılmaz, adı geçmez, karşılaştırma yapılmaz. Kapsamı geniş tutun: sektör yazılımı firmaları, altyapı sağlayıcıları ve operatörler dahil **hiçbir firma adı yok**. Platform adları (Google, Apple, Meta gibi) konunun kendisiyse yazılır. |
| Blogda fiyat | Rakibin ya da herhangi bir dış hizmetin fiyatı yazılmaz; "fiyatı belirleyen etkenler" anlatılır. |
| Karşılaştırma sayfaları | Ayrı sayfa tipidir. Rakip bilgisi yalnız rakibin kendi sitesinden/dokümanından ve **tarihli** alınır; kaynaklar sayfada düz metin (bağlantısız); rakip kötülenmez; doğrulanamayan ya da çelişen bilgi (ör. iki farklı müşteri sayısı) kullanılmaz; fiyatlar belli aralıkla (ör. 3 ayda bir) yeniden okunur. Fiyat tablosu koymak ayrı şirket kararıdır. |
| Ürün sayfaları | Entegrasyon ortakları (altyapı, CRM, ödeme) yalnız `IDDIALAR.md`'de yazıldığı biçimde anılır. |
| Model/sağlayıcı haberleri | Yazılabilir, ama ürünle hiçbir ilişki kurulmaz (ürünün bu modeli kullandığı ima edilmez). |

---

## 15. Yeni bir site için uyarlama kontrol listesi

1. [ ] `KONULAR.md`'yi şablondan doldurun: okur, üç ilgi alanı, yazılmayacaklar, kategoriler, birincil kaynaklar, korunan sorgular.
2. [ ] `IDDIALAR.md`'yi ürün ekibiyle birlikte doldurun; makine kuralları bloğunu markanıza göre düzenleyin.
3. [ ] `SAYFALAR.md`'yi yazın: link verilecek sayfalar, çapa tablosu, birleştirilen konular, `site-sayfalari` bloğu.
4. [ ] Sitenizde "çapa metnine göre link yeniden yazımı" ve "gösterimde iddia düzeltme" katmanı var mı? Yoksa önce onları kurun ya da yazarın verdiği adresin aynen kalacağından emin olun.
5. [ ] GSC'de son 90 günü çekin, bölüm 4'teki analizi yapın; çekirdek ticari sorguları ve sahibi olan sayfayı belirleyin.
6. [ ] Yamyamlık taraması: her çekirdek sorguda kaç sayfanız gösterim alıyor? Birleştirme planı.
7. [ ] Kelime araştırması (bölüm 2) → `KELIMELER.md`.
8. [ ] İlk dalganın `BRIEF.md`'si; kanıt defterine hipotez ve ölçüt.
9. [ ] Görsel kararı: HTML şablon mu, fotoğraf mı? Fotoğrafsa logo dosyası, marka yüzleri ve onaylar.
10. [ ] Sabit kurgu adlar ve rakip kuralları `IDDIALAR.md`'de.
