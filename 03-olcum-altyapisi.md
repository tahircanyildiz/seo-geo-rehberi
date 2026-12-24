# 03. Ölçüm altyapısı

Bu bölüm, bir sitenin arama ve yapay zekâ görünürlüğünü ölçmek için kurulan araçları anlatır: ne işe yaradıklarını, nasıl kurulduklarını, ne sıklıkla bakıldığını, hangi rakamın karar verdirdiğini ve nerede yanılmanın kolay olduğunu.

Örnekler bir SaaS ürününün Next.js ile yapılmış tanıtım sitesi ve ayrı bir uygulama paneli üzerinden anlatılır. Süreler ve davranışlar gözlemdir; araçlar değiştikçe değişebilir, kendi sitenizde doğrulayın. Kendi sitenizde yer tutucuları doldurun:

| Yer tutucu | Ne | Örnek biçim |
|---|---|---|
| `<ALAN_ADI>` | Sitenin alan adı, `www` olmadan | `ornek.com` |
| `<GSC_MULKU>` | Search Console alan adı mülkü | `sc-domain:ornek.com` |
| `<GA4_OLCUM_KIMLIGI>` | GA4 web akışının ölçüm kimliği (sayfaya gömülen) | `G-XXXXXXXXXX` |
| `<GA4_MULK_KIMLIGI>` | GA4 mülkünün sayısal kimliği (API bunu ister) | `123456789` |
| `<METRICA_SAYAC_NO>` | Yandex Metrica sayaç numarası | `12345678` |
| `<CLARITY_PROJE_KIMLIGI>` | Microsoft Clarity proje kimliği | `abcd1234ef` |
| `<ANALIZ_BETIK_ANAHTARI>` | Birinci taraf ziyaretçi analiz betiğinin site anahtarı (kullanıyorsanız) | aracın verdiği biçim |
| `<ANALIZ_ALANI>` | Analiz betiğinin yüklendiği ve veri gönderdiği alan adı | `analiz.ornek.com` |
| `<INDEXNOW_ANAHTARI>` | IndexNow anahtarı (kendiniz üretirsiniz) | 32 karakter onaltılık |
| `<SERVIS_HESABI_JSON_YOLU>` | Google servis hesabı anahtar dosyasının yerel yolu | `~/gizli/sa.json` |

Bu bölümdeki betikler `betikler/` klasöründedir; her betiğin başında kullanım yorumu var.

---

## İçindekiler

