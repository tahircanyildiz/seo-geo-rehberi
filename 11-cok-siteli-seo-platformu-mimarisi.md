# 11. Çok siteli SEO platformu mimarisi

Bu rehberdeki yöntem tek bir sitede, site reposu ve birkaç yerel betikle uygulanabilir. Birden çok siteyi (kendi markalarınızı ya da ajans olarak müşteri sitelerini) yönetmeye başladığınızda ise aynı işi her sitede elle tekrarlamak hem yavaşlar hem hata üretir. Bu dosya, yöntemi **çok siteli, ekiplerin ortak kullanabileceği** bir platforma dönüştürmek için bir mimari önerir. Ayrıca platform hazır olana kadar her sitenin bugün nasıl çalışacağını anlatır (bölüm 8).

Bu bir başlangıç tasarımıdır. Kendi altyapınıza (mevcut CMS, blog servisi, panel) göre uyarlayın.

---

## 1. Hedef

Bir ekip platformda markasını ve sitesini tanımladığında şunları tek yerden yapabilmeli:

1. Ürün gerçeklerini, korunan ticari sorguları ve iç bağlantı kurallarını girmek.
2. Anahtar kelimeyi hedef sayfasıyla birlikte yönetmek (hangi sorgu hangi sayfanın).
3. Blog yazısını brif → taslak → denetim → insan onayı → yayın akışıyla üretmek.
4. Yayınlanan adresi otomatik olarak IndexNow'a, site haritasına ve dizin kuyruğuna göndermek.
5. Her yayını kanıt defterine yazıp 28. günde ölçmek.
6. Yapay zekâ görünürlüğünü haftalık ölçmek.

Tek sitede bunların her biri elle ya da yerel betiklerle yapılır; hangi parçanın neden gerektiği önceki dosyalarda anlatılıyor.

---

## 2. Tipik başlangıç noktası

Çoğu ekip platform kurmaya şu parçalarla başlar:

