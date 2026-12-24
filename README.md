# SEO + GEO Rehberi

Bir web sitesini hem arama motorlarında (SEO) hem de yapay zekâ cevaplarında (GEO: ChatGPT, Gemini, Google AI Modu, Bing/Copilot) görünür kılmak için uçtan uca, uygulanabilir bir yöntem. Rehber, gerçek bir ticari sitede baştan sona uygulanmış bir çalışmadan genelleştirildi. Şirket, müşteri ve kişi bilgileri çıkarıldı. Geriye yöntem, araçlar, betikler, şablonlar, kurallar ve dersler kaldı.

Bu repoyu indirip kendi sitenize ya da müşterilerinizin sitelerine uygulayabilirsiniz. Ticari kullanım serbesttir (bkz. [Lisans](#7-lisans)).

**Kimin için:** kendi sitesinin trafiğini büyütmek isteyen ekipler, SEO/GEO hizmeti veren ajanslar ve serbest çalışanlar, çok siteli bir içerik platformu kurmak isteyen ürün ekipleri.

**Ne varsayar:** örnek kodlar Next.js (App Router) içindir. Yöntemin kendisi her teknolojide çalışır; kod örneklerini kendi çatınıza çevirmeniz gerekir. Yapay zekâ destekli işler için [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) ve açık kaynak skill setleri kullanılır ([01](01-repolar-ve-kurulum.md)).

> Bu repoda hiçbir anahtar, şifre, token ya da sunucu adresi yoktur. Gizli değerler sizin kasanızda (ortam değişkeni, parola kasası) durur. Örneklerdeki `<ALAN_ADI>`, `<SITE_ANAHTARI>`, `<GSC_MULKU>` gibi açılı ayraç içindeki değerler yer tutucudur; kendi değerlerinizle değiştirin. Repoya katkı yaparken de bu kurala uyun.

---

## 1. Bu rehberle neler yapılır

| Alan | Rehberde ne var | Dosya |
|---|---|---|
| Kurulum | İndirilecek repolar, Claude Code skill ve ajanları, isteğe bağlı API'ler, lisans notları | [01](01-repolar-ve-kurulum.md), [02](02-skill-ve-ajan-katalogu.md) |
| Ölçüm | Search Console, GA4, Bing Webmaster, IndexNow, Yandex Metrica, Clarity, Semrush; raporlama betikleri | [03](03-olcum-altyapisi.md) |
| Teknik SEO | Tek dosyada site bilgisi, sayfa başına metadata, hreflang, robots ve yapay zekâ botları, site haritası, JSON-LD, llms.txt, IndexNow, yönlendirmeler, iç bağlantı kuralları, HTML hafifletme; kontrol listeleri | [04](04-teknik-seo.md) |
| Anahtar kelime ve içerik | Ticari sorgu bulma, hacim doğrulama, kümeleme, sayfa tipleri, yamyamlık, iddia güvenliği, görsel üretimi | [05](05-anahtar-kelime-ve-icerik-stratejisi.md) |
| Blog üretimi | Brif → taslak → denetim → insan onayı → yayın → canlı doğrulama hattı; günlük otomasyon | [06](06-blog-uretim-hatti.md), [otomasyon/gunluk-blog/](otomasyon/gunluk-blog/) |
| Dizine ekleme | Toplu URL denetimi, günlük istek kuyruğu, kota, öncelik, Bing ve IndexNow | [07](07-dizine-ekleme-ve-tarama.md) |
| GEO | Sabit soru setiyle haftalık yapay zekâ görünürlüğü ölçümü, varlık sinyalleri (Wikidata, sameAs, dizin profilleri), soru → sayfa eşlemesi | [08](08-geo-yapay-zeka-gorunurlugu.md) |
| Kanıt ve rapor | Her yayını hipotez, ölçüt, taban ve okuma tarihiyle kaydetme; haftalık ve aylık rapor | [09](09-kanit-defteri-ve-raporlama.md) |
| Kurallar ve dersler | Pazarlığı olmayan kurallar ve sahada öğrenilmiş dersler | [10](10-kurallar-ve-dersler.md) |
| Platform | Yöntemi çok siteli bir SEO platformuna dönüştürme mimarisi | [11](11-cok-siteli-seo-platformu-mimarisi.md) |

---

## 2. Klasör haritası

| Dosya / klasör | İçerik | Kimin için |
|---|---|---|
| [README.md](README.md) | Bu sayfa: özet, harita, okuma sırası, ilk 90 gün, ticari kullanım, sözlük | Herkes |
| [01-repolar-ve-kurulum.md](01-repolar-ve-kurulum.md) | İndirilecek repolar, Claude Code skill ve ajanlarının kurulumu, isteğe bağlı API anahtarları, minimum ve tam kurulum, lisanslar | Geliştirici |
| [02-skill-ve-ajan-katalogu.md](02-skill-ve-ajan-katalogu.md) | Her SEO/GEO skill'i ve ajanı: ne yapar, ne zaman kullanılır, maliyeti, hangi iş için hangisi | Geliştirici, pazarlama |
| [03-olcum-altyapisi.md](03-olcum-altyapisi.md) | Search Console, GA4, Bing Webmaster, IndexNow, Yandex Metrica, Clarity, Semrush ve raporlama betikleri | Geliştirici, pazarlama |
| [04-teknik-seo.md](04-teknik-seo.md) | Site tarafındaki teknik işlerin tamamı (Next.js örneği), sıfırdan ve deploy sonrası kontrol listeleri | Geliştirici |
| [05-anahtar-kelime-ve-icerik-stratejisi.md](05-anahtar-kelime-ve-icerik-stratejisi.md) | Ticari anahtar kelime bulma, kümeleme, sayfa tipleri, yamyamlık, iç bağlantı, iddia güvenliği, görsel üretimi | Pazarlama, içerik |
| [06-blog-uretim-hatti.md](06-blog-uretim-hatti.md) | Blog API'si, günlük otomasyon, dalga yayın hattı, yayın sonrası doğrulama | Geliştirici, içerik |
| [07-dizine-ekleme-ve-tarama.md](07-dizine-ekleme-ve-tarama.md) | Yeni sayfayı Google'a ve Bing'e tanıtma; günlük istek kuyruğu, kota, öncelik | Pazarlama, geliştirici |
| [08-geo-yapay-zeka-gorunurlugu.md](08-geo-yapay-zeka-gorunurlugu.md) | Yapay zekâ cevaplarında görünürlük; ölçüm yöntemi, varlık sinyalleri | Pazarlama |
| [09-kanit-defteri-ve-raporlama.md](09-kanit-defteri-ve-raporlama.md) | Kanıt defteri, haftalık ve aylık rapor | Herkes |
| [10-kurallar-ve-dersler.md](10-kurallar-ve-dersler.md) | Değişmez kurallar ve sahada öğrenilmiş dersler | Herkes |
| [11-cok-siteli-seo-platformu-mimarisi.md](11-cok-siteli-seo-platformu-mimarisi.md) | Yöntemi birden çok site ve ekip için tek bir platforma dönüştürme | Ürün, geliştirici |
| [sablonlar/](sablonlar/) | Kopyalayıp dolduracağınız dosyalar: brif, iddia listesi, konu listesi, kanıt defteri, rapor, soru seti, Next.js örnek dosyaları | Herkes |
| [betikler/](betikler/) | Bağımlılıksız betikler: URL denetimi, GSC/GA4/Metrica raporu, IndexNow, blog API istemcisi, görsel üretimi, iddia ve yamyamlık denetimi, canlı doğrulama, Autocomplete talep ölçümü, tarayıcıda tablo okuma | Geliştirici |
| [otomasyon/gunluk-blog/](otomasyon/gunluk-blog/) | Her gün taslak üreten, denetleyen, onay bekleyen ve onaylananı yayınlayan blog otomasyonu (cron / launchd) | Geliştirici, içerik |
| [LICENSE](LICENSE), [LICENSE-ICERIK.md](LICENSE-ICERIK.md) | Kod için MIT, metinler için CC BY 4.0 | Herkes |

### Betikler bir bakışta

| Betik | Ne yapar | Anlatıldığı yer |
|---|---|---|
| `gsc-url-denetimi.mjs` | URL Inspection API ile adres listesinin dizin durumunu toplu ölçer | [07](07-dizine-ekleme-ve-tarama.md) |
| `gsc-performans.mjs` | Search Console sorgu ve sayfa performansını TSV olarak çeker | [03](03-olcum-altyapisi.md) |
| `ga4-rapor.mjs` | GA4 Data API ile kanal, sayfa ve önemli etkinlik raporu | [03](03-olcum-altyapisi.md) |
| `metrica-rapor.mjs` | Yandex Metrica raporu | [03](03-olcum-altyapisi.md) |
| `indexnow-gonder.mjs` | Adresleri IndexNow'a bildirir (Bing, Yandex) | [07](07-dizine-ekleme-ve-tarama.md) |
| `dizin-kuyrugu-guncelle.py` | Denetim sonucuna göre dizin isteği kuyruğunu önceliklendirir | [07](07-dizine-ekleme-ve-tarama.md) |
| `autocomplete-talep.mjs` | Tohum kelimelerin Google önerilerindeki varlığından ücretsiz talep sinyali çıkarır | [05](05-anahtar-kelime-ve-icerik-stratejisi.md) |
| `semrush-tablo-oku.js` | Tarayıcıda açık tabloyu (Semrush, GSC, GA4) konsoldan TSV olarak indirir | [03](03-olcum-altyapisi.md) |
| `blog-api-istemcisi.mjs` | Blog API'sinde taslak oluşturma, güncelleme, yayınlama | [06](06-blog-uretim-hatti.md) |
| `check-claims.mjs` | Taslağı iddia listesine ve yasaklı ifadelere göre denetler | [05](05-anahtar-kelime-ve-icerik-stratejisi.md), [06](06-blog-uretim-hatti.md) |
| `check-overlap.mjs` | Yeni yazının mevcut yazılarla ve korunan sorgularla çakışmasını (yamyamlık) denetler | [05](05-anahtar-kelime-ve-icerik-stratejisi.md) |
| `canli-dogrulama.mjs` | Yayındaki adreste durum kodu, başlık, robots, bağlantı ve görsel kontrolü | [06](06-blog-uretim-hatti.md) |
| `gemini-gorsel.mjs`, `gorsel-v2.mjs` | Görsel üretimi ve yayındaki görseli yeni adla değiştirme | [05](05-anahtar-kelime-ve-icerik-stratejisi.md) |

---

## 3. Rolüne göre okuma sırası

**Geliştirici:** 01 → 02 → 04 → 03 → 07 → 06 → otomasyon → 10 → 11

**Pazarlama / içerik:** README → 05 → 06 (yayın hattı bölümü) → 07 → 08 → 09 → 10 → 02 (karar tablosu)

**Yönetici / ajans sahibi:** README → 09 → 10 → 11

---

## 4. Kendi sitende ilk 90 gün

Sıra önemlidir. En sık yapılan hata, ölçüm altyapısını içerikten sonra kurmaktır: o zaman yayınların tabanı sonradan tahminle çıkarılır ve neyin işe yaradığı bilinmez.

### Gün 1-3: Ölçüm ve erişim
- [ ] Search Console'da alan adı mülkünü doğrula ve site haritasını gönder ([03](03-olcum-altyapisi.md), [07](07-dizine-ekleme-ve-tarama.md)).
- [ ] GA4'te dönüşüm olaylarını "önemli etkinlik" yap, GA4↔GSC bağlantısını kur ([03](03-olcum-altyapisi.md)).
- [ ] Bing Webmaster Tools'a siteyi ekle, site haritasını gönder, IndexNow anahtarını kur.
- [ ] Taban ölçümü al: son 28 günün marka dışı tıkı, gösterimi, sırası; dizindeki sayfa oranı; yapay zekâ görünürlüğü ([08](08-geo-yapay-zeka-gorunurlugu.md)). Kanıt defterini aç ([09](09-kanit-defteri-ve-raporlama.md)).
- [ ] Repoları ve skill'leri kur ([01](01-repolar-ve-kurulum.md)).

### Hafta 1-2: Teknik temel
- [ ] `seo-audit` ile site geneli denetim yap (pahalıdır, bir kez yeter) ya da Semrush Site Audit çalıştır.
- [ ] [04](04-teknik-seo.md) içindeki "sıfırdan teknik SEO kontrol listesi"ni bitir: metadata, hreflang, robots ve yapay zekâ botları, site haritası, JSON-LD, llms.txt, IndexNow, yönlendirmeler.
- [ ] Ürün gerçeklerini yaz: `IDDIALAR.md` (üründe olan ve olmayan her şey) ve korunan ticari sorgular listesi ([05](05-anahtar-kelime-ve-icerik-stratejisi.md), [şablon](sablonlar/IDDIALAR-sablonu.md)).

### Hafta 2-4: Ticari sayfalar
- [ ] GSC'de ilk 5'te olduğun ama tıklanmayan sorguları ve gösterimi yüksek ama sırası düşük sayfaları çıkar.
- [ ] Ticari baş terimleri (yazılım, program, fiyat, sistem, firma) ticari sayfalara ver, blog yazılarına değil. Başlık ve H1'leri buna göre düzelt.
- [ ] Eksik sayfa tiplerini aç: ürün/çözüm, sektör, rehber (pillar), karşılaştırma, ücretsiz araç, veri sayfası.
- [ ] Yamyamlık yapan blog yazılarını 308 ile birleştir, iç bağlantı kurallarını yaz.

### Ay 2: İçerik dalgaları ve dizine ekleme
- [ ] Hacimli ticari sorgulara blog dalgası planla: brif, yazım, iddia denetimi, yamyamlık denetimi, link denetimi, görsel, yayın ([06](06-blog-uretim-hatti.md)).
- [ ] Günlük blog otomasyonunu kur; onaysız yayın kapalı kalsın ([otomasyon/gunluk-blog/](otomasyon/gunluk-blog/)).
- [ ] Her yayından sonra IndexNow gönder, adresleri dizin kuyruğuna ekle; günlük kotayı her gün aynı saatte kullan ([07](07-dizine-ekleme-ve-tarama.md)).
- [ ] Varlık sinyalleri: Wikidata, sameAs, dizin profilleri ([08](08-geo-yapay-zeka-gorunurlugu.md)).

### Ay 3: Okuma ve tekrar
- [ ] Her yayını 28. gününde kanıt defterindeki ölçütle oku ([09](09-kanit-defteri-ve-raporlama.md)).
- [ ] Haftalık yapay zekâ ölçümünü sürdür.
- [ ] Çalışanı çoğalt, çalışmayanı düzelt ya da birleştir. Kendi derslerini [10](10-kurallar-ve-dersler.md) düzeninde kaydet.

---

## 5. Temel ilkeler

1. **Önce ölç, sonra değiştir.** Taban değeri olmayan değişikliğin işe yarayıp yaramadığı bilinemez. Her yayın kanıt defterine hipotez, ölçüt ve okuma tarihiyle girer.
2. **Ticari terim ticari sayfaya.** "X yazılımı", "X fiyatları" gibi sorguları blog yazısı değil, ürün ve çözüm sayfaları taşır. Blog uzun kuyruğu ve soruları karşılar, ticari sayfaya bağlantı verir.
3. **Üründe olmayan şey yazılmaz.** Her içerik `IDDIALAR.md` ile denetlenir. Ölçülmemiş rakam, sahte puan, sahte yorum, sahte basın haberi yoktur. Rakipler yalnız kendi sitelerindeki bilgiyle ve olumsuz iddia olmadan anılır.
4. **Bir sorgu, bir sayfa.** Aynı sorguyu hedefleyen ikinci sayfa açılmaz; varsa 308 ile birleştirilir.
5. **Erişemedim, yok demek değildir.** Bir araç veri döndürmezse ya da bot koruması yüzünden sayfayı göremezse gerçek tarayıcıda kontrol edilir.
6. **Canlıya alma ve canlı veri değişikliği her seferinde onaylanır.** Otomasyon taslak üretir, yayın kararını insan verir.
7. **Yapay zekâ görünürlüğü ayrı ölçülür.** Google'da iyi sıralanmak, yapay zekâ cevaplarında anılmayı garanti etmez. Soru seti sabit tutulur, haftalık ölçülür.

---

## 6. Ticari kullanım: ne gerekir, ne gerekmez

Bu repoyu indirip kurduğunuzda kendi siteniz ya da müşterileriniz için ücretli SEO/GEO hizmeti verebilirsiniz. Bunun için:

| İhtiyaç | Zorunlu mu | Not |
|---|---|---|
| Bu repo | Evet | Kod MIT, metinler CC BY 4.0 (bkz. bölüm 7). |
| Claude Code | Önerilir | Skill ve ajanlar onunla çalışır. Ücretli plan ya da API kullanımı gerekir. |
| Açık kaynak skill setleri | Önerilir | Her birinin kendi lisansı var; ticari kullanım koşullarını [01](01-repolar-ve-kurulum.md) içindeki lisans tablosundan kontrol edin. Lisansı belirtilmemiş bir repoyu ticari işte kullanmadan önce sahibinden izin alın. |
| Search Console, GA4, Bing Webmaster | Evet | Ücretsiz. Her site için sitenin sahibi erişim verir. |
| Semrush ya da benzeri | Hayır | Hacim ve rakip verisini hızlandırır. Ücretsiz yol: GSC gösterimi + Autocomplete talep sinyali ([05](05-anahtar-kelime-ve-icerik-stratejisi.md)). Ücretli aracın verisini aracın kendi kullanım koşullarına uygun kullanın. |
| Görsel üretim API'si | Hayır | İsteğe bağlı; kendi anahtarınızla. |
| DataForSEO vb. ücretli API'ler | Hayır | İsteğe bağlı; kendi hesabınızla. |

Müşteri sitesinde çalışırken: erişimi müşterinin kendisi verir (GSC, GA4, CMS), gizli değerler müşteri başına ayrı kasada durur, müşteri verisi (form, CRM, kişi listesi) dış servislere ve üretim modellerine gönderilmez. Rakip ve mevzuat kuralları için [10](10-kurallar-ve-dersler.md).

---

## 7. Lisans

- **Kod** (`betikler/`, `otomasyon/` ve `sablonlar/` içindeki `.ornek`, `.json`, `.mjs`, `.js`, `.py`, `.sh`, `.plist` dosyaları): [MIT](LICENSE). Ticari kullanım, değiştirme ve dağıtma serbesttir; lisans metni kopyalarda korunur.
- **Metinler** (bu README, `01`-`11` arası `.md` dosyaları, `sablonlar/` ve `otomasyon/` içindeki `.md` dosyaları): [CC BY 4.0](LICENSE-ICERIK.md). Ticari kullanım ve uyarlama serbesttir; kaynak belirtmeniz yeterlidir.
- **Üçüncü taraf skill setleri ve araçlar** bu repoya dahil değildir; her biri kendi lisansına tabidir ([01](01-repolar-ve-kurulum.md)).

Rehberdeki bilgiler hazırlandığı tarihteki araç davranışlarına dayanır. Araçlar (Search Console arayüzü, kota, Semrush menüleri, yapay zekâ motorları) değişir; uygulamadan önce güncel durumu kontrol edin. Rehber hukuki tavsiye değildir.

---

## 8. Sözlük

| Terim | Anlamı |
|---|---|
| GSC | Google Search Console. Dizin durumu, sorgular, tık, gösterim, sıra. |
| GEO | Generative Engine Optimization. ChatGPT, Gemini, Google AI Modu, Bing/Copilot gibi yapay zekâ cevaplarında anılma ve kaynak gösterilme çalışması. |
| Dizine ekleme (indexing) | Google'ın sayfayı arama sonuçlarında gösterilebilir listeye alması. "Tarandı - dizine eklenmedi" taranmış ama gösterilmeyen sayfa demektir. |
| IndexNow | Bing ve Yandex'e "bu adres değişti" diye anında haber veren açık protokol. Google desteklemez. |
| Yamyamlık (cannibalization) | Aynı sorguyu birden fazla sayfanın hedeflemesi; ikisi de zayıf kalır. |
| Hub / pillar | Bir konunun merkez sayfası; alt yazılar ona, o da alt yazılara bağlantı verir. |
| KD | Keyword Difficulty. Semrush'ın 0-100 sıralama zorluğu tahmini. |
| Ticari niyet | Aramayı yapanın satın alma ya da tedarikçi seçme aşamasında olması ("fiyat", "program", "firmaları"). |
| hreflang | Bir sayfanın diğer dil sürümlerini arama motoruna bildiren etiket. |
| JSON-LD | Sayfaya gömülen yapılandırılmış veri (Organization, FAQPage, Service vb.). |
| sameAs | Markanın başka sitelerdeki resmi profillerini (Wikidata, LinkedIn, dizinler) bağlayan JSON-LD alanı. Varlık (entity) sinyali. |
| llms.txt | Yapay zekâ sistemlerine sitenin özetini ve önemli sayfalarını sunan düz metin dosyası. |
| ISR | Next.js'in sayfayı belli aralıkla (revalidate) yeniden üretmesi; yayından sonra birkaç dakika eski sürüm görünebilir. |
| 308 | Kalıcı yönlendirme (301'in yöntemi koruyan sürümü). Birleştirilen ve taşınan sayfalar için. |
| Kanıt defteri | Her yayını hipotez, ölçüt, taban ve okuma tarihiyle kaydeden tablo. |
| Dalga | Aynı gün planlanıp birlikte yayınlanan bir grup blog yazısı. |
| Skill | Claude Code'a belirli bir işi nasıl yapacağını öğreten paket (ör. `seo-page`, `seo-schema`). |
| Autocomplete talep sinyali | Bir sorgunun Google önerilerinde çıkıp çıkmadığı; hacim verisi olmadan "bu sorgu gerçekten aranıyor mu" sorusuna ücretsiz cevap. |