- [3.0 Özet tablo](#30-özet-tablo)
- [3.1 Ortak ilkeler](#31-ortak-ilkeler)
- [3.2 Google Search Console](#32-google-search-console)
- [3.3 Google Analytics 4](#33-google-analytics-4)
- [3.4 Bing Webmaster Tools](#34-bing-webmaster-tools)
- [3.5 IndexNow](#35-indexnow)
- [3.6 Yandex Metrica](#36-yandex-metrica)
- [3.7 Microsoft Clarity](#37-microsoft-clarity)
- [3.8 Semrush](#38-semrush)
- [3.9 Ziyaretçi analiz betiği ve izin (consent) yönetimi](#39-ziyaretçi-analiz-betiği-ve-izin-consent-yönetimi)
- [3.10 Çerez onayı: hepsini bağlayan tek akış](#310-çerez-onayı-hepsini-bağlayan-tek-akış)
- [3.11 Araçların rakamları neden tutmaz](#311-araçların-rakamları-neden-tutmaz)
- [3.12 Yeni site için kurulum kontrol listesi](#312-yeni-site-için-kurulum-kontrol-listesi)

---

## 3.0 Özet tablo

| Araç | Ne için | Bakım sıklığı | Karar verdiren rakam |
|---|---|---|---|
| Google Search Console | Google'da gösterim, tık, sıra; dizin durumu | Haftada bir performans; yayın günlerinde dizin; 28 günde bir kanıt defteri okuması | Ticari sorgularda tık ve sıra, marka dışı gösterim, ilk 10 payı, dizindeki adres oranı |
| GA4 | Ziyaret, kanal, dönüşüm (önemli etkinlik) | Haftada bir | Önemli etkinlik sayısı ve kaynağı (organik, yapay zekâ, doğrudan) |
| Bing Webmaster Tools | Bing dizini; Copilot ve Bing YZ Modu'nun dayandığı dizin | Haftada bir `site:` kontrolü, ayda bir panel | `site:<ALAN_ADI>` sonuç sayısı, gösterim |
| IndexNow | Bing ve Yandex'e değişen adresleri anında bildirmek | Her deploy'da otomatik; CMS değişikliğinde elle | HTTP 200 ya da 202 |
| Yandex Metrica | Isı haritası, bağlantı haritası, JS hedefleri | Soru çıktığında; ayda bir | Hedefe ulaşma (kayıt tıklaması, form) ve sayfa geçişleri |
| Microsoft Clarity | Oturum kaydı ve ısı haritası | Yeni sayfa ya da düşük dönüşümde | Kayıtlarda takılma noktası, tıklanmayan düğme |
| Semrush | Site denetimi, kelime sıra takibi, hacim | Ayda bir | Site Audit hata sayısı, takip edilen kelimelerde sıra |
| Ziyaretçi analiz betiği (birinci taraf, isteğe bağlı) | Kendi ziyaretçi davranışı raporunuz; site ile uygulama panelini aynı kişi olarak bağlamak | Rapor açıldıkça | Siteden panele geçen ve satın alan ziyaretçi |
| Yapay zekâ ölçümü (elle) | ChatGPT, Gemini, Google AI Modu, Bing YZ Modu'nda anılma | Haftada bir | Anılma sayısı (ayrıntı: `08-geo-yapay-zeka-gorunurlugu.md`) |

---

## 3.1 Ortak ilkeler

1. **Her ürün için tek mülk, tek akış.** Tanıtım sitesi ile uygulama paneli aynı GA4 web akışına bağlanmalı. İkinci akış açarsanız siteden panele geçen kişinin oturumu ikiye bölünür; GA'nın kendisi de ikinci akışa karşı uyarır. Aynı gerekçeyle Google İşletme Profili ya da Ads dönüşümü için yeni GA mülkü açmayın, mevcut mülke kullanıcı ekleyin.
2. **Analitik çerez onayından sonra çalışır.** GA4 Consent Mode ile "izin yok" başlar; Metrica, Clarity, Meta Pixel ancak "Kabul et"ten sonra yüklenir; birinci taraf analiz betiği yüklenir ama izin gelene kadar veri toplamaz. Ayrıntı: [3.10](#310-çerez-onayı-hepsini-bağlayan-tek-akış).
3. **API erişimi salt okuma ve en küçük yetkiyle.** Google servis hesabı GA4'te "Görüntüleyici", Search Console'da "Sınırlı" kullanıcı olsun. Yandex için yalnız `metrika:read` izinli bir OAuth uygulaması açın.
4. **Anahtarlar git'e girmez.** Servis hesabı JSON'u ve Metrica jetonu sunucunun ortam dosyasında ya da yerelde izinleri kısıtlı bir dosyada durur (`chmod 600`). Betikler anahtarı ortam değişkeninden okur, ekrana basmaz.
5. **Her ölçüm tarihli kaydedilir.** Rakam, ölçüldüğü tarih ve pencere (ör. "28 gün, <bitiş tarihi>'ne kadar") olmadan raporda kullanılmaz. Kayıt yöntemi: `09-kanit-defteri-ve-raporlama.md`.
6. **Ekip ziyaretleri.** Ekip IP filtresi koyup koymamak bir karardır. Filtre koymayacaksanız "Doğrudan" kanalın önemli kısmının ekip olabileceğini raporda belirtin. Ekip oturumları genelde çok sayfalı ve dakikalarca süren oturumlardır; gerçek dış ziyaretlerde derinlik ve süre belirgin biçimde düşüktür. Bu farkla ayırt edebilirsiniz.

---

## 3.2 Google Search Console

### Neden

Google'ın sitenizi nasıl gördüğünü gösteren tek birinci el kaynak: hangi sorguda kaç gösterim ve tık aldığınız, ortalama sıra, hangi adresin dizinde olduğu ve neden olmadığı. Kanıt defterindeki hemen her ölçüt GSC rakamıdır.

### Kurulum adımları

**A. Alan adı mülkü (önerilen)**

1. search.google.com/search-console → "Mülk ekle" → **Alan adı** seçeneği → `<ALAN_ADI>` yazın (`https://` ve `www` olmadan).
2. Google bir DNS TXT kaydı verir. DNS sağlayıcınızda (ör. Cloudflare) alan adının köküne bu TXT kaydını ekleyin.
3. "Doğrula"ya basın. DNS yayılması dakikalar sürebilir; doğrulama Google hesabına e-postayla da bildirilir.
4. Ayarlar → Kullanıcılar ve izinler: ekipten en az iki kişiyi **Sahip** yapın. Tek sahip ayrılırsa mülk sahipsiz kalır.

Alan adı mülkü `http`, `https`, `www` ve bütün alt alan adlarını tek mülkte toplar. Ayrıca bir **URL öneki** mülkü (`https://<ALAN_ADI>/`) varsa onun kullanıcı listesi ayrıdır: bir hesap alan adı mülkünü açabilirken URL öneki mülkünü açamayabilir. API ve betikler alan adı mülkünü (`sc-domain:<ALAN_ADI>`) kullanır.

> Chrome'da birden çok Google hesabı açıksa adresteki `/u/0`, `/u/1` hangi hesapla açıldığını belirler. Yetkisi olmayan hesapla mülk listede görünmez; önce doğru hesaba geçin.

**B. Site haritası gönderme**

1. Sol menü → Dizin oluşturma → **Site haritaları** → `sitemap.xml` yazıp Gönder.
2. Listedeki "Son okuma" tarihi ve "Bulunan URL" sayısı, Google'ın haritayı en son ne zaman indirdiğini gösterir.
3. Büyük bir içerik dalgasından sonra (10+ yeni adres) haritayı **yeniden gönderin**. Google haritayı bir haftadan uzun süre yeniden indirmeyebilir; bu sürede yeni yazılar "URL Google'da yok" durumunda kalır. Yeniden gönderimden birkaç dakika sonra yazıların "Keşfedildi" durumuna geçtiği, bazılarının aynı gün tarandığı sık görülür.

Site haritasını dinamik ve sık yenilenen bir rota olarak üretin (ör. Next.js'te `revalidate = 3600`, saatte bir). Ayrıntılı süreç: `07-dizine-ekleme-ve-tarama.md`.

**C. URL denetimi**

1. Search Console'un **üstündeki arama çubuğuna** adresi yazıp Enter'a basın.
2. Sonuç: "URL Google'da" ya da değil; kapsam durumu; son tarama; Google'ın seçtiği standart adres (canonical); site haritasında görülüp görülmediği.
3. "Canlı URL'yi test et" sayfanın şu anki halini Google'ın getirip getiremediğini gösterir.
4. "Dizine eklenmesini iste" günlük kotalıdır. Google sayıyı yayımlamaz; gözlemlere göre günde yaklaşık 10-12 istek ve 24 saatlik kayan pencere gibi davranır. Kota yönetimi: `07-dizine-ekleme-ve-tarama.md`.

> **Tuzak:** `search-console/inspect?...&id=...` biçimindeki derin bağlantı doğrudan açılınca 404 verebilir. Her zaman ana sayfadaki denetim çubuğunu kullanın.

**D. Performans tablosunu okumak**

| Ne bakılır | Nasıl |
|---|---|
| Marka dışı trafik | Sorgu filtresi "içermeyen" + marka adı. Marka birden çok yazılıyorsa (bitişik, ayrı, alan adıyla) API'de `excludingRegex` kullanın. |
| Ticari sorgular | Sorgu filtresi "içeren": `yazılım`, `program`, `fiyat`, `sistem` gibi alıcı kelimeleri ve kategorinizin baş terimi. |
| Yamyamlık | Bir sorguyu seçip **Sayfalar** sekmesine geçin. Aynı sorguda 2+ adresiniz gösterim alıyorsa sinyal bölünüyor demektir. Tipik belirti: aynı baş terimde birkaç sayfa yarışır ve hiçbiri ilk sayfaya çıkamaz. |
| Önce / sonra | Tarih → Karşılaştır. Aynı gün sayısında iki pencere seçin; gösterim ve tığı gün başına çevirin, sıra ve tıklanma oranını doğrudan karşılaştırın. |
| Ülke | Yabancı dil sayfalarında ülke kırılımı şart. İngilizce genel sorgular beklemediğiniz ülkelerden gelebilir; ilgili dil sayfası dizinde değilse Google o sorguda varsayılan dildeki sayfanızı gösterir ve tıklanma düşük kalır. |

Arayüzde tablo DOM'da 1.000 satıra kadar tam gelir; Claude in Chrome gibi bir tarayıcı otomasyonuyla `document.querySelector('table').rows` okunarak alınabilir. Arayüzün adres parametreleri de işe yarar (belgelenmemiştir, değişebilir):

```
https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3A<ALAN_ADI>&start_date=YYYYMMDD&end_date=YYYYMMDD&query=<filtre>&breakdown=query&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION
```

`query` filtresinde gözlenen sözdizimi: `*kelime` içerir, `!kelime` tam eşleşme, `-kelime` içermez.

### Servis hesabıyla API

Tekrarlanan ölçümler (toplu URL denetimi, sorgu raporu) için arayüz yerine API kullanılır.

1. Google Cloud Console'da bir proje seçin. Mevcut bir proje kullanılabilir; OAuth onay ekranına dokunmanız gerekmez.
2. **API'ler ve Hizmetler → Kitaplık**: "Google Search Console API"yi etkinleştirin (GA4 için "Google Analytics Data API" de).
3. **IAM → Servis hesapları → Oluştur**. Projede hiçbir rol vermeyin.
4. Servis hesabına bir **JSON anahtar** oluşturun, indirin, `<SERVIS_HESABI_JSON_YOLU>`'na koyun, `chmod 600` yapın. Bu dosya git'e, sohbete, e-postaya girmez.
5. Search Console → Ayarlar → Kullanıcılar ve izinler → Kullanıcı ekle: servis hesabının e-postasını **Sınırlı** izinle ekleyin.
6. Betiklerde: `export GOOGLE_APPLICATION_CREDENTIALS=<SERVIS_HESABI_JSON_YOLU>` ve `export GSC_MULKU='sc-domain:<ALAN_ADI>'`.
7. Erişimi doğrulayın: `node betikler/gsc-performans.mjs --siteler` servis hesabının gördüğü mülkleri ve izin düzeyini yazar.

**Sınırlı kullanıcı (`siteRestrictedUser`) ne yapar, ne yapamaz:**

| İşlem | Sınırlı | Tam / Sahip |
|---|---|---|
| Search Analytics (sorgu, sayfa, ülke raporu) | Evet | Evet |
| URL Inspection API (adres başına dizin durumu) | Evet | Evet |
| Site haritası listesini okumak | Evet | Evet |
| Site haritası göndermek | **Hayır** | Evet |
| "Dizine eklenmesini iste" | Hayır (API'de yok, yalnız arayüz) | Hayır (API'de yok) |

Sınırlı izin bilinçli bir güvenlik tercihidir: anahtar sızsa bile kimse mülkte bir şey değiştiremez. Bedeli, site haritasının arayüzden elle gönderilmesidir. Site haritasını API'den göndermek isterseniz servis hesabını "Tam" yapmanız gerekir; bu bir güvenlik kararıdır, ekipte yetkili kişi onaylamalıdır.

Kapsam (scope): `https://www.googleapis.com/auth/webmasters.readonly`. Betikler JWT'yi Node'un kendi `crypto` modülüyle imzalar; npm paketi gerekmez.

**Betikler:**

| Betik | Ne yapar |
|---|---|
| `betikler/gsc-performans.mjs` | Search Analytics sorgusu; boyut, filtre, tarih; TSV |
| `betikler/gsc-url-denetimi.mjs` | Satır başına bir adres alır, URL Inspection API ile dizin durumunu TSV yazar; isteğe bağlı paralel |

Betikler yerelde çalışacak şekilde yazılmıştır. Anahtarı yerelde tutmak istemiyorsanız aynı betiği anahtarın bulunduğu sunucuda çalıştırın; böylece anahtar o makineden hiç çıkmaz.

**Gözlenen hız:** URL denetimi sıralı çalışmada adres başına birkaç saniye sürer; yoğun dönemlerde adres başına 20 saniyeye kadar çıkabilir. Paralel çalışma uzun listelerde sessizce yarıda kalabilir; eksikleri yeniden çalıştırmak gerekir (betikteki `--atla` seçeneği bunun için). Google'ın yayımladığı URL Inspection API kotası mülk başına günde 2.000, dakikada 600 istektir; güncel değeri Google belgesinden kontrol edin.

### Ne sıklıkla bakılır

| Sıklık | Ne |
|---|---|
| Her yayın günü | Yeni adreslerin URL denetimi, gerekiyorsa site haritası yeniden gönderimi, dizin isteği kuyruğu |
| Haftada bir | Performans: marka dışı tık/gösterim, ticari sorgu listesi, yeni çıkan sorgular |
| 28 günde bir | Kanıt defterindeki kayıtların okuması (aynı uzunlukta önce/sonra pencereleri) |
| Ayda bir | Toplu dizin taraması (bütün site haritası URL denetiminden geçer), dil ve klasör bazında dizin oranı |

### Karar verdiren rakamlar

- **Ticari sorgularda tık ve en iyi sıra.** Ticari sorgu kümesini bir kez filtreyle tanımlayın; taban satırını (28 gün tık / gösterim) kanıt defterine yazın, marka sorgularını ayrı satırda tutun.
- **Marka dışı tık, gösterim, ortalama sıra ve ilk 10 payı.** Planın başında 28 günlük taban olarak kaydedin; sonraki okumalar aynı filtreyle yapılır.
- **Dizin oranı** (klasör ve dile göre). Tek bir site geneli oran yerine "TR blog", "EN blog", "TR sayfalar" gibi kırılımlarla yazın; sorun çoğu zaman tek bir klasörde toplanır.

### Tuzaklar

- **Servis hesabı site haritası gönderemez** (Sınırlı). Gönderim arayüzden yapılır.
- **Derin bağlantı 404:** URL denetimi her zaman üst çubuktan.
- **Dizin raporu gecikir.** Sayfa dizin raporu haftalarca geride kalabilir; bu sırada URL denetimi sayfaları dizinde gösterir. Tek tek adres durumu için URL denetimine güvenin.
- **Ortalama sıra yanıltır.** Uzun, soru biçimli sorgular (çoğu yapay zekâ aramasından gelir) 20. sıranın gerisinde çok sayıda gösterim getirir ve neredeyse hiç tık getirmez; site geneli ortalama bu yüzden hiçbir zaman "ilk 5" olamaz. Hedefi çekirdek ticari sorgulara koyun (ör. "~20 ticari sorguda ilk 5").
- **Belirsiz marka adı.** Marka adınız genel bir ifadeyse (ör. iki genel kelimeden oluşuyorsa) hem marka hem genel arama olur; kendi ülkenizde yüksek, yurt dışında düşük tıklanma görebilirsiniz. Marka ile marka dışını ayırırken bunu not edin.
- **Son günler kesin değil.** API'de `dataState: "all"` son 1-2 günün kesinleşmemiş verisini de getirir; okuma pencerelerinin bitişini 2-3 gün geriye alın.
- **GSC verisini kendi veritabanınıza eşitliyorsanız.** Benzersiz anahtarda NULL olabilecek alan bırakmayın. Örneğin sayfa boyutu olmayan satırlarda anahtarın bir parçası NULL olursa MySQL NULL'ları eşit saymadığı için her eşitleme aynı satırları yeniden ekler ve veri katlanarak büyür. Böyle bir hatadan kalan eski dökümlerle çalışırsanız (tarih, sorgu, sayfa) başına tekilleştirin.

---

## 3.3 Google Analytics 4

### Neden

Ziyaretin nereden geldiğini (organik, yapay zekâ asistanı, reklam, doğrudan) ve sitede ne yaptığını (kayıt, form, demo, WhatsApp) gösterir. SEO'nun "trafik" değil "müşteri" getirip getirmediğini buradan okursunuz.

### Kurulum adımları

1. **Hesap → Mülk → Web akışı.** Şirket hesabının altında ürün başına bir mülk, mülk başına bir web akışı. Akışın **ölçüm kimliği** (`<GA4_OLCUM_KIMLIGI>`, `G-` ile başlar) sayfaya gömülür; mülkün **sayısal kimliği** (`<GA4_MULK_KIMLIGI>`) API'de kullanılır. İkisini karıştırmayın.
2. **Etiket ve Consent Mode.** Etiket her sayfada yüklenir ama analiz depolaması onaya kadar kapalıdır:

   ```html
   <script async src="https://www.googletagmanager.com/gtag/js?id=<GA4_OLCUM_KIMLIGI>"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     var onay; try { onay = localStorage.getItem('<site>-analytics-consent'); } catch (e) {}
     gtag('consent', 'default', {
       analytics_storage: onay === 'granted' ? 'granted' : 'denied',
       ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
     });
     gtag('js', new Date());
     gtag('config', '<GA4_OLCUM_KIMLIGI>');
   </script>
   ```

   Banner'da seçim yapılınca: `gtag('consent', 'update', { analytics_storage: 'granted' | 'denied' })`. Reklam kullanmıyorsanız reklam depolamasını hiç açmayın.

3. **Olayları tek yardımcıdan gönderin.** Örneğin `lib/analytics.ts` içinde bir `track(olay, parametreler)` fonksiyonu her olayı GA4'e, Metrica'ya (hedef), Clarity'ye (özel olay) ve gerekenleri Meta Pixel'e gönderir; her olaya oturumun ilk kanalını (`channel`) ekler. Yeni bir analiz aracı eklemek tek dosyayı değiştirmek demektir.

4. **Önemli etkinlikleri işaretleyin** (Yönetici → Veri görünümü → Etkinlikler → "Önemli etkinlik olarak işaretle") ve işaretleme tarihini kanıt defterine yazın. Bir SaaS ürünü için örnek set:

   | Olay | Nereden | Anlamı |
   |---|---|---|
   | `sign_up` | Panel | Hesap açıldı (parametre: yöntem e-posta / davet) |
   | `purchase` | Panel | Paket satın alındı (parametre: satın alma türü) |
   | `contact_submit` | Site | İletişim formu gönderildi |
   | `demo_request` | Site | Demo talebi gönderildi (doğrulama adımı varsa doğrulanan talep) |
   | `whatsapp_click` | Site | WhatsApp'a tıklandı |

   Önemli sayılmayan ama izlenmesi faydalı olaylar: `signup_click` (panele kayıt tıklaması, `location` parametresiyle hangi düğme), `pricing_plan_click`, `tool_use`, `template_download`, `template_copy`. Panelde: `signup_form_submit`, `login` ve ürününüzün ilk değer anını gösteren bir olay (ör. "ilk proje oluşturuldu").

5. **URL sorgu parametrelerini gizleyin.** Web akışı ayarları → "Verileri çıkart / sorgu parametreleri": jeton ve kimlik taşıyan parametreler (`token`, `state`, `code`, `client_id`, `returnTo`, `url`, bağlı hesap kimlikleri) rapora düşmesin. Panel tarafında ayrıca jeton taşıyan sayfalarda (şifre sıfırlama, davet, OAuth dönüşü) etiketi hiç yüklemeyin.
6. **GA4 ↔ Search Console bağlantısı:** Yönetici → Ürün bağlantıları → Search Console bağlantıları → `<GSC_MULKU>` → web akışı. GA4'te "Search Console" rapor koleksiyonu organik açılış sayfalarını sorgularla birlikte gösterir.
7. **API erişimi:** servis hesabını mülke **Görüntüleyici** olarak ekleyin (Yönetici → Mülk erişim yönetimi). Kapsam `analytics.readonly`. Betik: `betikler/ga4-rapor.mjs`.

### Kaynak takibi (yapay zekâ ziyaretleri dahil)

İlk sayfada çalışan küçük bir bileşen oturumun ilk kaynağını `sessionStorage`'a yazar (çerez yok): UTM parametreleri, yönlendiren alan adı ve bundan türetilen kanal. Kanal eşlemesi (yönlendiren alan adına göre, yukarıdan aşağı ilk eşleşen):

| Kanal | Alan adları |
|---|---|
| `chatgpt` | chatgpt.com, chat.openai.com |
| `perplexity` | perplexity.ai |
| `gemini` | gemini.google.com |
| `copilot` | copilot.microsoft.com |
| `claude` | claude.ai |
| `google`, `bing`, `yandex`, `duckduckgo` | arama motorları |
| `linkedin`, `meta`, `youtube`, `x` | sosyal |
| `referral` / `direct` | diğerleri / yönlendiren yok |

Bu kanal her olaya `channel` parametresi olarak eklenir; panele kayıt bağlantısına UTM yoksa `utm_source` olarak taşınır ve iletişim formu e-postasında "Kaynak" satırı olur. Böylece "ChatGPT'den gelip form dolduran" sayılabilir. Yapay zekâ ziyaretleri GA4'ün varsayılan kanal gruplamasında çoğu zaman "Referral" görünür; bu parametre olmadan ayrılamaz.

### Ne sıklıkla bakılır

- **Haftada bir:** kanal başına oturum ve önemli etkinlik (`--boyut sessionDefaultChannelGroup --metrik sessions,keyEvents`), `channel` parametresine göre önemli etkinlik.
- **Yayından 28 gün sonra:** ilgili açılış sayfalarının organik oturumu ve önemli etkinliği.

### Karar verdiren rakamlar

- Organik ve yapay zekâ kanalından gelen önemli etkinlik sayısı. Önemli etkinlik işaretlendiği günden itibaren sayılır; **dönüşüm karşılaştırmalarını işaretleme tarihinin ertesi gününden başlatın** ve bu tarihi kanıt defterinin başına yazın.
- "Atanmamış" ve "(not set)" payı: %5'in üstündeyse önce ölçüm hatası aranır.

### Tuzaklar

- **Olay parametresine `source`, `medium`, `campaign`, `content`, `term` adı vermeyin.** GA4 bu adları trafik kaynağı alanı sayar. Örneğin bir "beni ara" olayı düğmenin yerini `source` parametresiyle gönderirse (değerler `hero`, `mobile-bar` gibi), o oturumlar trafik kaynağı olarak bu değerleri alır ve "Atanmamış" kanal belirgin biçimde şişer. Konum için hep `location` kullanın.
- **"(not set)" oturumlar.** Çoğu zaman `session_start` olayı olmayan, etkileşimsiz oturumlardır (onay sonrası başlayan ya da arka plan sekmesi). Ölçüm hatası değildir. Bunları "Atanmamış"tan ayrı raporlayın.
- **Consent Mode sayıları şişirir gibi görünür.** GA4, onay vermeyen ziyaretçiler için çerezsiz sinyal alır ve oturum sayısı Search Console tıklarına yakın çıkar; Metrica ve Clarity ise yalnız "Kabul et"leri görür ve ziyaretçilerin ancak bir kısmını sayar. Araçları birbirine karşı değil, kendi geçmişine karşı okuyun. Ayrıntı: [3.11](#311-araçların-rakamları-neden-tutmaz).
- **Önemli etkinlik geriye dönük çalışmaz.** İşaretlediğiniz günden önceki olaylar dönüşüm raporuna girmez.
- **Ads ve İşletme Profili bağlantıları düzenleme yetkisi ister.** Ads dönüşüm kurulumu "bu hesabın mülkte düzenleme yetkisi yok" diyebilir; ilgili hesaba mülk düzeyinde Düzenleyici verin.

---

## 3.4 Bing Webmaster Tools

### Neden

Bing dizini Microsoft Copilot'un ve Bing Yapay Zekâ Modu'nun kaynağıdır. ChatGPT'nin web aramasında da Bing'in rol oynadığı yaygın kabul görür; bu doğrulanmış değildir ve Bing'deki bir iyileşme ChatGPT sonuçlarına hemen yansımayabilir. IndexNow bildirimleri de Bing'e gider.

### Kurulum adımları

1. bing.com/webmasters → site ekle. En kısa yol Search Console'dan içe aktarmaktır; DNS ya da dosya doğrulaması da olur. Hangi yolla doğruladığınızı not edin.
2. **Site haritaları** → `https://<ALAN_ADI>/sitemap.xml` gönderin; okuma durumunun "Başarılı" ve adres sayısının sitenizle uyumlu olduğunu kontrol edin.
3. **URL İnceleme** ile ana sayfayı denetleyin ("Başarıyla dizini oluşturuldu" görmelisiniz).
4. **Site Gezgini**: dizindeki sayfa sayısı, hata ve hariç tutulanlar.
5. IndexNow'u kurun ([3.5](#35-indexnow)); Bing Webmaster'da IndexNow gönderimleri ayrı raporda görünür.
6. Test ve iç ortamlara (ör. `staging.<ALAN_ADI>`, `app.<ALAN_ADI>`) `X-Robots-Tag: noindex, nofollow` başlığı verin.

### Sık görülen durum: dizinde ama sonuçlarda yok

Belirti: Webmaster panelinde görüntüleme aylarca 0 kalır; Bing'de `site:<ALAN_ADI>` sonuç vermez, marka adı aramasında alan adınız çıkmaz. Buna karşılık panel her şeyin yolunda olduğunu söyler.

| Kontrol | Beklenen | Bu durumda tipik görünüm |
|---|---|---|
| robots.txt ve Bing botu kimliğiyle erişim | 200, engel yok | Temiz |
| Site Gezgini | Sayfalar dizinde | Yüzlerce sayfa dizinde, hata 0 |
| Ana sayfa URL İnceleme | "Başarıyla dizini oluşturuldu" | Öyle |
| Site haritası | Başarılı | Başarılı |
| Geri bağlantılar | Spam ağırlıklı değil | Temiz |
| `site:<ALAN_ADI>` | Sonuç var | **0** |

Sonuç: site **dizinde ama sonuçlarda bastırılıyor**; panel bunun nedenini göstermez. Yapılacaklar:

1. **Destek talebi açın:** Webmaster destek formu → "Dizin Oluşturma" → "Sitem dizinde değil". Form önce bir destek asistanı gösterebilir; bilet oluşturma adımı hata verirse "Issue still not resolved? → Create support ticket" yolunu deneyin. Ekranda bilet numarası çıkmayabilir; cevap hesap e-postasına gelir. Karakter sınırı kısadır (yaklaşık 500): neyi denediğinizi özetleyin (robots, Bing botu kimliğiyle 200, Site Gezgini sayısı, `site:` sonucu 0).
2. **Test ortamlarını kapatın:** Bing dizininde test ya da önizleme ortamınıza ait adres varsa o ortama `noindex, nofollow` başlığı verin. Aynı içeriğin iki alan adında görünmesi bastırmaya katkıda bulunabilir.
3. **Birkaç gün içinde `site:` aramasını tekrarlayın.** Bastırma kalkınca sonuç sayısı birden artar, marka sorgusunda alan adınız ilk sıralara gelir ve Bing YZ Modu'nda anılma başlayabilir. Webmaster gösterimi ve yapay zekâ atıf raporu birkaç gün geriden gelir.

Bastırmanın kesin nedenini Bing genelde açıklamaz. Bu durumdan çıkan kural: Webmaster panelinin "dizinde" demesine güvenmeyin, **haftada bir Bing'de `site:<ALAN_ADI>` ve marka adı aramasını elle yapın.**

### Ne sıklıkla bakılır

- **Haftada bir:** `site:<ALAN_ADI>` sonuç sayısı (hedef pazarınızın `cc` ve `setlang` parametreleriyle, ör. `cc=TR&setlang=tr`), marka adı sırası, bir ticari sorgu. Yapay zekâ ölçümüyle aynı gün yapılır.
- **Ayda bir:** Webmaster panelinde gösterim, tık, tarama hataları, yapay zekâ atıfları raporu.

### Karar verdiren rakamlar

`site:` sonuç sayısı (0 ise acil), marka sorgusunda sıra, Webmaster gösterimi.

### Tuzaklar

- Panel "dizinde" der, sonuçlarda yoksunuz: yukarıdaki durum.
- `noindex` verilen test ve panel adresleri Bing dizininde haftalarca kalabilir. Yeniden taranınca düşmeleri beklenir; acilse Webmaster'dan URL kaldırma isteği yapılabilir.
- Destek formunun karakter sınırı kısadır; neyi denediğinizi kısa yazın.

---

## 3.5 IndexNow

### Neden

Değişen adresleri Bing ve Yandex'e anında bildirir; bir sonraki taramayı beklemezsiniz. **Google IndexNow kullanmaz**; Google için site haritası ve Search Console geçerlidir.

### Kurulum adımları

1. 32 karakterlik bir anahtar üretin: `openssl rand -hex 16`. Bu `<INDEXNOW_ANAHTARI>`'dır. Gizli değildir (herkese açık dosyada durur) ama yine de ortam değişkeninde tutun.
2. Sitenin kökünde `https://<ALAN_ADI>/<INDEXNOW_ANAHTARI>.txt` dosyasını yayınlayın; içeriği yalnız anahtardır. Next.js'te `public/<INDEXNOW_ANAHTARI>.txt`.
3. **Her deploy'da otomatik bildirim.** Örneğin Next.js `instrumentation.ts` kancası, canlı sunucu her açıldığında 60 sn bekleyip site haritasındaki bütün adresleri gönderebilir. Yalnız canlı ortamda `INDEXNOW_SUBMIT=1` varken çalışsın; test sunucusu ve derleme bildirmesin:

   ```ts
   // instrumentation.ts
   export async function register() {
     if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.INDEXNOW_SUBMIT !== "1") return
     setTimeout(async () => {
       // Site haritasını sunucunun kendisinden okuyun: Cloudflare arkasındaysanız
       // sunucudan sunucuya istek bot doğrulamasına takılır.
       const yerel = `http://127.0.0.1:${process.env.PORT || 3000}/sitemap.xml`
       const xml = await (await fetch(yerel, { cache: "no-store" })).text()
       const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
         .filter((u) => u.startsWith("https://<ALAN_ADI>/") || u === "https://<ALAN_ADI>")
       if (!urlList.length) return console.warn("[indexnow] site haritasında adres yok")
       const r = await fetch("https://api.indexnow.org/indexnow", {
         method: "POST",
         headers: { "content-type": "application/json; charset=utf-8" },
         body: JSON.stringify({
           host: "<ALAN_ADI>",
           key: process.env.INDEXNOW_KEY,
           keyLocation: `https://<ALAN_ADI>/${process.env.INDEXNOW_KEY}.txt`,
           urlList,
         }),
       })
       console.log(`[indexnow] ${urlList.length} adres gönderildi: HTTP ${r.status}`)
     }, 60_000)
   }
   ```

   Kopyalanabilir dosya: `sablonlar/indexnow-instrumentation.ts.ornek`; sitenin teknik tarafı `04-teknik-seo.md`'de.

4. **CMS'te değişen yazılar** (deploy olmadan değişen içerik) için elle bildirim: `betikler/indexnow-gonder.mjs`. Toplu içerik düzeltmesinden sonra değişen adresleri bir dosyaya yazıp tek komutla bildirin. Bir blog hattı kullanıyorsanız yeni yazıyı yayın adımında ayrıca bildirmesini sağlayın.

### Ne sıklıkla bakılır

Her deploy'dan 1-2 dk sonra sunucu günlüğünde `[indexnow] N adres gönderildi: HTTP 200` satırı. Haftada bir Bing Webmaster'ın IndexNow raporu.

### Karar verdiren rakam

HTTP durumu: 200 (alındı) ya da 202 (alındı, anahtar doğrulaması bekliyor) iyi. 403 anahtar dosyası okunamıyor, 422 adresler bu alan adına ait değil ya da anahtar uyuşmuyor, 429 çok sık gönderim.

### Tuzaklar

- Site haritasını sunucudan dışarı çıkıp Cloudflare üstünden okumaya çalışmak bot doğrulama sayfası döndürür ve "0 adres" gönderilir. Yerel adresten okuyun ya da dosya verin.
- Her açılışta bütün haritayı göndermek küçük sitede sorun değil; on binlerce adreste yalnız değişenleri gönderin.
- Anahtar dosyası CDN'de eski kopyayla önbellekte kalabilir; dosyayı yayımladıktan sonra tarayıcıda açıp doğrulayın.

---

## 3.6 Yandex Metrica

### Neden

Ücretsiz ısı haritası, bağlantı haritası (hangi menü öğesine kaç kez tıklandı), sayfa geçişleri ve JS hedefleri. GA4'ün göstermediği "sayfada ne yaptı" sorusunu cevaplar.

### Kurulum adımları

1. Sayaç oluşturun (`<METRICA_SAYAC_NO>`). **Yalnız tanıtım sitesinde kullanın, uygulama panelinde değil:** Metrica verisi yurt dışında işlenir; panelde müşteri verisi (yazışma, döküm, kişisel bilgi) varsa KVKK ve GDPR açısından yurt dışı aktarım riski taşır. Panel için verinin nerede işlendiğini bildiğiniz başka bir araç seçin.
2. Sayacı yalnız "Kabul et"ten sonra yükleyin. Tek sayfa uygulama (SPA) kodu:

   ```js
   // Onay geldikten sonra bir kez
   window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments) }
   window.ym.l = Date.now()
   const s = document.createElement('script'); s.async = true
   s.src = 'https://mc.yandex.ru/metrika/tag.js?id=<METRICA_SAYAC_NO>'
   document.head.appendChild(s)
   ym(<METRICA_SAYAC_NO>, 'init', { ssr: true, webvisor: true, clickmap: true, trackLinks: true, accurateTrackBounce: true })
   ```

   Sayaç ilk sayfa görüntülemesini kendisi gönderir ve istemci tarafı gezinmeleri izler; elle sayfa görüntüleme gönderilmez.
3. **Ayarlar → Oturum kaydı (Webvisor): "Tüm alanların içeriğini kaydet" KAPALI.** Varsayılanı açık gelebilir; kurulumda hemen kapatın. Kontrol:

   ```bash
   curl -s "https://mc.yandex.ru/metrika/tag.js?id=<METRICA_SAYAC_NO>" | grep -oE '"webvisor":\{[^}]*\}'
   # Beklenen: "forms":0
   ```

4. Hassas ekran bölümlerine `ym-hide-content` sınıfı verin (ör. sohbet dökümü, kullanıcının girdiği metnin sonucunu gösteren alanlar).
5. **JS hedefleri.** `track()` her olayı `ym(<METRICA_SAYAC_NO>, 'reachGoal', olay, parametreler)` olarak da gönderir. Metrica'da Hedefler → "JavaScript olayı", tam eşleşme, aynı tanımlayıcı. Örnek hedefler: `signup_click`, `contact_submit`, `demo_request`, `whatsapp_click`, `pricing_plan_click`, `tool_use`, `template_download`; ad biçimi "Site: <olay>". Bir de **birleşik hedef**: "Fiyat sayfası → Kayıt düğmesi" (adım 1: URL fiyat sayfasını içerir; adım 2: `signup_click`).
6. Filtreler: "me" filtresi (yalnız sayaç sahibinin tarayıcısını dışlar) ve ayna siteler. Ekip IP filtresi kararı için [3.1](#31-ortak-ilkeler) madde 6.
7. API: Yandex OAuth uygulaması açın, yalnız `metrika:read` izni; jetonu `METRICA_TOKEN` ortam değişkenine koyun. Betik: `betikler/metrica-rapor.mjs`.

### Ne sıklıkla bakılır

Belirli bir soru çıktığında ("fiyat sayfasından kayda kaç kişi geçiyor", "menüde neye tıklanıyor") ve ayda bir hedefler. Tipik aylık analiz: ziyaret ve kişi sayısı, hedef başına ulaşma (kayıt tıklaması, mağaza bağlantıları, WhatsApp, iletişim formu) ve ana menü öğelerinin tıklanma sırası.

### Karar verdiren rakamlar

Hedefe ulaşma sayısı ve oranı (özellikle birleşik hedef), sayfa geçişleri (`ym:pv:refererPath` → `ym:pv:URLPath`), dış bağlantı tıklamaları (`preset=external_links`).

### Tuzaklar

- **"Özel mod".** Sayaç Yandex tarafında "özel mod"a alınabilir: veri toplama ve hedefler çalışır ama Webvisor ve Davranış raporları (kaydırma haritası "Veriler yüklenemedi") boş kalır, geçmiş ziyaretli atıf modelleri yalnız o tarihten sonrasını görür, yeni ziyaretçi oranı şişer. Bu sizden kaynaklı olmayabilir ve çözüm yolu olmayabilir. Oturum kaydı için ikinci bir araç ekleyin ([3.7](#37-microsoft-clarity)).
- **Kapsama düşüktür.** Yalnız onay verenleri görür; Google'dan gelen Metrica ziyareti, aynı dönemdeki GSC tıklarının küçük bir kısmı kadar çıkabilir. Metrica rakamını "toplam ziyaret" diye raporlamayın.
- **Otomasyon tarayıcısı robot sayılır.** Playwright gibi araçlarla açılan sayfada Webvisor kayıt başlatmaz; doğrulamayı gerçek tarayıcıda yapın.
- **Sayaç kod durumu `CS_ERR_UNKNOWN`.** Kod onaydan sonra yüklendiği için Yandex'in kontrolü kodu bulamaz; zararsız.
- **Bağlantı haritası `href`'e bağlıdır.** Düğmenin adresi değişince (ör. kayıt bağlantısına bir sorgu parametresi eklendiğinde) eski veri yeni adrese aktarılmaz. Bu tür sorular JS hedefleriyle ölçülür.
- Webvisor kayıtları sınırlı süre (yaklaşık 15 gün) saklanır; eski tarih seçilemez.

---

## 3.7 Microsoft Clarity

### Neden

Oturum kaydı ve ısı haritası. Metrica'nın Webvisor'ı kullanılamaz durumdaysa ya da verinin işlendiği yer açısından farklı bir araç istiyorsanız iyi bir seçenektir.

### Kurulum adımları

1. clarity.microsoft.com → yeni proje (`<CLARITY_PROJE_KIMLIGI>`), sektör seçimi.
2. Ayarlar: **Maskeleme "Dengeli"** (form girdileri tarayıcıdan çıkmaz), **bot algılama açık**, çerezler açık. Reklam bağlantısı yok.
3. Yalnız "Kabul et"ten sonra yükleyin ve onayı bildirin:

   ```js
   window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments) }
   const s = document.createElement('script'); s.async = true
   s.src = 'https://www.clarity.ms/tag/<CLARITY_PROJE_KIMLIGI>'
   document.head.appendChild(s)
   clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' })
   ```

4. Hassas alanlara `data-clarity-mask` verin (ör. sohbet dökümü, kullanıcının girdiği metnin sonucunu gösteren alanlar).
5. `track()` olay adını `clarity('event', olay)` ile gönderir; kayıtlar ve ısı haritaları "kayıt düğmesine bastı", "form gönderdi" gibi olaylarla süzülebilir.
6. Onay geri alınırsa `clarity('consent', false)` ve sayfayı yenileyin (Clarity, Metrica ve Meta Pixel yerinde kaldırılamaz).
7. Gizlilik metnine aracı adıyla yazın ([3.10](#310-çerez-onayı-hepsini-bağlayan-tek-akış)).

### Ne sıklıkla bakılır

Yeni bir ticari sayfa yayınlandığında ilk hafta; dönüşüm düştüğünde; bir düğmenin çalışıp çalışmadığından şüphelenildiğinde. İlk gerçek oturumlar birkaç saat içinde görünür; o zamana kadar "Başlarken" sayfası "Bitmek üzere" der.

### Karar verdiren rakamlar

Sayısal değil, nitel: kullanıcının takıldığı yer, tıklanmayan eylem düğmesi (CTA), mobilde kapanmayan pencere. Olay filtresiyle "kayıt tıklaması yapan / yapmayan" kayıtları karşılaştırın.

### Tuzaklar

- IP filtresi ekip ziyaretlerini ayıklar; eklemediyseniz kayıtları izlerken ekip oturumlarını süzün.
- Çeviri gerektiren yasal metinler (gizlilik bölümü) ana dil ya da hukuk kontrolünden geçmeli; otomatik çeviriyi doğrudan yayınlamayın.

---

## 3.8 Semrush

### Neden

Üç iş için: (1) **Site Audit**: teknik sorunların toplu listesi (kırık bağlantı, geçersiz yapılandırılmış veri, uzun başlık, hreflang); (2) **Position Tracking**: seçilen kelimelerde haftalık sıra; (3) kelime hacmi, zorluk (KD) ve rakip kelime boşluğu. GSC yalnız gösterim aldığınız sorguları gösterir; Semrush hiç görünmediğiniz sorguların hacmini verir.

### Kurulum adımları

**Site Audit**

1. Projects → yeni proje → alan adı → Site Audit. Sayfa sınırını sitenin büyüklüğüne göre seçin (ör. birkaç yüz sayfalık site için 1.500; büyüme payı bırakın).
2. Taramadan sonra **Errors** önce. Bir düzeltme yayınlandıktan sonra "Rerun campaign" ile yeniden tarayın.
3. Yanlış alarmları **Hidden** sekmesine taşıyın (geri alınabilir). Gizlemeden önce gerçek tarayıcıda açıp doğrulayın.

**Position Tracking**

1. Pro planda **proje başına 1 hedef** (alan adı ya da alt klasör + ülke + dil + cihaz). İki pazarı ayrı takip etmek için iki proje gerekir.
2. Örnek kurulum (iki pazarlı site):

   | Proje | Hedef | Ülke / dil / cihaz | Kelime |
   |---|---|---|---|
   | 1 | `<ALAN_ADI>` (Türkçe sayfalar) | Türkiye / Türkçe / mobil | Çekirdek ticari kelimeler (50-100) |
   | 2 (Site Audit'in olduğu proje) | `<ALAN_ADI>/en/` alt klasörü | ABD / İngilizce / masaüstü | Çekirdek ticari kelimeler (50-100) |

3. Kurulumu **Position Tracking listesindeki "Set up"** düğmesinden yapın: sihirbaz açar, ülke ve cihazı sorar. Projeler kartındaki "Set up" sihirbazsız, varsayılan ülkeyle kurar. Yanlışlıkla açılan projeyi silin; plan sınırını boşa harcar.
4. Haftalık e-postayı kapatın (rapor zaten haftalık SEO raporuna giriyor).

**Ekrandaki tabloyu kota harcamadan almak**

Dışa aktarma (export) kotası sınırlıysa ekranda gördüğünüz tabloyu tarayıcı konsolundan TSV olarak indirebilirsiniz: [betikler/semrush-tablo-oku.js](betikler/semrush-tablo-oku.js). Semrush, Search Console ve GA4 tablolarında çalışır (HTML tablo, ARIA ızgara ve `data-ui-name` işaretli tablolar).

1. Tabloyu açın, mümkünse sayfa başına satır sayısını en yükseğe alın.
2. Geliştirici araçlarını açın (Mac: Cmd+Option+J, Windows: Ctrl+Shift+J), betiğin tamamını Konsol'a yapıştırıp Enter'a basın.
3. Sayfadaki en büyük tablo `.tsv` olarak iner (Excel'de Türkçe karakterler doğru açılsın diye BOM'lu). Çok sayfalı tablolar için betiğin başındaki `AYAR.biriktir = true` ile her sayfada çalıştırıp son sayfada indirin.

Betik yalnız ekranda zaten gördüğünüz veriyi okur, hiçbir yere göndermez. Yalnız kendi aboneliğinizdeki veriyi kendi işiniz için kullanın; toplu kazıma yapmayın ve aracın kullanım koşullarına uyun. Aracın kendi dışa aktarma özelliği kotanız içindeyse önce onu tercih edin.

### Ne sıklıkla bakılır

**Ayda bir** çoğu site için yeterlidir. Büyük bir teknik düzeltmeden sonra ek Site Audit taraması.

### Karar verdiren rakamlar

Site Audit hata sayısı ve sağlık puanı; Position Tracking'de çekirdek ticari kelimelerin sırası; kelime araştırmasında hacim ve KD. Planın başında ilk taramanın sağlık puanını, hata sayısını, Authority Score'u ve Semrush yapay zekâ görünürlük skorunu taban olarak kanıt defterine yazın. Geri bağlantı listesinde spam oranı yüksekse Authority Score'u tek başına yorumlamayın.

Tipik seyir: ilk taramada yüzlerce hata ve binlerce uyarı görmek olağandır; çoğu birkaç şablon hatasından gelir ve bir iki düzeltme yayınıyla hata sayısı sıfıra yaklaşır. Geriye genelde "düşük metin/HTML oranı" gibi bilgi niteliğindeki uyarılar kalır.

### Yanlış alarmlar ve çözümleri

| Bulgu | Gerçek | Ne yapılır |
|---|---|---|
| Çok sayıda "kırık dış bağlantı": `wa.me` 429 | WhatsApp bağlantısı botlara 429 döner, tarayıcıda açılır | Gizlemek yerine düzeltin: sunucu HTML'inde iç adres (ör. `/iletisim#whatsapp`), sayfa tarayıcıda çalışınca `wa.me`. Uyarı sıfırlanır. |
| Bot korumalı siteler 403 / 429 (kamu kurumları, şeffaflık sayfaları, bazı PDF'ler) | Gerçek tarayıcıda açılıyor | Hidden |
| Bir kaynak siteye giden bağlantılar topluca 404 | `curl` ile hepsi 200; site Semrush'a yavaş ya da yanlış cevap veriyor | Hidden |
| Belirli bir dilde (ör. Azerice) toplu dil uyuşmazlığı | Semrush'ın o dil için dil tespiti hatalı | Hidden |
| Uygulama giriş ve kayıt sayfaları | Bilerek `noindex` | Hidden |
| robots.txt'de `Content-Signal` "biçim hatası" | Standart dışı yönerge | Bütün sinyaller "evet" ise yorum satırına çevirin ([08](08-geo-yapay-zeka-gorunurlugu.md)) |
| Çok sayıda geçersiz `SoftwareApplication` (`offers` / `aggregateRating` eksik) | Puan eklemiyorsunuz (sahte ya da kendi topladığınız yorumla puan verilmez) | Sayfa türünü `Service` gibi puan gerektirmeyen bir türe çevirin; puan gerektiren şema kullanmayın |
| Yüzlerce kırık bağlantı | Her sayfada tekrar eden bir şerit (ör. müşteri logoları) artık yayında olmayan sitelere bağlanıyor; uyarı sayısı sayfa sayısıyla çarpılır | Gerçek hata; bağlantıları kaldırın |

Bilerek bırakılabilecek uyarılar: düşük metin/HTML oranı (kısa yasal metinler, çeviri sayfaları), "düşük okunabilirlik" bilgi notları, onaylı yasal metindeki adres metinli bağlantılar. Bırakma kararını tarihiyle yazın.

### Tuzaklar

- Araştırma ajanları bot korumasına takılıp "profil yok" diyebilir (ör. G2 gibi bir dizinde profil varken). Semrush bulgusu da ajan bulgusu da gerçek tarayıcıda doğrulanır.
- Keyword Overview'da veri yenileme kotası plana göre sınırlıdır. Hacimleri bir kez çekip dosyaya kaydedin.
- Deneme sürümünde başlanan projeler ücretli plana geçince sınırlara takılabilir; kurulumu bu tabloya göre yapın.

---

## 3.9 Ziyaretçi analiz betiği ve izin (consent) yönetimi

### Neden

GA4 ve Metrica dışında birinci taraf bir ziyaretçi analiz betiği (kendi yazdığınız ya da kendi alan adınızda çalışan bir analiz aracı) kullanmanın asıl kazancı: tanıtım sitesi ile uygulama panelini **aynı ziyaretçi** olarak bağlar, böylece "Google'dan geldi → hesap açtı → satın aldı" yolu tek kişide izlenir. Bu bölüm böyle bir betiğin izin yönetimiyle birlikte nasıl kurulacağını genel bir desenle anlatır; kendi aracınızın parametre adlarına uyarlayın.

### Kurulum adımları

1. Analiz aracında site için betik anahtarı alın (`<ANALIZ_BETIK_ANAHTARI>`). Site ve panel ayrı anahtar kullanmalı; her anahtar yalnız kendi izinli alan adından veri kabul etmeli.
2. Betiği **her sayfada** yükleyin ama izin gelene kadar veri toplamasın (ör. `data-consent="required"`):

   ```html
   <script>
     window.analiz = window.analiz || function(){
       (window.analiz.q = window.analiz.q || []).push(arguments)
     }
   </script>
   <script async
     src="https://<ANALIZ_ALANI>/t/analiz.js"
     data-key="<ANALIZ_BETIK_ANAHTARI>"
     data-endpoint="https://<ANALIZ_ALANI>/t/collect"
     data-consent="required"
     data-cookie-domain=".<ALAN_ADI>"></script>
   ```

3. Çerez banner'ına bağlayın: "Kabul et" → `analiz('consent', true)`, "Reddet" → `analiz('consent', false)`. Ziyaretçi daha önce seçim yaptıysa sayfa açılışında aynı çağrı yapılır.
4. **Ortak çerez alanı** (`data-cookie-domain=".<ALAN_ADI>"`): site (`<ALAN_ADI>`) ile panel (ör. `app.<ALAN_ADI>`) aynı ziyaretçi çerezini paylaşır. Ortak alana sonradan geçiyorsanız dikkat: betik önce sitenin kendi alanındaki eski çerezleri okursa ortak çerez hiç kullanılmaz. Bu eski çerezleri betik yüklenmeden önce silin.
5. Canlı ısı haritası gibi bir özellik raporu siteyi çerçevede (iframe) açıyorsa: betiğe rapor ekranının alan adlarını izinli kaynak olarak verin (ör. `data-viewer-origins`) ve sitenin `frame-ancestors` başlığına aynı adresleri ekleyin. Rapor ekranında betik veri kaydetmemeli.
6. Olay: `analiz('track', 'signup_click', { location: '<düğme-yeri>' })`. Kayıt tıklaması gibi kritik olayları hem GA4'e hem bu betiğe aynı ad ve parametreyle gönderin.
7. **Panel tarafı:** panelde de çerez izni gerekir; sol altta küçük bir izin kutusu yeterlidir, seçim `localStorage`'da tutulur. Müşteri sitelerine gömülen pencereler (gömülü widget sayfaları) ve iframe içinde açılan sayfalar hariç tutulur. Jeton taşıyan sayfalarda (şifre sıfırlama, davet, OAuth dönüşü) analiz hiç yüklenmez.

### Ne sıklıkla bakılır

Rapor açıldıkça; haftalık raporda "siteden panele geçen" ve "satın alan" sayısı.

### Karar verdiren rakamlar

Siteden panele geçen ziyaretçi, hesap açan, satın alan; kanal kırılımıyla.

### Tuzaklar

- **Kullanıcı adına "Kabul et" ya da "Reddet"e basmayın** (test ederken bile canlı sitede). Çerez onayı ziyaretçinin kararıdır; otomasyon bu düğmelere dokunmaz.
- Banner metninde araç adlarını yazıp yazmamak bir karardır; yazmıyorsanız en azından oturum kaydını anın ve araçların adını gizlilik metninde verin ([3.10](#310-çerez-onayı-hepsini-bağlayan-tek-akış)).
- Rapor ekranında (çerçeve içinde) betik ziyaretçi saymamalı; aksi halde site sahibinin bakışları trafiğe karışır.
- Form ya da talep kaydı sisteminiz (iletişim formlarını toplayan bir CRM ya da talep paneli) varsa, ilk kaynak kanalını oraya da yazın; analiz betiği ile form kaydını aynı `channel` değeriyle eşleştirmek dönüşüm analizini kolaylaştırır.

---

## 3.10 Çerez onayı: hepsini bağlayan tek akış

Tek bir bileşen (ör. `components/analytics-consent.tsx`) bütün analiz araçlarını yönetmeli. Genel akış:

| Durum | GA4 | Metrica | Clarity | Meta Pixel | Birinci taraf analiz betiği |
|---|---|---|---|---|---|
| Sayfa açıldı, seçim yok | Yüklü, `analytics_storage: denied` | Yüklenmez | Yüklenmez | Yüklenmez | Yüklü, veri toplamaz |
| "Kabul et" | `consent update: granted` | Yüklenir | Yüklenir + `consentv2` | Yüklenir | `consent, true` |
| "Reddet" | `consent update: denied` | Yüklenmez | Yüklenmez | Yüklenmez | `consent, false` |
| Önce kabul, sonra reddet | `denied` | Sayfa yenilenir | `consent, false` + yenileme | Yenileme | `consent, false` |

Gereken parçalar:

1. **Banner metni:** analiz ve reklam çerezi kullanıldığını, izin verilirse gezinme ve tıklamaların oturum kaydıyla ölçüleceğini, form alanlarına yazılanların kaydedilmediğini söyler; gizlilik politikasının çerez bölümüne bağlanır. Mobilde tek kısa satır kullanın: uzun metin mobil ilk ekranın önemli bir kısmını kaplar ve sayfanın en büyük içerik öğesi (LCP) olup performans ölçümünü bozabilir.
2. **Gizlilik politikasında "Çerezler ve analiz araçları" bölümü** (ör. `#cookies` çapası, sitenin her dilinde): kullandığınız araçlar (GA, Metrica, Clarity, Meta Pixel, analiz betiğiniz) adıyla; verinin yurt dışında işlendiği belirtilir.
3. **Altbilgide "Çerez tercihleri" düğmesi** banner'ı yeniden açar.
4. Seçim `localStorage`'da tek anahtarda tutulur; GA4 etiket kodu ilk sayfa görüntülemesinden önce bu anahtarı okur.

---

## 3.11 Araçların rakamları neden tutmaz

| Araç | Neyi sayar | Beklenen ilişki |
|---|---|---|
| GSC | Google'daki tık (onaydan bağımsız) | Organik trafiğin en geniş sayımı |
| GA4 | Oturum; Consent Mode ile onaysızlar için çerezsiz sinyal | Organik oturum, GSC tıklarına yakın ya da biraz altında |
| Metrica, Clarity | Yalnız "Kabul et" diyenler | Google'dan gelen ziyaret, GSC tıklarının küçük bir kısmı |
| Birinci taraf analiz betiği | Yalnız onay verenler; site + panel tek kişi | Metrica'ya benzer kapsama; yolculuk analizi için |

Kurallar:

- Bir aracın rakamını diğerine bölüp "dönüşüm oranı" çıkarmayın (ör. Metrica ziyareti / GSC tığı).
- Her aracı kendi geçmişine karşı okuyun: "GA4 organik oturum, önceki 28 güne göre".
- Bir panelde birden çok kaynak birleştiriliyorsa (iç genel bakış ekranı, BI panosu) kaynağı satırda yazın. Sık yapılan hata: "sitede ziyaret" toplamına bir yerde Metrica'nın Google ziyareti, başka yerde GSC tığı konur ve aynı ekranda bir rakam iki yerde farklı çıkar. Her kutunun kaynağı ve penceresi kutunun üstünde yazmalı.

---

## 3.12 Yeni site için kurulum kontrol listesi

| # | İş | Bitti mi |
|---|---|---|
| 1 | GSC alan adı mülkü (DNS TXT), en az 2 sahip | |
| 2 | GSC'ye site haritası gönderildi | |
| 3 | Google Cloud: Search Console API + Analytics Data API etkin, rolsüz servis hesabı, JSON anahtar güvenli yerde | |
| 4 | Servis hesabı GSC'de Sınırlı, GA4'te Görüntüleyici | |
| 5 | GA4 mülkü + tek web akışı; Consent Mode varsayılan `denied` | |
| 6 | Olaylar tek `track()` yardımcısından; parametre adlarında `source/medium/campaign/content/term` yok | |
| 7 | GA4'te önemli etkinlikler işaretlendi, tarihi kanıt defterine yazıldı | |
| 8 | GA4 sorgu parametresi gizleme (jeton, kimlik) | |
| 9 | GA4 ↔ GSC bağlantısı | |
| 10 | Bing Webmaster: site, site haritası, ana sayfa URL incelemesi; `site:` araması sonuç veriyor | |
| 11 | IndexNow anahtar dosyası yayında; deploy kancası canlı ortamda açık | |
| 12 | Test ve panel ortamlarında `X-Robots-Tag: noindex, nofollow` | |
| 13 | Metrica (yalnız site, onay sonrası, form kaydı kapalı) + JS hedefleri | |
| 14 | Clarity (onay sonrası, Dengeli maskeleme, hassas alanlarda `data-clarity-mask`) | |
| 15 | Birinci taraf analiz betiği (kullanılıyorsa) izin gelene kadar veri toplamıyor, banner'a bağlı, ortak çerez alanı | |
| 16 | Çerez banner'ı + gizlilik politikasında araç adlarıyla bölüm + altbilgide "Çerez tercihleri" | |
| 17 | Semrush: Site Audit + pazar başına bir Position Tracking projesi | |
| 18 | Kanıt defterine taban satırı (GSC, GA4, Semrush, yapay zekâ ölçümü) | |