| Parça | Genelde ne yapar |
|---|---|
| Blog / içerik servisi (headless CMS ya da kendi API'niz) | Site başına yazılar, diller, kanonik adres, yazma API'si |
| Keyword listesi | Marka, dil, hizmet ve anahtar kelime bağlantıları; öncelik, not |
| İçerik üretimi | Yapay zekâ ile konu seçimi, yazı üretimi, iç bağlantı ekleme, CTA, yazar kartı |
| Analitik | Ziyaretçi davranışı, form ve talep kayıtları |
| Panel | Marka bilgileri, keywordler, entegrasyonlar, blog planı |

Bu parçalar tek başına yeterli değildir. Aşağıdaki bölüm, bu tür sistemlerde en sık görülen tasarım hatalarını ve platformda nasıl önleneceğini listeler.

---

## 3. Sık görülen tasarım hataları ve çözümleri

| Hata | Etkisi | Çözüm |
|---|---|---|
| Güncelleme (PATCH) gönderilmeyen alanları varsayılana çekiyor (ör. `status` → taslak) | Gövde ya da görsel düzeltmesi yayındaki yazıyı yayından kaldırabilir | PATCH yalnız gönderilen alanları değiştirsin. Durum değişikliği ayrı bir uç olsun (`/publish`, `/unpublish`). |
| Her güncelleme `updated_at`'i şimdiye çekiyor ve bu `dateModified` olarak yayınlanıyor | Görsel ya da meta düzeltmesi arama motoruna yanlış tazelik sinyali gönderir | `content_updated_at` ayrı tutulsun; yalnız gövde, başlık ya da ana bölüm değişince güncellensin. |
| Site başına tek yazma anahtarı | Birden çok istemci (platformun üretimi, sitenin otomasyonu) aynı anahtarı paylaşır; biri anahtarı yenileyince diğeri kesilir | Site başına birden fazla adlandırılmış anahtar (ör. "platform-uretim", "site-otomasyonu"), ayrı yetki ve ayrı iptal. |
| İç bağlantı motoru yönlendirmeleri bilmiyor | Birleştirilen ya da taşınan sayfalara bağlantı verilir, 301/308 zinciri oluşur | Bağlantı motoru sitenin yönlendirme listesini ve "taşınan sayfalar"ı okusun. Kaynak olarak sitenin kural dosyası kullanılsın ([sablonlar/blog-link-rules.json.ornek](sablonlar/blog-link-rules.json.ornek)). |
| Bağlantı çapalarını model serbestçe seçiyor | Ticari baş terimler yanlış sayfaya (blog yazısına) bağlanır, ticari sayfa zayıflar | "Sorgu → hedef sayfa" sahiplik tablosu (bölüm 4.3) bağlantı motorunun girdisi olsun. Model yalnız tablodaki eşleşmeler içinde seçsin. |
| CTA hep ana sayfaya gidiyor | Ticari niyetli okur ilgili ürün sayfası yerine ana sayfaya düşer | CTA hedefi yazının kümesine göre (hub sayfası) seçilsin; site profiline "küme → CTA hedefi" eşlemesi eklensin. |
| Gerçek yazar yokken genel bir "editör kurulu" kartı | Gerçek olmayan bir uzmanlık sinyali; güveni zedeler | Yazar kartı yalnız gerçek kişi kaydı varsa gösterilsin; yoksa hiç gösterilmesin. |
| Marka profili otomatik dolduruluyor ve kimse kontrol etmiyor | Model, profildeki yanlış bilgiyle (olmayan kanal, abartılı iddia) yazı üretir | Marka profiline "ürün gerçekleri" ve "yapmadıklarımız" alanları; üretim sonrası otomatik iddia denetimi (bölüm 4.2). |
| Konu kapsamı çok geniş | Ürünle ilgisiz yazılar çıkar, sitenin konu odağı bulanır | Site profiline "ilgi şartı" ve "yazılmayacaklar" listesi; şart sağlanmazsa o gün yazı çıkmasın. |
| Arama hacmi bilinmiyor | Konu önceliği tahmine göre yapılır | Hacim kaynağı eklensin: GSC gösterimi, Google Autocomplete varlığı ([betikler/autocomplete-talep.mjs](betikler/autocomplete-talep.mjs)), isteğe bağlı ücretli veri (DataForSEO, Semrush). Kaynak ve ölçüm tarihi değerle birlikte saklansın. |
| Yayın sonrası dizin takibi yok | Yazının Google'da durumu bilinmez | Dizin modülü (bölüm 4.8). |
| Görsel üretiminde marka stili yok | Her sitede aynı genel stok görüntü | Marka başına görsel stili, logo yerleşim kuralları ve izinli referans yüzler (bölüm 4.7). |

---

## 4. Önerilen modül: "SEO Çalışma Alanı"

Her marka (ve marka altındaki her site) için bir çalışma alanı. Aşağıdaki parçalardan oluşur.

### 4.1 Site profili

Bütün parçaların ortak girdisi. Platform hazır olana kadar ekipler bunu sitelerinin reposunda bir YAML dosyası olarak tutabilir; platforma geçince aynı alanlar veritabanına taşınır.

```yaml
# seo/site-profili.yaml
marka: <MARKA>
alan_adi: <ALAN_ADI>            # ör. ornek.com
varsayilan_dil: tr
diller: [tr, en]                 # dil önekleri: varsayılan dil kök, diğerleri /en, /de ...
kismi_cevrilen_yollar: []        # yalnız bazı dillerde olan sayfalar

olcum:
  gsc_mulku: sc-domain:<ALAN_ADI>
  ga4_olcum_kimligi: <GA4_OLCUM_KIMLIGI>
  metrica_sayaci: <METRICA_SAYAC_NO>      # isteğe bağlı
  clarity_projesi: <CLARITY_PROJE_KIMLIGI> # isteğe bağlı
  indexnow_anahtari_ortam_degiskeni: INDEXNOW_KEY

blog:
  servis: <BLOG_SERVISI>         # ör. kendi API'niz ya da headless CMS
  site_anahtari: <SITE_ANAHTARI>
  yazma_anahtari_ortam_degiskeni: BLOG_API_KEY
  yayin_saati: "10:00"
  onaysiz_yayin: false

icerik:
  ilgi_sarti: >
    <Ürününüzün çözdüğü problem alanı ve doğrudan ilgili konular.>
    Ürünle doğrudan ilgisi olmayan konu yazılmaz.
  yazilmayacaklar:
    - genel ekonomi ve vergi haberleri
    - ürünle ilgisi kurulamayan mevzuat
  kategoriler_haftalik: { <kategori-1>: 2, <kategori-2>: 2, <kategori-3>: 2, mevzuat: 1 }
  iddialar_dosyasi: seo/IDDIALAR.md
  kullanilmayacak_terimler: [<TERIM_1>, <TERIM_2>]
  ornek_kisi_adlari: [<AD_1>, <AD_2>, <AD_3>]

kumeler:                         # küme → hub sayfası → CTA hedefi
  - ad: <kume-1>
    hub: /cozumler/<kume-1>
    cta: /cozumler/<kume-1>
  - ad: <kume-2>
    hub: /urun/<kume-2>
    cta: /urun/<kume-2>

gorsel:
  stil: "photorealistic editorial stock photo, natural light"
  logo_dosyasi: <LOGO_YOLU>
  referans_yuzler_kasada: true   # dosyalar repoda değil, kasada
```

### 4.2 Ürün gerçekleri ve iddia denetimi

- `IDDIALAR.md` içeriği iki listeye ayrılır: "yaparız" ve "yapmayız / söylemeyiz". Her madde bir kaynakla (doküman, ekran, ürün sahibi onayı) bağlanır.
- Üretilen her taslak yayından önce iki denetimden geçer:
  1. Kural tabanlı tarama: yasaklı ifadeler, kullanılmayacak terimler, ölçülmemiş rakam kalıpları ([betikler/check-claims.mjs](betikler/check-claims.mjs)).
  2. Marka adının geçtiği cümlelerin ayrı bir listesi. Bu liste insan onay ekranında ayrıca gösterilir, çünkü asıl hatalar orada çıkar ([10](10-kurallar-ve-dersler.md) A.1).
- Mevzuat ve tarih içeren cümleler "birincil kaynak gerekli" etiketi alır; kaynak bağlantısı olmadan onaylanamaz.

### 4.3 Sorgu sahipliği

Keyword kaydına şu alanlar eklenir:

| Alan | Açıklama |
|---|---|
| `hedef_sayfa` | Bu sorguyu taşıyan tek sayfa (ticari sayfa ya da yazı). Bir sorgunun yalnız bir sahibi olur. |
| `niyet` | ticari / bilgi / gezinme / marka |
| `korunan` | true ise blog yazısı bu sorguyu hedefleyemez; yalnız sahibine bağlantı verir. |
| `hacim`, `hacim_kaynagi`, `hacim_tarihi` | Ör. 5.400 / semrush / 2026-01-15 ya da gsc-gosterim / autocomplete. |
| `kume` | Site profilindeki kümelerden biri. |
| `durum` | aktif / pasif (silme yerine pasif; silme geri alınamaz). |

Bu tablo üç yerde kullanılır: konu seçimi, yamyamlık denetimi ve iç bağlantı motoru.

### 4.4 İçerik hattı

Her yazı bir durum makinesinden geçer. Her geçiş kayıt altına alınır.

```
fikir → brif → taslak → denetimler → insan onayı → yayın → canlı doğrulama → dizin kuyruğu → kanıt defteri
                 ↑            │
                 └── düzelt ──┘
```

| Adım | Girdi | Çıktı | Tek sitede karşılığı |
|---|---|---|---|
| Brif | Sorgu, hacim, niyet, küme, hedef sayfa | Brif belgesi ([sablonlar/BRIEF-sablonu.md](sablonlar/BRIEF-sablonu.md)) | Dalga klasöründeki `BRIEF.md`, `KELIMELER.md` |
| Taslak | Brif + site profili + iddialar | HTML gövde, meta başlık, açıklama, SSS, görsel planı | Yazar alt ajanlar ya da [günlük otomasyon](otomasyon/gunluk-blog/) |
| Denetimler | Taslak | Geçti/kaldı raporu | `check-claims`, `check-overlap`, bağlantı ve yapı denetimi |
| İnsan onayı | Taslak + rapor + marka cümleleri listesi | Onay ya da düzeltme notu | Kuyrukta `onayla` komutu ya da elle inceleme |
| Yayın | Onaylı taslak | Yayındaki adres | [betikler/blog-api-istemcisi.mjs](betikler/blog-api-istemcisi.mjs) |
| Canlı doğrulama | Adres | 200, başlık, robots, iç link ve görsel kontrolü | [betikler/canli-dogrulama.mjs](betikler/canli-dogrulama.mjs) |
| Dizin kuyruğu | Adres | IndexNow bildirimi, kuyruk satırı | `indexnow-gonder.mjs` + kuyruk dosyası |
| Kanıt defteri | Adres, sorgu, taban | Defter satırı ve okuma hatırlatması | [sablonlar/kanit-defteri-sablonu.md](sablonlar/kanit-defteri-sablonu.md) |

### 4.5 Denetimler servis olarak

Yerel betik olan denetimler ortak bir servise taşınır ve her site kendi kural dosyalarıyla çağırır:

| Denetim | Girdi | Durduran koşul |
|---|---|---|
| İddia | Taslak + `IDDIALAR.md` | Yasaklı ifade, ölçülmemiş rakam kalıbı |
| Yamyamlık | Taslak + sorgu sahipliği + mevcut yazılar | Korunan sorguyu hedefleme; slug benzerliği (Jaccard ≥ 0,5) |
| Bağlantı | Taslak | Kırık iç/dış bağlantı, yönlendirmeye giden bağlantı (bot korumalı siteler için tanımlı User-Agent ile) |
| Kaynak | Taslak | Mevzuat cümlesinde birincil kaynak yok |
| Yapı | Taslak | Başlık uzunluğu (≤ 65), H1 tekliği, içindekiler bağlantıları, SSS biçimi |
| Görsel | Görsel dosyaları | Boyut, biçim (webp), alt metin; insan gözü kontrolü işaretlenmemiş |

### 4.6 İç bağlantı kural motoru

- Kaynak: sitenin kural dosyası (terim → hedef sayfa, dil başına), taşınan sayfalar listesi, ölü dış bağlantılar listesi, sabitlenmiş yazılar (hub başına).
- Yönlendirme listesini bilir; asla yönlendirilen adrese bağlantı vermez.
- Kural sırası önemlidir: daha özel kural önce gelir (ör. "X fiyatları" kuralı genel "X" kuralından önce).
- Eski yazılara otomatik bağlantı ekleme (ters bağlantı) site ayarıyla açılıp kapanır ve her ekleme kayda geçer.

### 4.7 Görsel üretimi

- Marka başına stil ve olumsuz istem listesi (tanınır marka logosu, okunur yazı, çocuk vb.; [10](10-kurallar-ve-dersler.md) I).
- Logo yerleşimi ikinci adımda.
- Referans yüz kullanılacaksa: kişinin yazılı izni, dosyalar yalnız kasada, kullanım kaydı. Alt metne kişisel özellik yazılmaz.
- Yayındaki görsel değiştirilecekse yeni dosya adı ve bütün referansların güncellenmesi otomatik ([betikler/gorsel-v2.mjs](betikler/gorsel-v2.mjs)).

### 4.8 Dizin modülü

| Parça | Nasıl |
|---|---|
| IndexNow | Her yayın ve güncellemede otomatik bildirim. |
| Site haritası | Yeni dalga sonrası yeniden gönderim hatırlatması (site sahibi arayüzden gönderir ya da yetkili hesap gerekir). |
| Durum ölçümü | URL Inspection API ile toplu denetim (servis hesabı yalnız okuma). Günlük ya da haftalık ([betikler/gsc-url-denetimi.mjs](betikler/gsc-url-denetimi.mjs)). |
| Dizin isteği kuyruğu | Öncelik sırasına göre kuyruk (bilinmeyen → keşfedilen → taranıp eklenmeyen ticari). İstek arayüzden yapılır; kota 24 saatlik kayan pencere, günde ~10. Modül her gün aynı saatte "bugün istenecek adresler" listesini çıkarır, sorumlu kişi gönderir, sonuç kuyruğa işlenir ([07](07-dizine-ekleme-ve-tarama.md)). |
| Uyarılar | 7 gündür "bilinmiyor" kalan adres, 30 gündür "taranıp eklenmeyen" ticari sayfa. |

### 4.9 Ölçüm ve kanıt defteri

- GSC (sorgu, sayfa, ülke, cihaz), GA4 (önemli etkinlikler), isteğe bağlı Metrica verisi günlük çekilir.
- Her yayın satırında hipotez, ölçüt, taban, okuma tarihi; okuma günü gelince otomatik rapor taslağı.
- Form ve talep sistemiyle sayfa → talep eşlemesi: hangi sayfa ya da yazı gerçek talep getirdi.

### 4.10 Yapay zekâ görünürlüğü

- Site başına sabit soru seti (12-20 soru önerilir), motorlar: Google AI Modu, Gemini, ChatGPT, Bing/Copilot, Perplexity.
- Haftalık ölçüm; her cevap için "anıldı mı", "kaynak olarak çıktı mı", "doğru bilgi mi". Yanlış bilgi (eski fiyat, olmayan özellik) ayrı listelenir ([08](08-geo-yapay-zeka-gorunurlugu.md)).
- Ölçüm hesapları ayrı tutulur; ölçüm sonunda ayarlar kontrol edilir.

### 4.11 Yetki, gizli bilgi, onay

- Gizli değerler (blog yazma anahtarı, servis hesabı, görsel API anahtarı) kasada; panelde yalnız "tanımlı / tanımsız" görünür.
- Yayın, canlı içerik güncellemesi ve toplu düzeltme onay ister; onay veren ve zaman kaydedilir.
- Kişisel veri (müşteri listesi, form verisi) üretim modellerine ve dış servislere gönderilmez.
- Ajans kullanımında her müşteri ayrı bir kiracıdır (tenant); veriler, anahtarlar ve ölçüm hesapları kiracılar arasında paylaşılmaz.

---

## 5. Veri modeli taslağı

| Tablo | Ana alanlar |
|---|---|
| `seo_site_profiles` | tenant_id, brand_id, domain, default_locale, locales, measurement (json), blog (json), content_rules (json), clusters (json), image_style (json) |
| `seo_claims` | site_id, type (yapariz / yapmayiz / terim), text, source, approved_by, approved_at |
| `seo_query_ownership` | site_id, keyword, target_url, intent, protected, volume, volume_source, volume_date, cluster, status |
| `seo_link_rules` | site_id, locale, pattern, target_url, priority, kind (kural / tasinan / olu-dis / sabit) |
| `seo_content_items` | site_id, query_id, state, brief, draft_ref, checks (json), approved_by, published_url, published_at |
| `seo_index_queue` | site_id, url, priority, last_status, last_checked_at, requested_at, result |
| `seo_evidence_ledger` | site_id, date, change_ref, urls, hypothesis, metric, baseline, read_on, result |
| `seo_ai_visibility` | site_id, date, engine, question_id, mentioned, cited, accurate, notes |
| `seo_api_keys` | site_id, name, scope, hash, created_at, revoked_at |

---

## 6. Panel ekranları taslağı

1. **Site profili:** alan adı, diller, ölçüm kimlikleri, kümeler, ilgi şartı, görsel stili.
2. **Ürün gerçekleri:** iki sütun (yaparız / yapmayız), her maddeye kaynak.
3. **Sorgular:** keyword listesi + hedef sayfa + niyet + korunan + hacim kaynağı; yamyamlık uyarıları.
4. **İçerik hattı:** durum sütunlu pano (brif, taslak, denetimde, onay bekliyor, yayında, doğrulandı).
5. **Onay ekranı:** taslak önizleme, denetim raporu, marka cümleleri listesi, kaynak gerektiren cümleler.
6. **Dizin:** adres, son durum, son tarama, istek tarihi; "bugünün listesi".
7. **Kanıt defteri:** yayın satırları, okuma takvimi, sonuç.
8. **Yapay zekâ görünürlüğü:** soru × motor tablosu, haftalık eğilim.

---

## 7. Yol haritası önerisi

| Faz | Süre (tahmin) | Çıktı |
|---|---|---|
| Faz 0 | Hemen | Bu rehber. Her site, reposunda `seo/` klasörüyle çalışır (bölüm 8). |
| Faz 1 | 2-4 hafta | Blog servisi temelleri: doğru PATCH davranışı, `content_updated_at`, site başına çoklu anahtar. İç bağlantı motoruna yönlendirme farkındalığı ve kural dosyası girişi. Yazar kartı yalnız gerçek kişiyle. |
| Faz 2 | 4-8 hafta | Site profili, ürün gerçekleri ve sorgu sahipliği tabloları + panel ekranları. Denetimlerin servise taşınması. İnsan onay ekranı. |
| Faz 3 | 8-12 hafta | Dizin modülü, ölçüm çekimi ve kanıt defteri, yapay zekâ görünürlüğü ekranı, form/talep bağlantısı. |

Süreler tahmindir; ekip büyüklüğüne göre değişir.

---

## 8. Platform hazır olana kadar: site reposunda `seo/` klasörü

Ekipler bugün başlayabilir. Önerilen düzen:

```
<site-reposu>/
  seo/
    site-profili.yaml          # bölüm 4.1
    IDDIALAR.md                # sablonlar/IDDIALAR-sablonu.md
    KONULAR.md                 # sablonlar/KONULAR-sablonu.md
    korunan-sorgular.json      # yamyamlık denetimi girdisi
    blog-link-rules.json       # sablonlar/blog-link-rules.json.ornek
    blog-redirects.json        # sablonlar/blog-redirects.json.ornek
    kanit-defteri.md           # sablonlar/kanit-defteri-sablonu.md
    ai-gorunurluk-sorulari.md  # sablonlar/ai-gorunurluk-sorulari.md
  docs-for-agents/
    seo.md                     # Claude Code'un siteyi anlaması için kısa özet
```

Repoya girmeyecekler (`.git/info/exclude` ya da ayrı klasör): denetim raporları, dizin kuyruğu ve gönderim kaydı, taslaklar, ölçüm çıktıları, görsel üretim girdileri.

Dosya adları ve alanlar platform modülünün alanlarıyla aynı adlandırılmıştır; platform gelince dosyalar doğrudan içe aktarılır.

---

## 9. Kurulumda verilmesi gereken kararlar

1. **Yazıyı kim üretecek?** Platform mu, yoksa siteler kendi otomasyonunu mu sürdürecek? İkisi aynı dilde çalışırsa konu çakışır ([10](10-kurallar-ve-dersler.md) H.5).
2. **Hacim verisi nereden gelecek?** Ücretli veri (DataForSEO, Semrush API) şirket genelinde alınacak mı? Alınmazsa hacim kaynağı GSC + Autocomplete olur.
3. **Dizin isteğini kim gönderecek?** İstek arayüzden yapıldığı için bir kişinin Search Console oturumu gerekir; sorumlu kişi ve kayıt kuralı belirlenmeli.
4. **Yapay zekâ görünürlüğü hangi hesaplarla ölçülecek?** Kişisel hesaplar sonuçları kişiselleştirir; ayrı ölçüm hesapları önerilir.
5. **Marka yüzü kullanılacak mı?** Kullanılacaksa şirket genelinde yazılı izin metni ve saklama kuralı.
6. **Ajans kullanımında kiracı ayrımı:** müşteri verisi, anahtarlar ve ölçüm hesapları nasıl ayrılacak, müşteri ayrılınca veriler nasıl teslim edilip silinecek.
