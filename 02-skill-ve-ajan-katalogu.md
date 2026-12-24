# 02. Skill ve ajan kataloğu

Bu bölüm, [01-repolar-ve-kurulum.md](01-repolar-ve-kurulum.md)'deki kurulumdan sonra makinenizde bulunan her SEO/GEO skill'ini ve alt ajanını tek tek anlatır: ne yapar, ne zaman seçilir, ne ister, ne üretir, ne kadar pahalıdır, API anahtarı ister mi ve ne kadar önerilir. Sonda "hangi iş için hangi skill" karar tablosu, aynı işi yapan setler arasında hangisinin önerildiği ve önerilen kullanım ritmi var.

Sayımlar ve ayrıntılar skill dosyalarının kendisinden ve GitHub'daki repolardan derlendi. claude-seo satırları 2.7.x skill dosyalarına dayanır; yazım tarihindeki son sürüm olan 3.0.0'ın farkları [3. bölümde](#3-claude-seo-eklenti-skillleri-ve-v300-farkları).

| Set | Katalogun dayandığı sürüm | Skill | Ajan | Çağırma |
|---|---|---|---|---|
| claude-seo (AgriciDaniel) | 2.7.x (yazım tarihindeki son sürüm: 3.0.0) | 35 (29 çekirdek + 6 eklenti skill'i) | 21 | `/seo <komut>` ya da skill adı |
| aaron-marketing-skills (aaron-he-zhu), yalnız SEO/GEO | 20.2.0 | 16 | 0 | skill adı ya da doğal dil |
| geo-seo-claude (zubair-trabzada) | sürüm etiketi yok (`main` dalı) | 16 (`geo` + 15 alt skill) | 5 | `/geo <komut>` |
| SEO-GEO-AEO-Skill (SNLabat) | 1.0.0 (README) | 1 | 0 | `/seo-geo-aeo` |
| **Toplam** | | **68** | **26** | |

Kapsam dışı: Makinenizde SEO dışı başka skill'ler de olabilir; bu katalogda yalnız SEO/GEO skill'leri var (bkz. [12. bölüm](#12-kapsam-dışı-skilller)).

---

## İçindekiler

0. [Bu katalog nasıl okunur](#0-bu-katalog-nasıl-okunur)
1. [Çağırma biçimleri ve betikleri doğrudan çalıştırma](#1-çağırma-biçimleri-ve-betikleri-doğrudan-çalıştırma)
2. [claude-seo: 29 çekirdek skill](#2-claude-seo-29-çekirdek-skill)
3. [claude-seo: eklenti skill'leri ve v3.0.0 farkları](#3-claude-seo-eklenti-skillleri-ve-v300-farkları)
4. [aaron-marketing-skills: 16 SEO/GEO skill'i](#4-aaron-marketing-skills-16-seogeo-skilli)
5. [geo-seo-claude: 16 skill](#5-geo-seo-claude-16-skill)
6. [SEO-GEO-AEO-Skill (SNLabat)](#6-seo-geo-aeo-skill-snlabat)
7. [Alt ajanlar](#7-alt-ajanlar)
8. [Hangi iş için hangi skill: karar tablosu](#8-hangi-iş-için-hangi-skill-karar-tablosu)
9. [Aynı işi yapan setler: öneri ve çelişki kararları](#9-aynı-işi-yapan-setler-öneri-ve-çelişki-kararları)
10. [Önerilen kullanım ritmi](#10-önerilen-kullanım-ritmi)
11. [Maliyet ve verim ipuçları](#11-maliyet-ve-verim-ipuçları)
12. [Kapsam dışı skill'ler](#12-kapsam-dışı-skilller)
13. [Kendi ortamınızda kontrol edin](#13-kendi-ortamınızda-kontrol-edin)

---

## 0. Bu katalog nasıl okunur

### Sütunlar

| Sütun | Anlamı |
|---|---|
| **Ne yapar** | Skill'in kendi belgesinde (SKILL.md) yazan iş, Türkçe özet |
| **Ne zaman** | Bu skill'i hangi durumda seçersiniz; gerekiyorsa hangi durumda seçmezsiniz |
| **Girdi → Çıktı** | Sizin vermeniz gereken; skill'in ürettiği (dosya adları skill belgesinden alındı) |
| **Ağırlık** | Token ve süre açısından ne kadar pahalı (ölçek aşağıda) |
| **Anahtar** | Yok / İsteğe bağlı (verirseniz daha çok veri) / Zorunlu (yoksa çalışmaz) / Ücretli |
| **Öneri** | Ne kadar ve nasıl kullanılması önerildiği (ölçek aşağıda) ve varsa dikkat notu |

### Ağırlık ölçeği

| Düzey | Anlamı | Örnek |
|---|---|---|
| Hafif | Ana oturumda birkaç araç çağrısı; alt ajan yok; tek sayfa ya da tek dosya | `seo-hreflang`, `geo-llmstxt`, `seo-drift` |
| Orta | Ana oturumda uzun iş: birden çok sayfa çekme, birkaç web araması, yerel betikler | `seo-page`, `seo-schema`, `keyword-research` |
| Ağır | Çok sayıda web araması ya da sayfa çekme, veya bir-iki alt ajan | `seo-cluster` (8-12 WebSearch), `seo-sxo`, `seo-competitor-pages` |
| Çok ağır | Beş ya da daha fazla paralel alt ajan ve site taraması | `seo-audit` (11-18 ajan), `geo-audit` (5 ajan) |

Bu sıralama token ölçümü değildir; skill belgelerinden çıkarıldı: kaç alt ajan başlatıyor, kaç web araması yapıyor, kaç sayfa tarıyor. Eklenti olarak kurulan setlerde `claude plugin details <eklenti>` komutu tahmini token maliyetini gösterir.

### "Öneri" ölçeği

| Etiket | Anlamı |
|---|---|
| **Temel** | Çoğu site için düzenli kullanılması önerilir |
| **Yöntem kaynağı** | Skill'i her seferinde çağırmasanız da SKILL.md ve referans dosyalarındaki kuralları okuyup işinize uygulayın |
| **Gerekirse** | Belirli bir iş ya da site tipi için (yerel işletme, e-ticaret, çok dilli site, ajans işi...) |
| **Anahtar gerekir** | Yalnız ilgili API anahtarı ya da MCP sunucusu bağlıysa çalışır |
| **Dikkatli** | Bilinen sınırları var; sonucu doğrulayarak kullanın |
| **Önerilmez** | Yerine başka bir skill ya da yol önerilir; sebebi yazılı |

### Her set için geçerli notlar

- **Dil.** Skill'ler İngilizce yazılmış, çıktı varsayılan olarak İngilizce gelebilir. İsteğinize "raporu Türkçe yaz" ekleyin.
- **WebSearch genellikle ABD'den bakar.** Claude Code'un WebSearch aracı sonuçları çoğunlukla ABD dizininden döndürür, Türkiye (ya da başka bir yerel pazar) SERP'inden değil. WebSearch kullanan skill'lerin (cluster, sxo, competitor-pages, geo, content-brief, plan, programmatic) yerel sorgu sonuçlarını Chrome'da hedef ülkenin Google'ıyla ya da Search Console verisiyle doğrulayın ([01 §8](01-repolar-ve-kurulum.md#8-anahtar-yoksa-ne-çalışır-ne-çalışmaz)).
- **Çalışma klasörü.** Bütün setler çıktıyı o an bulunduğunuz klasöre yazar. Denetimleri `~/seo-calisma/<SITE_ANAHTARI>/` gibi ayrı bir klasörde başlatın ([01 §3](01-repolar-ve-kurulum.md#3-önerilen-klasör-düzeni)).
- **Reklam ve imza satırları.** claude-seo büyük raporların (audit, page, technical, content, schema, geo, plan, cluster, sxo vb.) sonuna yazarının topluluk bağlantılarını içeren bir alt bilgi ekler. seo-geo-aeo rapora yazar imzası ekler. Raporu başka ekibe ya da müşteriye göndermeden önce bu satırları silin.
- **Ölçülmemiş sayı yok.** claude-seo `validate_audit_data.py` ile hacim, zorluk ve sıra gibi metrikleri yalnız ölçülmüş bir kaynak etiketiyle rapora alır. aaron her metriği **Ölçüldü / Tahmin / Bilinmiyor** diye etiketler, karar için kritik girdi eksikse `NOT_SCORED` yazar. Bu kuralları siz de koruyun: ölçüm aracı yoksa görünürlük puanı ya da arama hacmi uydurulmaz.
- **Kişisel ve müşteri verisi.** Bazı betikler sorguları ve adresleri dış servislere gönderir (Google Autocomplete, Firecrawl, Tavily, DataForSEO). Yalnız herkese açık adresler ve genel anahtar kelimelerle kullanın.

---

## 1. Çağırma biçimleri ve betikleri doğrudan çalıştırma

### Skill çağırma

```text
/seo audit https://<ALAN_ADI>
/seo page https://<ALAN_ADI>/fiyatlar
/seo-page https://<ALAN_ADI>/fiyatlar          # aynı iş, doğrudan skill adıyla (elle kurulum)
/seo drift baseline https://<ALAN_ADI>/fiyatlar
/geo citability https://<ALAN_ADI>/rehber
/keyword-research <tohum kelime> için Türkiye pazarında, Türkçe anahtar kelime araştırması yap
```

| Set | Nasıl çağrılır | Not |
|---|---|---|
| claude-seo | `/seo <komut> <argüman>`: `seo` hub skill'i ilk kelimeyi komut sayar ve ilgili alt skill'i yükler. Alt skill'ler kendi adıyla da çağrılır (`/seo-schema <url>`). | Eklenti kurulumunda adlar `claude-seo:` ön ekiyle görünebilir; kurulumdan sonra `/` menüsünden kontrol edin. |
| geo-seo-claude | `/geo <komut> <url>`; alt skill'ler `geo-<ad>` adıyla | Komut listesi [5. bölümde](#5-geo-seo-claude-16-skill). |
| aaron | Elle kurulumda komut hub'ı yok. Skill adıyla (`/serp-analysis ...`) ya da doğal dille. | Eklenti kurulumunda `aaron-marketing:` ön eki görülebilir; `/` menüsünden kontrol edin. |
| SNLabat | `/seo-geo-aeo <url>` | Önce "Hızlı mı, Tam mı?" diye sorar. |
| Ajanlar | Genelde skill'ler başlatır. Doğrudan da istenebilir: "seo-schema ajanını https://<ALAN_ADI>/fiyatlar için çalıştır". | [7. bölüm](#7-alt-ajanlar) |

**Doğal dil tuzağı.** "Teknik SEO'yu kontrol et" dediğinizde üç set de aday: `seo-technical`, `technical-seo-checker`, `geo-technical`. Claude açıklamalara bakıp birini seçer ve hangisini seçeceği önceden belli değildir. Aynı durum içerik (`seo-content`, `content-quality-auditor`, `geo-content`) ve şema (`seo-schema`, `serp-markup-builder`, `geo-schema`) için de geçerli. Önerilen skill'i ([9. bölüm](#9-aynı-işi-yapan-setler-öneri-ve-çelişki-kararları)) adıyla yazın.

### Betikleri doğrudan çalıştırma (token harcamaz)

Skill'lerin arkasındaki betiklerin çoğu deterministiktir: aynı girdiye aynı çıktıyı verir, model kullanmaz. Tekrarlanan kontrolleri bunlarla yapın; çok siteli bir platformda otomatik kontrollere dönüştürülecek parçalar da bunlardır ([11-cok-siteli-seo-platformu-mimarisi.md](11-cok-siteli-seo-platformu-mimarisi.md)).

```bash
# claude-seo: betikler kendi Python ortamında, "claude-seo run" ile çalışır (elle kurulum yolu)
CS="$HOME/.claude/skills/seo/scripts/claude-seo"
"$CS" run page_checks.py --url https://<ALAN_ADI>/fiyatlar          # 47 sayfa içi kontrol, JSON
"$CS" run transport_check.py https://<ALAN_ADI> --json               # TLS, güvenlik başlıkları, yönlendirmeler
"$CS" run crawl_site.py https://<ALAN_ADI> --max-pages 100 --output crawl-summary.json
"$CS" run keyword_discover.py --crawl crawl-summary.json --output keyword-discovery.json   # çevrimdışı; hacim hep null
"$CS" run agentic_check.py https://<ALAN_ADI> --json                 # ajan hazırlığı
"$CS" run drift_baseline.py https://<ALAN_ADI>/fiyatlar --skip-cwv   # deploy öncesi
"$CS" run drift_compare.py  https://<ALAN_ADI>/fiyatlar --skip-cwv   # deploy sonrası
"$CS" run content_humanize.py taslak.md -o taslak-temiz.md          # yapay zekâ kalıpları + görünmez karakter temizliği
"$CS" run seo_updates.py --kind core --limit 500 --json             # Google güncelleme kaydı

# geo-seo-claude: betiklerin ilk satırı kendi venv'ine sabitlendi, doğrudan çalışır
G="$HOME/.claude/skills/geo/scripts"
"$G/citability_scorer.py" https://<ALAN_ADI>/rehber                 # 0-100 alıntılanabilirlik
"$G/fetch_page.py" https://<ALAN_ADI> robots                          # modlar: page, robots, llms, sitemap, blocks, full
"$G/llmstxt_generator.py" https://<ALAN_ADI> validate                 # ya da generate

# aaron: yalnız standart kütüphane; klon klasöründen
A="$HOME/seo-araclari/aaron-marketing-skills/scripts/connectors"
python3 "$A/crawl.py" https://<ALAN_ADI> --max-pages 200 --own-site > tarama.json
python3 "$A/linkgraph.py" tarama.json --top 20                       # yetim sayfa, derinlik, iç PageRank
python3 "$A/schema_lint.py" https://<ALAN_ADI>/fiyatlar --pretty
python3 "$A/robots.py" https://<ALAN_ADI> --ua OAI-SearchBot --path /fiyatlar
```

`--own-site` (`--no-robots`) robots.txt kurallarını yok sayar; yalnız kendi sitenizde kullanın.

---

## 2. claude-seo: 29 çekirdek skill

Ortak özellikler: betikler `~/.claude/skills/seo/scripts/` altında, kendi Python ortamında çalışır (`/seo setup` kurar, `/seo doctor` denetler). Alt ajanların hepsi Sonnet modelinde. Anahtar dosyaları `~/.config/claude-seo/` altında ([01 §7](01-repolar-ve-kurulum.md#7-api-anahtarları-ne-açar-nereye-konur)).

### 2.1 Denetim ve sayfa

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `seo` · `/seo <komut>` | Hub: komutu alt skill'e yönlendirir; iş türünü (SaaS, yerel, e-ticaret, yayıncı, ajans) tespit eder; `/seo setup` (Python ortamı + Chromium), `/seo doctor` (hazırlık kontrolü); Google güncelleme sorularını kayıttan (`seo_updates.py`) cevaplar | Hangi komutu kullanacağınızı bilmiyorsanız; kurulum kontrolü; "çekirdek güncelleme bitti mi?" | Komut + URL → alt skill'in çıktısı | Komuta göre | Yok | Temel |
| `seo-audit` · `/seo audit <url>` | Site geneli denetim. Stage 0: siteyi bir kez tarar (varsayılan 100, tavan 500 sayfa), robots ve site haritasını bulur, siteden anahtar kelime adaylarını çevrimdışı çıkarır. Sonra uzman ajanları paralel başlatır, bulguları birleştirip puanlar, yalnız doğrulanmış bilgiyle "Fix Kit" hazırlar, `validate_audit_data.py` ile ölçülmemiş sayıyı ayıklar | Yeni site devralınca taban çizgisi; büyük yeniden tasarım ya da taşıma sonrası; üç ayda bir | Ana sayfa URL'si → `<alan>-audit/` altında `FULL-AUDIT-REPORT.md`, `ACTION-PLAN.md`, `audit-data.json`, `findings/`, `fixes/`, `raw/`; isteğe bağlı PDF, etkileşimli HTML, XLSX | Çok ağır (11-18 ajan) | Yok; Google, Bing, Moz, Matomo, PostHog, DataForSEO varsa ilgili ajan eklenir | Temel, ama seyrek: taban çizgisi ve büyük değişiklik sonrası. Taban puanını kanıt defterine yazın ([09](09-kanit-defteri-ve-raporlama.md)) |
| `seo-page` · `/seo page <url>` | Tek URL: sayfa içi, içerik, teknik meta, şema, görsel, performans | Yeni ya da değişen tek sayfa; yayından önce ve sonra | URL → sohbette puan kartı (genel + sayfa içi, içerik, teknik, şema, görsel alt puanları), Kritik → Düşük sıralı sorunlar, öneriler | Orta | Yok (PSI kotası için Google anahtarı yardımcı) | Temel: her yeni ya da önemli ölçüde değişen sayfada |
| `seo-technical` · `/seo technical <url>` | 9 kategori: taranabilirlik, indekslenebilirlik, güvenlik, URL yapısı, mobil (mobil/masaüstü içerik eşitliği dahil), Core Web Vitals (INP), JS ile çizim, yapısal veri, IndexNow | Teknik sorun şüphesi, deploy sonrası, taşıma | URL → teknik rapor | Orta | Yok (CrUX/PSI için Google anahtarı isteğe bağlı) | Temel |
| `seo-content` · `/seo content <url>` | Faydalılık, E-E-A-T, okunabilirlik, ince içerik, AI alıntı hazırlığı; taslaktaki yapay zekâya özgü kalıpları ve görünmez Unicode filigran karakterlerini temizler | Yayın öncesi içerik kontrolü; içerik puanı düşük sayfalar | URL ya da metin → içerik değerlendirmesi ve düzeltme listesi | Orta | Yok | Temel: `content-quality-auditor` ile birlikte yayın kapısı |
| `seo-sxo` · `/seo sxo <url> [kelime]` | SERP'ten geriye analiz: baskın sayfa tipi (%60 üstü uzlaşı güçlü sayılır), sayfa tipi uyumsuzluğu, kullanıcı hikâyeleri, persona puanı, 7 boyutlu SXO puanı | İyi optimize edilmiş sayfa sıralanmıyorsa; "bu kelimeye blog mu, landing mi?" kararı | URL + hedef kelime (yoksa title ve H1'den çıkarır) → "SXO Analysis" (SERP manzarası, uyumsuzluklar, persona puanları) | Ağır (WebSearch + WebFetch) | Yok | Yöntem kaynağı: sayfa tipi kararı (SXO kapısı) |
| `seo-drift` · `/seo drift baseline\|compare\|history <url>` | SEO açısından kritik öğelerin (title, meta, canonical, başlıklar, şema, robots, CWV) anlık görüntüsünü alır, sonra farkı önem derecesiyle raporlar; "SEO için git" | Her deploy'dan önce `baseline`, sonra `compare` | URL → `~/.cache/claude-seo/drift/baselines.db` (SQLite); karşılaştırma raporu | Hafif | Yok (CWV için Google anahtarı; `--skip-cwv` ile atlanır) | Temel: deploy hattına alın |

### 2.2 Teknik bileşenler

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `seo-schema` · `/seo schema <url>` | Schema.org JSON-LD tespit, doğrulama, üretim | Yeni sayfa tipi, rich result kaybı, şema hatası | URL ya da varlık bilgisi → `SCHEMA-REPORT.md` + hazır `.jsonld` blokları | Orta | Yok | Temel |
| `seo-sitemap` · `/seo sitemap <url\|generate>` | XML site haritası doğrulama ya da sektör şablonuyla üretim; konum sayfaları için kalite kapıları | Site haritası hatası, yeni bölüm, programatik sayfalar | URL → `VALIDATION-REPORT.md`; üretimde site haritası dosyaları + `STRUCTURE.md` | Hafif | Yok | Gerekirse |
| `seo-hreflang` · `/seo hreflang <url>` | hreflang denetimi: dil/bölge kodları, karşılıklı dönüş etiketleri, x-default; doğru uygulamayı üretir | Çok dilli site; yeni dil eklerken | URL → "Hreflang Validation Report" + düzeltilmiş etiketler | Hafif | Yok | Gerekirse (çok dilli siteler) |
| `seo-images` · `/seo images <url\|optimize>` | Alt metin, dosya boyutu, format, responsive, lazy load, CLS; `optimize` modunda WebP/AVIF dönüşümü ve IPTC/XMP etiketi | Görsel ağırlıklı sayfa, LCP görseli sorunu | URL ya da görsel klasörü → görsel raporu; optimize modunda dönüştürülmüş dosyalar | Orta | Yok (görsel SERP sıralaması için DataForSEO) | Gerekirse |
| `seo-agentic` · `/seo agentic [audit\|fix\|lighthouse\|refresh] <url>` | Yapay zekâ ajanlarına hazırlık: Lighthouse Agentic Browsing X/N, ajanlar için erişilebilirlik ağacı, robots.txt Content-Signal, güvenlik duvarının ajan trafiğine davranışı, llms.txt, Markdown sunumu, `ai-catalog.json`, `/.well-known` dosyaları, WebMCP | Tarayıcı ajanlarının sitede iş yapabilmesi (form, kayıt, fiyat okuma) isteniyorsa | URL → ajan hazırlık raporu; `fix` modunda robots/llms.txt/ai-catalog taslakları | Orta | İsteğe bağlı (PSI için Google anahtarı; yoksa yerel Lighthouse önerir) | Gerekirse |
| `seo-google` · `/seo google <komut>` | Google API'leri: GSC (sorgu analizi, URL Inspection, site haritaları), PSI, CrUX + 25 haftalık geçmiş, Indexing API, GA4, Keyword Planner, NLP, Knowledge Graph, Web Risk, YouTube; `report` ile PDF/HTML/XLSX | Gerçek saha verisi gerekince: "hangi sorgular 4-10. sırada?", "bu URL indekste mi?" | Komut + mülk ya da URL → tablolar; `report` alt komutu rapor dosyası | Hafif-orta | Zorunlu; komuta göre katman 0-3 ([01 §7.3](01-repolar-ve-kurulum.md#73-google-api-kurulumu-adım-adım)) | Anahtar gerekir. Anahtarsız alternatif: GSC ve GA4'ü Chrome'dan ya da sunucuda salt okuma servis hesabı betiğiyle okumak ([03](03-olcum-altyapisi.md)) |
| `seo-bing` · `/seo bing links\|compare\|submit\|submit-batch\|verify-indexnow` | Bing Webmaster bağlantı verisi ve IndexNow gönderimi; Copilot alıntıları Bing indeksine dayanır | Bing/Copilot görünürlüğü; yeni sayfayı hızlı bildirme | URL ya da URL listesi → bağlantı tablosu, gönderim sonucu | Hafif | Zorunlu: `BING_WEBMASTER_API_KEY`; IndexNow için `INDEXNOW_KEY` | Anahtar gerekir. IndexNow'u sitenin kendi deploy kancasından göndermek daha sağlam bir yoldur ([07](07-dizine-ekleme-ve-tarama.md)) |

`seo-google` notları:

- `/seo google index` Indexing API'yi kullanır. Google bu API'yi resmî olarak yalnız JobPosting ve BroadcastEvent/VideoObject sayfaları için destekler; skill de bunu yazıyor. Normal sayfalar için Search Console'daki "dizine eklenmesini iste" ve IndexNow kullanın ([07](07-dizine-ekleme-ve-tarama.md)).
- Komut katmanları: 0 = yalnız API anahtarı (PSI, CrUX, NLP, YouTube, Knowledge Graph, Web Risk); 1 = + servis hesabı ya da OAuth (GSC, URL Inspection, site haritaları, Indexing); 2 = + GA4 mülk numarası; 3 = + Google Ads geliştirici jetonu (Keyword Planner hacmi).
- `/seo google gsc` çıktısındaki "quick wins" (4-10. sıradaki sorgular) kısa vadede kazanılabilecek sorguları bulmak için en değerli tablodur.

### 2.3 İçerik, kelime ve sayfa planı

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `seo-cluster` · `/seo cluster plan\|execute\|map <tohum>` | SERP örtüşmesiyle kümeleme: top-10'da 7-10 ortak URL = aynı sayfa, 4-6 = aynı küme, 2-3 = çapraz bağlantı, 0-1 = ayrı. Hub-spoke mimari ve bağlantı matrisi. Denetim modunda 15-25 satırlık fırsat tablosu, PAA soruları, 2-3 rakip özeti, içerik açığı matrisi | İçerik planı; yamyamlık şüphesi | Tohum kelime(ler) → `cluster-plan.json/.md`, `cluster-map.html`, `cluster-briefs/`, `cluster-scorecard.md`. `execute`: claude-blog kuruluysa yazıları yazar, değilse brif üretir | Ağır (denetim modunda 8-12 WebSearch) | Yok (hacim için DataForSEO; yoksa hacim `null`) | Temel + yöntem kaynağı (örtüşme eşikleri, yamyamlık kapısı) |
| `seo-content-brief` · `/seo content-brief <konu\|url>` | Rakip puanlamalı içerik brifi: bölüm başına kelime sayısı, anahtar kelime yerleşimi, sayfa tipi şablonu; yeni sayfa ya da mevcut sayfayı iyileştirme | Yazara iş vermeden önce | Konu ya da URL → "Content Brief" (arama niyeti, rakip analizi, taslak, iç bağlantılar) | Orta | Yok | Gerekirse; kullandığınız blog üretim hattı kendi brifini üretiyorsa gerekmez ([06](06-blog-uretim-hatti.md)) |
| `seo-plan` · `/seo plan <saas\|local\|ecommerce\|publisher\|agency>` | Sektör şablonlu strateji: rakip analizi, site yapısı, içerik takvimi, uygulama yol haritası | Yeni site, yeni pazar, yıllık plan | İş türü + site ve rakipler → `SEO-STRATEGY.md`, `COMPETITOR-ANALYSIS.md`, `SITE-STRUCTURE.md`, `CONTENT-CALENDAR.md`, `IMPLEMENTATION-ROADMAP.md` | Ağır | Yok | Yöntem kaynağı (ör. SaaS URL kalıpları `/{ürün}-vs-{rakip}`, `/{rakip}-alternative`; FAQPage notu) |
| `seo-programmatic` · `/seo programmatic [url\|plan]` | Veriden ölçekli sayfa üretimi planı ve denetimi: şablon, URL kalıbı, otomatik iç bağlantı, ince içerik ve indeks şişmesi kapıları | Sektör, şehir, entegrasyon sayfaları gibi çok sayfa üretmeden önce | URL ya da veri kaynağı → "Programmatic SEO Score" + kategori tablosu (veri kalitesi, şablon benzersizliği, URL, iç bağlantı) | Orta | Yok | Yöntem kaynağı (benzersiz içerik %40 altı uyarı, %30 altı sert dur; parti yayını) |
| `seo-competitor-pages` · `/seo competitor-pages [url\|generate]` | "X vs Y", "X alternatifleri", "en iyi [kategori]" sayfaları: özellik matrisi, şema, dönüşüm; dürüstlük, kaynak bağlantısı, "fiyatlar [tarih] itibarıyla" kuralları | Karşılaştırma ya da alternatif sayfası yazarken | Rakipler + kendi ürün bilgisi → `COMPARISON-PAGE.md` | Ağır (WebSearch, rakip sayfaları) | Yok | Yöntem kaynağı: `page-play-builder` karşılaştırma kurallarıyla birlikte |
| `seo-flow` · `/seo flow [find\|leverage\|optimize\|win\|local\|prompts\|sync]` | FLOW çerçevesinin (Find → Leverage → Optimize → Win) 41 istemini aşamaya göre seçip uygular (CC BY 4.0) | Kanıta dayalı strateji oturumu | Aşama + URL ya da konu → aşama etiketli, kanıt gereksinimli çıktı | Hafif | Yok (`sync` GitHub'dan istem çeker) | Gerekirse |
| `seo-geo` · `/seo geo <url>` | AI Overviews, AI Mode, ChatGPT, Perplexity, Gemini, Copilot için: pasaj alıntılanabilirliği, varlık netliği, AI tarayıcı erişimi (eğitim botları ve arama botları ayrı raporlanır), marka sinyalleri, site dışı varlık tutarlılığı; 5-6 sorguluk "WebSearch Proxy" kontrolü ve 30 gün sonra aynı sorgularla tekrar; llms.txt'ye sıfır ağırlık | AI görünürlüğü işine başlarken; ayda bir | URL → `GEO-ANALYSIS.md` | Orta | Yok (ücretli canlı görünürlük için DataForSEO) | Temel + yöntem kaynağı (WebSearch Proxy protokolü, tarayıcı tablosu) |

`seo-geo` tarayıcı ayrımı: alıntılanmak için arama botlarının (ör. OAI-SearchBot, Claude-SearchBot, PerplexityBot) erişimi önemlidir; GPTBot ve ClaudeBot eğitim içindir. Ayrıntı: [08-geo-yapay-zeka-gorunurlugu.md](08-geo-yapay-zeka-gorunurlugu.md).

### 2.4 Sektöre özel ve veri skill'leri

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `seo-local` · `/seo local <url>` | Google İşletme Profili sinyalleri, NAP tutarlılığı, atıflar, yorumlar, yerel şema, konum sayfaları, çok şubeli yapı | Fiziksel adresi ya da hizmet bölgesi olan işletme | URL → yerel SEO raporu | Orta | Yok | Gerekirse (ör. bir klinik ya da mağaza sitesi için temel; yalnız çevrim içi SaaS için genelde gerekmez) |
| `seo-maps` · `/seo maps [grid\|reviews\|competitors\|nap\|schema\|gbp]` | Geo-grid sıra taraması (7x7), İşletme Profili denetimi, yorum analizi, NAP doğrulama, rakip yarıçapı, LocalBusiness şeması. Katman 0 ücretsiz; 1 = DataForSEO; 2 = + Google Maps API | Çok şubeli yerel işletme | İşletme + konum → harita raporu; hangi katmanla çalıştığını yazar | Ağır | Katman 1+: DataForSEO (ücretli); katman 2: Google Maps API | Gerekirse; ileri katmanlar anahtar gerekir |
| `seo-backlinks` · `/seo backlinks [gap\|toxic\|new\|verify\|setup] <url>` | Backlink profili: çapa metni, toksik sinyal, rakip açığı, disavow adayları. Kaynaklar: Common Crawl (anahtarsız, alan düzeyi), Moz ve Bing (ücretsiz anahtar), DataForSEO (ücretli); kaynak başına güven ağırlığı | Otorite çalışması, rakip bağlantı açığı | Alan adı → backlink raporu. Yeni/kaybedilen bağlantı (`new`) yalnız DataForSEO ile | Orta | İsteğe bağlı: Moz, Bing; ücretli: DataForSEO | Gerekirse; anahtarsız veri sınırlıdır |
| `seo-ecommerce` · `/seo ecommerce <url>` | Ürün sayfası, Product şeması, Google Shopping ve Amazon görünürlüğü, fiyat açığı | Mağaza ya da katalog siteleri | URL ya da kelime → "E-commerce SEO Report" | Orta | İsteğe bağlı: DataForSEO Merchant API (ücretli); Amazon uç noktaları her seferinde onay ister | Gerekirse (e-ticaret) |
| `seo-shopify` · `/seo shopify [crawl\|check] <url>` | Yönettiğiniz Shopify mağazasında, mağaza yönetiminde üretilen Crawler Access imzasıyla sınırsız, site haritasının tamamını kapsayan tarama; `seo-audit` akışını besler | Yalnız yönettiğiniz Shopify mağazası | Mağaza URL'si + çalışma klasöründe `.shopify-env` → `seo-audit` çıktıları | Çok ağır | Zorunlu: mağaza imzası (`.shopify-env` gizli bilgidir, repoya koymayın) | Gerekirse (yalnız Shopify) |
| `seo-dataforseo` · `/seo dataforseo <komut>` | Canlı SERP; hacim, zorluk, niyet, trend; backlink; sayfa içi ve içerik analizi; işletme listeleri; LLM görünürlüğü | Ölçülmüş hacim ve zorluk gerektiğinde | Komut + kelime ya da alan → tablolar. Harcama bütçe kancasıyla sınırlanır (kancalar yalnız eklenti kurulumunda çalışır) | Orta (her çağrı ücretli) | Ücretli: DataForSEO MCP | Anahtar gerekir; bütçe sınırı koyarak kullanın |
| `seo-image-gen` · `/seo image-gen [kullanım] <tarif>` | OG/sosyal önizleme, blog kapak, şema görseli, ürün fotoğrafı, infografik üretimi (Gemini, nanobanana-mcp üzerinden) | Eksik OG görselleri | Kullanım + tarif → görsel dosyası | Orta | Zorunlu: banana eklentisi + `GOOGLE_AI_API_KEY` | Anahtar gerekir; ayrı bir görsel üretim hattı kullanıyorsanız gerekmez ([05](05-anahtar-kelime-ve-icerik-stratejisi.md)) |
| `seo-posthog` · `/seo posthog <komut>` | PostHog MCP ile organik trafik, açılış sayfaları, cihaz/ülke, yönlendiren | GA4 yerine ya da yanında PostHog kullanan siteler | Komut → trafik tabloları | Hafif | Zorunlu: PostHog MCP (`claude mcp add --transport http posthog https://mcp.posthog.com/mcp`); eklenti kurulumunda kanca salt okumaya zorlar | Anahtar gerekir (PostHog kullanan siteler) |

### 2.5 `seo-audit` ayrıntısı

Akış (2.7.x `seo` skill'ine göre; yeni sürümlerde ayrıntılar değişebilir):

1. **Stage 0, bir kez çek, herkes paylaşsın.** `<alan>-audit/raw/` altına ana sayfanın çizilmiş hali ve HTML'i, `robots.txt`, site haritası, `crawl-summary.json` (`crawl_site.py`) ve `keyword-discovery.json` (`keyword_discover.py`) yazılır; iş türü tespit edilir.
2. **Çekirdek ajanlar (her zaman, paralel):** `seo-technical`, `seo-content`, `seo-schema`, `seo-sitemap`, `seo-performance`, `seo-visual`, `seo-geo`, `seo-agentic`, `seo-sxo`, `seo-cluster`. Her biri `findings/<ad>.md` ve `findings/<ad>.json` yazar.
3. **`seo-backlinks`** her zaman (Common Crawl); Moz ve Bing anahtarı varsa onları da ekler.
4. **Koşullu ajanlar:** `seo-google` (Google kimliği varsa), `seo-matomo` (Matomo kimliği varsa), `seo-posthog` (PostHog MCP varsa), `seo-local` (yerel işletme), `seo-maps` (yerel + DataForSEO), `seo-ecommerce` (e-ticaret), `seo-drift` (URL için taban çizgisi varsa). Firecrawl MCP varsa önce tüm adresler `firecrawl_map` ile bulunur.
5. **Fix Kit:** `fixes/` altında yapıştırmaya hazır düzeltmeler; doğrulanamayanlar `TO CONFIRM` başlığında.
6. **Sentez:** bulgular Kritik / Yüksek / Orta / Düşük kovalarına ayrılır.
7. **Dosyalar:** `FULL-AUDIT-REPORT.md`, `ACTION-PLAN.md` (hızlı kazanımlar ve stratejik yatırımlar; efor, bağımlılık, doğrulama, öncü gösterge, 30 günlük tekrar), `audit-data.json`; ardından `validate_audit_data.py`.
8. **İsteğe bağlı rapor:** `google_report.py --format pdf|html|both|all`.

Ajan sayısı: anahtarı olmayan bir SaaS sitesinde 10 çekirdek + `seo-backlinks` = **11 ajan** başlar. Her şey bağlıysa README'ye göre en fazla 18 ajan aynı anda çalışır. Sonuçtaki kategori puanları (teknik, içerik, şema, performans, görsel, GEO, SXO, küme vb.) hangi ajanların çalıştığını da gösterir.

---

## 3. claude-seo: eklenti skill'leri ve v3.0.0 farkları

Elle kurulumda bu 6 skill de `~/.claude/skills/` altına gelir, ama MCP sunucusu ya da anahtar tanımlı değilse çalışmaz. Claude yine de bunları önerebilir; hata alırsanız [01 §5.1](01-repolar-ve-kurulum.md#51-claude-seo-agricidaniel) eklentiler tablosuna bakın.

| Skill | Ne yapar | Gereken | v3.0.0'da | Öneri |
|---|---|---|---|---|
| `seo-ahrefs` | Ahrefs API: referans alan adları, backlink, organik kelime, Content Explorer (`@ahrefs/mcp@0.0.11`) | Ahrefs API (ücretli) + MCP | Kaldırıldı | Yalnız 2.x; yeni kurulumda yok |
| `seo-firecrawl` | Tam site tarama, site haritası çıkarma, JS ile çizilen sayfalar, kırık bağlantılar (Firecrawl MCP) | `FIRECRAWL_API_KEY` (ücretsiz katmanda aylık kredi var; güncel fiyatı servisten kontrol edin) + Node 22+ | Duruyor | Anahtar gerekir; JS ağır ya da 500 sayfadan büyük sitelerde |
| `seo-matomo` | Matomo Reporting API: organik trafik, açılış sayfaları, cihaz/ülke, yönlendiren, arama kelimeleri | `MATOMO_URL`, `MATOMO_API_TOKEN`, `MATOMO_SITE_ID` | Duruyor | Anahtar gerekir (Matomo kullanan siteler) |
| `seo-profound` | Profound: LLM alıntı oranının zaman serisi | Profound hesabı (ücretli) | Kaldırıldı | Yalnız 2.x; yeni kurulumda yok |
| `seo-seranking` | SE Ranking: ChatGPT, Gemini, Perplexity, AI Overviews ve AI Mode'da AI ses payı | SE Ranking API (ücretli) | Kaldırıldı | Yalnız 2.x; yeni kurulumda yok |
| `seo-unlighthouse` | Unlighthouse CLI ile çok sayfalı Lighthouse, yerelde, PSI kotası harcamaz | Node 22+, `extensions/unlighthouse/install.sh` (anahtar yok) | Duruyor | Gerekirse; PSI kotası dolduğunda iyi bir alternatif |

v3.0.0'da (yazım tarihindeki son sürüm) katalogla ilgili farklar:

- **Yeni `seo-publish`** (`/seo publish <yazı-dosyası> [site-repo-klasörü]`): Markdown ya da MDX olarak hazır duran bir blog yazısını eklentinin yayın öncesi SEO ve MDX kontrollerinden geçirir, Git tabanlı siteye (Next.js, Astro, Hugo, Jekyll, Docusaurus) reponun kendi frontmatter şemasıyla yerleştirir, özellik dalı ve PR hazırlar. Yazı yazmaz. Blogu ayrı bir blog servisinden ya da CMS'ten yayınlayan siteler için gerekmez; blogu kendi reposunda MDX olarak tutan ekipler için aday.
- v3.0.0'daki skill klasörü 30 skill içeriyor (2.7.x'teki 29 çekirdek + `seo-publish`). Eklentiler 8'e indi: banana, bing-webmaster, dataforseo, firecrawl, matomo, posthog, shopify, unlighthouse. Ajan klasöründe 20 ajan var; `seo-matomo` ajanı eklentiden gelir.
- Moz ve Keywords Everywhere istemcileri kaldırıldı; `seo-backlinks` artık Common Crawl, Bing ve DataForSEO ile çalışır. Ölçülmüş kaynak olarak yalnız GSC, Keyword Planner, Bing, GA4 ve DataForSEO kabul edilir; Semrush etiketi artık geçmez.
- Göreli canonical kaydeden eski `seo-drift` taban çizgileri yükseltmeden sonra bir kez yanlış uyarı verir; taban çizgisini yeniden alın.

---

## 4. aaron-marketing-skills: 16 SEO/GEO skill'i

Ortak özellikler:

- **Dört aşama:** survey (araştır), implement (uygula), tune (ayarla), evaluate (ölç).
- **`memory/` klasörü.** Her skill çalışma klasöründe `memory/` açar: `hot-cache.md`, `open-loops.md`, `research/`, `content/`, `audits/`, `monitoring/`, `entities/`. Ayrı bir çalışma klasöründe başlatın.
- **Etiketler.** Her metrik Ölçüldü / Tahmin / Bilinmiyor; kritik girdi "Bilinmiyor" ise puan `NOT_SCORED`. Wikipedia görüntülenmesi gibi ilgi vekilleri hacim yerine geçmez.
- **Hacim ve zorluk.** Skill'ler bunlar için `~~SEO tool` yer tutucusu kullanır (Ahrefs, Semrush, DataForSEO). Bağlı araç yoksa dışa aktarım (CSV) verirsiniz ya da değer "Bilinmiyor" kalır.
- **Betikler** `scripts/connectors/` altında, yalnız Python standart kütüphanesi. Elle kurulumda skill dosyalarındaki yollar klona çözülmelidir ([01 §5.2](01-repolar-ve-kurulum.md#52-aaron-marketing-skills-aaron-he-zhu-yalnız-16-seogeo-skilli)).
- **Ağır yöntem dosyaları.** CORE-EEAT (80 madde), CITE (40 madde), niyet taksonomisi ve ölçüm protokolü `references/` altındadır; skill'ler bunları okur.

### 4.1 survey: araştırma

| Skill | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `keyword-research` | Hacim, zorluk, niyet, konu kümeleri. `Fırsat = (Hacim × Niyet değeri) / Zorluk` (niyet: bilgi 1, navigasyon 1, ticari 2, işlem 3). Ön eleme için Öncelik Puanı (1-5): Talep %20, Zorluk %25, İş uygunluğu %30, Niyet %15, Trend %10; P0 ≥ 4,0. "GSC'de 5-20. sıradaki sorgular önce" kısayolu | Yeni pazar ya da ürün için kelime listesi | Tohum + pazar + rakipler (+ GSC ya da araç dışa aktarımı) → `memory/research/keyword-research/<tarih>-...` | Orta | Yok. `suggest.py` (Google Autocomplete, anahtarsız), `pageviews.py`, `firecrawl.py` isteğe bağlı | Temel + yöntem kaynağı: formül ve niyet taksonomisi; ücretli araç yoksa hacim yerine GSC gösterimi ([05](05-anahtar-kelime-ve-icerik-stratejisi.md)) |
| `competitor-analysis` | Rakiplerin kelime, içerik, backlink, AI alıntı ve trafik payı kıyası | Pazara girerken; üç ayda bir | Rakip alan adları → `memory/research/competitor-analysis/...` | Ağır | İsteğe bağlı (Firecrawl; hacim için SEO aracı) | Gerekirse |
| `serp-analysis` | SERP özellikleri, düzen, sıralama faktörleri, niyet, AI Overviews, snippet fırsatları. "Gerçek Zorluk": top-10 otorite %25, sayfa otoritesi/bağlantı %20, içerik kalite çıtası %20, gereken backlink %20, SERP kararlılığı %15; kapsam eksikse `NEEDS_REFRESH` | Bir kelimeye sayfa yazmadan önce | Kelime(ler) → `memory/research/serp-analysis/...` | Orta | İsteğe bağlı (`tavily.py`, `firecrawl.py`; ikisinin de anahtarsız katmanı var) | Yöntem kaynağı (zorluk ağırlıkları) |
| `content-gap-analysis` | Rakiplere göre eksik konular: yalnız siz (hendek), ortak (savaş alanı), yalnız onlar (boşluk), kimse (öncü); format ve huni boşluğu; boşluk puanı; her boşluk onu kapsayan rakibin adıyla | İçerik takvimini doldururken | Kendi site + rakipler → `memory/research/content-gap-analysis/...` | Ağır | İsteğe bağlı (`firecrawl.py`, `rss_monitor.py`) | Yöntem kaynağı (kesişim segmentleri) |

### 4.2 implement: uygulama

| Skill | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `content-writer` | SEO içeriği yazar (blog, landing), eski içeriği günceller, trafik ya da sıra düşüşünü onarır; iki mod | Yazı taslağı ya da yenileme | Brif ya da kelime → `memory/content/content-writer/...`; iddiaları `memory/projections/claims.json`'a yazar; `indexpush.py` ile IndexNow (varsayılan kuru çalıştırma, gerçek gönderim `--live`) | Orta | Yok (IndexNow için `INDEXNOW_KEY`) | Gerekirse; ayrı bir blog üretim hattı kullanıyorsanız ([06](06-blog-uretim-hatti.md)) onun yerine |
| `geo-content-optimizer` | ChatGPT, Perplexity, AI Overviews, Gemini ve Claude'da alıntılanmak için var olan içeriği iyileştirir | Sayfayı AI alıntısına hazırlarken (yeniden yazım) | Sayfa ya da metin → yeniden yazılmış bölümler, `memory/content/...`, `memory/entities/` | Orta | İsteğe bağlı: `tavily.py --answer` (AI cevabının hangi kaynakları gösterdiğini okuyan prob; anahtarsız da çalışır) | Temel (GEO yeniden yazımı için) |
| `serp-markup-builder` | Title, meta description, Open Graph, Twitter kartları ve JSON-LD üretir; `schema_lint.py` ile denetler | Head etiketlerini topluca yazarken | Sayfa bilgisi → etiketler + JSON-LD, `memory/content/...` | Hafif | Yok | Gerekirse |
| `page-play-builder` | 4 mod. **Programatik:** 12 oyun kitabı (persona/sektör, entegrasyon, şablon, karşılaştırma, sözlük, çeviri, konum...), veri savunulabilirlik katmanları (1 = kendi ürün verisi, en güçlü; 5 = kamuya açık ya da kazınmış veri, en zayıf), sayfa başına kanıt bloğu ve 300+ gerçek kelime, n-gram tekrar taraması. **Karşılaştırma:** 4 format, rakip başına tek YAML veri dosyası, kaynaksız iddia `[needs source]`. **Yerel:** kanonik NAP, şehre özgü içerik. **Parasite:** yüksek otoriteli platformda yayın, Google site itibarı kötüye kullanımı kapısıyla | Ölçekli sayfa ya da karşılaştırma sayfası üretirken | Mod + veri → sayfa planı ve taslakları, `memory/content/` | Ağır | Yok (`indexpush.py` isteğe bağlı) | Yöntem kaynağı (karşılaştırma ve programatik kapıları) |

### 4.3 tune: ayar

| Skill | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `content-quality-auditor` | 80 maddelik CORE-EEAT (C Netlik, O Düzen, R Atıf, E Özgünlük; Exp, Ept, A, T). İçerik tipine göre ağırlık (ör. landing: A %25, T %25, C %20; comparison: R %25, O %20). Veto maddeleri C01 (tık tuzağı başlık), R10 (sayfa içi çelişkili veri), T04 (açıklanmamış çıkar ilişkisi): tek veto puanı 59'la sınırlar, iki veto BLOCK | Yayın kapısı: yayından önce son kontrol | Sayfa ya da metin + içerik tipi → `memory/audits/content/...` | Orta | Yok | Temel + yöntem kaynağı (ticari sayfa şablonu CORE-EEAT ağırlıklarıyla) |
| `technical-seo-checker` | Taranabilirlik, indeks, CWV, robots, site haritası, canonical, yönlendirme | Hızlı teknik kontrol | URL → `memory/seo-geo/tune/technical-seo-checker/...` | Orta | İsteğe bağlı: `PAGESPEED_API_KEY` (`psi.py`) | Önerilmez: aynı iş için `seo-technical` daha kapsamlı |
| `on-page-seo-checker` | Title, meta, başlık yapısı, kelime yerleşimi; tek bir sayfanın neden düştüğünü teşhis | "Bu sayfa neden düştü?" | URL (+ hedef kelime) → `memory/seo-geo/tune/on-page-seo-checker/...` | Orta | Yok | Gerekirse (düşüş teşhisi) |
| `site-structure-optimizer` | Sayfa hiyerarşisi, menü, URL taksonomisi, iç bağlantı, yetim sayfalar. Mimari puanı 100'den başlar: her yetim -10, her ada -10, 3 tıktan derindeki her önemli sayfa -5, 301'siz her taşıma -10, tutarsız her ebeveyn -5. Hedefler: sayfa başına 3-10 iç bağlantı, önemli sayfaya en az 3 bağlam içi gelen bağlantı, derinlik ≤ 3, yetim 0 | Site büyüdükçe; ayda bir | Site URL'si → `crawl.py` + `linkgraph.py` çıktısı, `memory/seo-geo/tune/site-structure-optimizer/...` | Orta | Yok | Temel + yöntem kaynağı (iç bağlantı eşikleri) |

### 4.4 evaluate: ölçüm

| Skill | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `domain-authority-auditor` | 40 maddelik CITE: Citation %35, Identity %20, Trust %25, Eminence %20; akran gruba göre puanlar; veto T03, T05, T09 | Marka ve varlık güveni; AI alıntı güvenilirliği | Alan adı + akran grup → `memory/audits/domain/...` | Ağır | Yok (`openpagerank.py` ücretsiz anahtar ister) | Yöntem kaynağı (Identity ve Trust maddeleri marka/varlık kontrol listesi olarak) |
| `rank-tracker` | Kelime ve SERP konumu değişimleri | Haftalık ya da aylık sıra takibi | GSC ya da SEO aracı dışa aktarımı → `memory/monitoring/...`; `ledger.py` ile zaman serisi | Hafif | Yok (veri sizden) | Gerekirse |
| `performance-monitor` | İki mod: rapor (çok metrikli aylık rapor) ve uyarı (eşik). KPI eşikleri: organik CTR %3 üstü iyi, %1,5 altı harekete geç; marka dışı trafik payı %50 üstü; AI alıntı oranı %20 üstü iyi, %5 altı harekete geç; indeks kapsamı %90 üstü | Aylık rapor; alarm kuralları | GSC/GA4 dışa aktarımları → `memory/monitoring/...` | Orta | Yok | Yöntem kaynağı (KPI eşikleri, ölçüm takvimi; [09](09-kanit-defteri-ve-raporlama.md)) |
| `offsite-signal-analyzer` | Backlink ve site dışı sinyaller; ChatGPT ve Perplexity'den gelen yönlendirme trafiği | AI yönlendirme trafiğini izlerken | Alan adı + analitik dışa aktarımı → `memory/monitoring/...` | Orta | İsteğe bağlı (`tavily.py`, `gdelt.py`) | Gerekirse |

Ölçüm protokolü (aaron `references/`): dört gecikme katmanı vardır. Tarayıcı erişimi anında, alıntılanabilirlik (vekil) dakikalar, yüzeye çıkma günler-haftalar, sıra ve tık haftalar-aylar içinde değişir. Okuma takvimi: içerik yenilemesi 7/14/28/56. gün, yeni içerik 14/28/56/90. gün, teknik düzeltme 7 gün boyunca her gün sonra 28. gün.

---

## 5. geo-seo-claude: 16 skill

Ortak özellikler ve uyarılar:

- Betikler `~/.claude/skills/geo/scripts/` altında, kendi venv'inde (`citability_scorer.py`, `brand_scanner.py`, `fetch_page.py`, `llmstxt_generator.py`, `crm_dashboard.py`).
- **İngilizce merkezli puanlama.** Tanım kalıbı yalnız "is a/an/the, refers to"; zamir listesi İngilizce; yüzdeyi yalnız `40%` biçiminde tanır, Türkçedeki `%40`'ı kaçırır; para birimi olarak yalnız `$` sayılır, `₺` ve `TL` sayılmaz. Sonuç: aynı içerikli Türkçe sayfalar İngilizce karşılıklarından belirgin biçimde düşük puan alabilir. `<header>` içindeki içerik silinir (içeriği header içine saran sitelerde 0 blok bulur); satır içi etiketlerdeki kelimeler birleşir. **Mutlak puana değil, aynı sayfanın önceki ve sonraki puanı arasındaki farka bakın.**
- Belgedeki rakamlar ("30-115% daha fazla görünürlük", "134-167 kelimelik pasaj" gibi) doğrulanmamış üçüncü taraf iddialarıdır. claude-seo bunları "sezgisel, Google gereksinimi değil" diye işaretliyor.
- Ajanları ana oturumun modelini devralır ([7.2](#72-geo-seo-claude-ajanları-5)).

### Komutlar ve skill'ler

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `geo` · `/geo <komut>`; `/geo quick <url>`, `/geo page <url>` | Hub. `quick`: 60 saniyelik GEO görünürlük özeti; `page`: tek sayfa derin GEO analizi | Hızlı GEO resmi | URL → sohbet özeti; `page` için `GEO-PAGE-ANALYSIS.md` | Komuta göre | Yok | Gerekirse; betiklerini doğrudan çalıştırmak çoğu zaman yeter |
| `geo-audit` · `/geo audit <url>` | Tam GEO+SEO denetimi; 5 ajanı paralel başlatır. GEO puanı = Alıntılanabilirlik %25 + Marka otoritesi %20 + İçerik E-E-A-T %20 + Teknik GEO %15 + Şema %10 + Platform %10 | GEO taban çizgisi; ama önce `seo-audit` ve `seo-geo` | URL → `GEO-AUDIT-REPORT.md` | Çok ağır (5 ajan, ana modelde) | Yok | Önerilmez: `seo-audit` içinde `seo-geo` zaten var; bu skill ana modelde çalışır ve Türkçe sayfalara düşük puan verir |
| `geo-citability` · `/geo citability <url>` | Pasajların AI tarafından alıntılanma olasılığı, 0-100 | Sayfayı yeniden yazmadan önce ve sonra fark ölçmek | URL → `GEO-CITABILITY-SCORE.md` | Hafif | Yok | Temel, ama dikkatli: yalnız önce/sonra farkı için; Türkçe yanlılığı var |
| `geo-crawlers` · `/geo crawlers <url>` | robots.txt, meta etiketleri ve HTTP başlıklarına göre hangi AI tarayıcılarının erişebildiği | robots.txt değişikliğinden sonra | URL → `GEO-CRAWLER-ACCESS.md` | Hafif | Yok | Temel, ama dikkatli: tek bir `Disallow: /api/` satırı bile "PARTIALLY_BLOCKED" sonucu verebilir; satırı kendiniz okuyun |
| `geo-llmstxt` · `/geo llmstxt <url>` | llms.txt doğrular ya da üretir | llms.txt yazarken | URL → `GEO-LLMSTXT-ANALYSIS.md` / `GEO-LLMSTXT-GENERATION.md` + yayına hazır `llms.txt` | Hafif | Yok | Gerekirse (llms.txt öncelik değil, bkz. [9.2](#92-setler-arası-çelişkiler-ve-öneriler)) |
| `geo-brand-mentions` · `/geo brands <url>` | AI modellerinin dayandığı platformlarda marka varlığı | Varlık sinyali çalışması | Marka adı + alan adı → `GEO-BRAND-MENTIONS.md` | Orta | Yok | Dikkatli, sonucu güvenilmez: betik yalnız Wikipedia ve Wikidata'yı gerçekten sorguluyor; YouTube, Reddit ve LinkedIn alanları hep "false" dönüyor; Wikidata'da kayıt varken "yok" diyebilir |
| `geo-platform-optimizer` · `/geo platforms <url>` | Google AIO, ChatGPT, Perplexity, Gemini ve Bing Copilot için ayrı puan cetvelleri (ör. AIO: top-10'da olmak, soru başlıkları, doğrudan cevap, tablo, SSS, istatistik ve tarih) | Belirli bir motor için iyileştirme | URL → `GEO-PLATFORM-OPTIMIZATION.md` | Orta | Yok | Yöntem kaynağı (cetveller) |
| `geo-schema` · `/geo schema <url>` | AI keşfi için şema (Organization, Person, Article, sameAs, speakable) tespit, doğrulama, üretim; hazır şablonlar (`schema/`, ör. `software-saas.json`) | sameAs ve varlık şeması | URL → `GEO-SCHEMA-REPORT.md` + JSON-LD | Orta | Yok | Yöntem kaynağı (şablonlar). Speakable önerir; Speakable eklemeyin |
| `geo-technical` · `/geo technical <url>` | GEO kontrolleriyle teknik SEO: taranabilirlik, indeks, güvenlik, performans, SSR, AI tarayıcı erişimi | Hızlı teknik kontrol | URL → `GEO-TECHNICAL-AUDIT.md` | Orta | Yok | Önerilmez: aynı iş için `seo-technical` |
| `geo-content` · `/geo content <url>` | AI alıntılanabilirliği için E-E-A-T ve içerik yapısı | İçerik kontrolü | URL → `GEO-CONTENT-ANALYSIS.md` | Orta | Yok | Önerilmez: aynı iş için `seo-content` |
| `geo-report` · `/geo report <url>` | Tüm denetim sonuçlarını müşteriye sunulacak tek rapora birleştirir | Ajans ya da müşteri teslimatı | Denetim dosyaları → `GEO-CLIENT-REPORT.md` | Orta | Yok | Gerekirse (ajans işi) |
| `geo-report-pdf` · `/geo report-pdf <url>` | pandoc + Chrome headless ile grafikli PDF | PDF teslimat | `GEO-AUDIT-REPORT.md` → `GEO-REPORT.html`, `GEO-REPORT.pdf` | Hafif | Yok; pandoc ve `/Applications/Google Chrome.app` gerekir | Gerekirse (pandoc kurulu olmalı) |
| `geo-prospect` · `/geo prospect <komut>` | Ajans CRM'i: Lead → Qualified → Proposal Sent → Won → Lost | Yalnız ajans işi | → `~/.geo-prospects/prospects.json`, `audits/`, `proposals/` | Hafif | Yok | Gerekirse (ajans işi). Müşteri şirket bilgisini yerel bir JSON dosyasında tutar; müşteri verisini kendi sisteminizde tutun ve KVKK/GDPR kurallarına uyun |
| `geo-proposal` · `/geo proposal <alan>` | Denetimden müşteri teklifi (Markdown + PDF) | Ajans işi | `~/.geo-prospects/audits/` → `~/.geo-prospects/proposals/<alan>-proposal-<tarih>.md` | Orta | Yok | Gerekirse (ajans işi) |
| `geo-compare` · `/geo compare <alan>` | İki GEO denetimi arasında aylık fark raporu | Aylık müşteri ilerleme raporu | İki tarihli denetim dosyası → `~/.geo-prospects/reports/<alan>-monthly-<YYYY-AA>.md` | Hafif | Yok | Gerekirse (ajans işi) |
| `geo-update` · `/geo update` | Upstream'den son sürümü çekip kurulu dosyaların üzerine yazar | **Kullanmayın.** Güncellemeyi [01 §5.3](01-repolar-ve-kurulum.md#53-geo-seo-claude-zubair-trabzada)'teki gibi klondan yapın | → değişen skill dosyaları | Hafif | Yok (ağ erişimi) | Önerilmez: sürüm sabitlemeyi bozar; kurulum betiğinin venv yamalarını da ezebilir |

---

## 6. SEO-GEO-AEO-Skill (SNLabat)

| Skill · komut | Ne yapar | Ne zaman | Girdi → Çıktı | Ağırlık | Anahtar | Öneri |
|---|---|---|---|---|---|---|
| `seo-geo-aeo` · `/seo-geo-aeo <url>` | Tek komutla SEO + GEO + AEO denetimi. Önce "Hızlı mı (ana sayfa + en fazla 6 sayfa, 1-2 dk), Tam mı (5-10 dk)?" diye sorar ve cevap bekler | Yalnız AEO kontrol listesi için okuyun; aracın kendisine gerek yok | URL → kısa sohbet özeti + docx rapor | Orta | Yok | Yöntem kaynağı (aşağıdaki AEO maddeleri); aracın kendisi önerilmez |

İşe yarayan AEO maddeleri:

- Soru biçimli H2'nin hemen altında 40-60 kelimelik doğrudan cevap paragrafı.
- "X, ...dır" biçiminde tanım cümlesi.
- Liste ve tablo snippet'leri, konuşma dili, uzun kuyruklu kim/ne/nasıl soruları.
- "Var olduğunu görmeden 'eksik' deme" ilkesi.

Sorunlu kısımlar:

- Rapor üretimi `npm install -g docx` istiyor ve sabit bir `/sessions/...` yoluna yazıyor (Claude masaüstü ortamı için yazılmış); Claude Code'da çalışmıyor.
- FAQ, HowTo ve SpeakableSpecification şeması öneriyor; güncel değil ([9.2](#92-setler-arası-çelişkiler-ve-öneriler)).
- Rapor altına yazar imzası ekliyor.

---

## 7. Alt ajanlar

### 7.1 claude-seo ajanları (21)

Ortak: hepsi `model: sonnet`. `maxTurns` ajanın en çok kaç tur çalışacağıdır. Araç listesi kısıtlıdır (ör. `seo-schema` yalnız Read, Bash, Write kullanır). `seo-audit` her ajana `output_dir` verir; ajanlar `raw/` korpusunu yeniden kullanır, `findings/<ad>.md` ve `.json` yazar.

| Ajan | `seo-audit`'te ne zaman başlar | Ne yapar | Araçlar | maxTurns | Gerektirdiği |
|---|---|---|---|---|---|
| `seo-technical` | Her zaman | Teknik SEO (9 kategori) | Read, Bash, Write, Glob, Grep | 45 | |
| `seo-content` | Her zaman | E-E-A-T, okunabilirlik, derinlik, ince içerik, AI alıntı hazırlığı | Read, Bash, Write, Grep | 45 | |
| `seo-schema` | Her zaman | Şema tespit, doğrulama, üretim | Read, Bash, Write | 35 | |
| `seo-sitemap` | Her zaman | Site haritası doğrulama/üretim | Read, Bash, Write, Glob | 30 | |
| `seo-performance` | Her zaman | Core Web Vitals ve yükleme performansı | Read, Bash, Write | 35 | PSI (anahtarsız kota sık dolar; Google API anahtarı önerilir) |
| `seo-visual` | Her zaman | Playwright ile ekran görüntüsü, mobil görünüm, ekranın üst kısmı | Read, Bash, Write | 35 | Chromium (`/seo setup`) |
| `seo-geo` | Her zaman | AI arama hazırlığı + WebSearch Proxy kontrolü | Read, Bash, WebFetch, WebSearch, Glob, Grep, Write | 35 | |
| `seo-agentic` | Her zaman | Ajan hazırlığı | Read, Bash, Write, Glob, Grep | 35 | |
| `seo-sxo` | Her zaman | Sayfa tipi uyumu, persona puanı | Read, Bash, WebFetch, WebSearch, Glob, Grep, Write | 35 | |
| `seo-cluster` | Her zaman (denetim modu) | Fırsat tablosu, PAA, rakip özeti, içerik açığı | Bash, WebSearch, WebFetch, Read, Write, Glob, Grep | 40 | |
| `seo-backlinks` | Her zaman (Common Crawl) | Backlink profili, kaynak başına güven ağırlığı | Read, Bash, Write, Glob, Grep | 40 | Moz/Bing isteğe bağlı |
| `seo-google` | Google kimliği varsa | CrUX saha verisi, GSC indeks durumu, GA4 organik trafik | Read, Bash, Write, Glob, Grep | 35 | Google API |
| `seo-matomo` | Matomo kimliği varsa | Matomo trafik verisi | Read, Bash, Write, Glob, Grep | 35 | matomo eklentisi |
| `seo-posthog` | PostHog MCP varsa | PostHog trafik verisi | Read, Write, Glob, Grep, `mcp__posthog__exec` | 35 | PostHog MCP |
| `seo-local` | Yerel işletme tespit edilirse | Yerel SEO | Read, Bash, WebFetch, Glob, Grep, Write | 32 | |
| `seo-maps` | Yerel işletme + DataForSEO varsa; yoksa katman 0 | Harita zekâsı | Read, Bash, WebFetch, Glob, Grep, Write | 40 | DataForSEO (veriyi orkestratör verir) |
| `seo-ecommerce` | E-ticaret tespit edilirse | Ürün şeması, Shopping/Amazon | Read, Bash, Write, Glob, Grep | 35 | |
| `seo-drift` | URL için taban çizgisi varsa | Gerileme tespiti | Read, Bash, Write, Glob, Grep | 30 | |
| `seo-dataforseo` | DataForSEO MCP varsa (ör. harita verisi için); `/seo dataforseo` | Canlı SERP, hacim, backlink, LLM görünürlüğü | Read, Write, Glob, Grep, `mcp__dataforseo__*` | 35 | Ücretli |
| `seo-image-gen` | Denetimde başlamaz; `/seo image-gen` | OG/sosyal görselleri denetler, üretim planı ve istemleri çıkarır; kendisi görsel üretmez | Read, Bash, Glob, Grep | 15 | banana eklentisi |
| `seo-flow` | Denetimde başlamaz; `/seo flow` | FLOW istemlerini seçip uygular | Read, WebFetch, Glob, Grep | 15 | |

### 7.2 geo-seo-claude ajanları (5)

| Ajan | Başlatan | Ne yapar | Kullandığı skill'ler |
|---|---|---|---|
| `geo-ai-visibility` | `geo-audit` (alt ajan 1) | Alıntılanabilirlik, AI tarayıcı erişimi, llms.txt, marka anılması | `geo-citability`, `geo-crawlers`, `geo-llmstxt`, `geo-brand-mentions` |
| `geo-platform-analysis` | `geo-audit` (alt ajan 2) | Google AIO, ChatGPT, Perplexity, Gemini, Copilot hazırlığı | `geo-platform-optimizer` |
| `geo-technical` | `geo-audit` (alt ajan 3) | Taranabilirlik, indeks, güvenlik, URL, mobil, CWV (INP), SSR, JS bağımlılığı | `geo-technical` |
| `geo-content` | `geo-audit` (alt ajan 4) | E-E-A-T, derinlik, okunabilirlik, yapay zekâ içerik tespiti, konu otoritesi | `geo-content` |
| `geo-schema` | `geo-audit` (alt ajan 5) | JSON-LD; Organization, Person, Article, sameAs, speakable | `geo-schema` |

Dikkat:

- `geo-content`, `geo-schema`, `geo-technical` hem skill hem ajan adıdır; ikisi ayrı dosyalardır.
- Ajan dosyalarında `model` alanı yok. Bu yüzden ana oturumun modelini devralırlar: ana oturum Opus'taysa `geo-audit`'in 5 ajanı da Opus'ta çalışır ve Sonnet'teki claude-seo ajanlarından pahalıya gelir.
- Dosyalarda araç kısıtı `allowed-tools` alanıyla yazılmış; ajanlar bu alanı tanımaz (ajanlarda alanın adı `tools`), bu yüzden ajanlar tüm araçlarla listelenebilir.
- Maliyeti düşürmek için ya `geo-audit` öncesinde ana oturumu Sonnet'e alın (`/model`), ya da kendi kopyanızda ajan dosyalarına `model: sonnet` satırı ekleyin. İkinci yol her güncellemede ezilir.

---

## 8. Hangi iş için hangi skill: karar tablosu

| İş | İlk tercih | Yanına ya da sonra | Kullanmayın / dikkat |
|---|---|---|---|
| Yeni siteyi devraldım, nereden başlayayım? | `/seo audit https://<ALAN_ADI>` | Önemli sayfalar için `/seo drift baseline`; kanıt defterine taban puanı yazın ([09](09-kanit-defteri-ve-raporlama.md)) | `geo-audit`'i ayrıca çalıştırmayın: `seo-audit` içinde `seo-geo` zaten var |
| Yeni ya da değişen tek sayfa (yayın öncesi/sonrası) | `/seo page <url>` | `content-quality-auditor` (yayın kapısı), `/seo schema <url>` | `seo-audit` (tek sayfa için israf) |
| Tek bir sayfa neden düştü? | `on-page-seo-checker` | `/seo sxo <url> <kelime>` (niyet uyumsuzluğu), GSC sorgu verisi ([03](03-olcum-altyapisi.md)) | Düşüş Google çekirdek güncellemesi penceresindeyse önce `/seo` ile güncelleme kaydına bakın |
| Yalnız teknik kontrol | `/seo technical <url>` | `page_checks.py`, `transport_check.py`; anahtar varsa `/seo google inspect` | `technical-seo-checker`, `geo-technical` (aynı iş) |
| Deploy sonrası gerileme var mı? | `/seo drift compare <url>` (önce `baseline`) | `page_checks.py` | Taban çizgisi yoksa karşılaştırma yapılamaz; deploy'dan önce alın |
| Yapısal veri | `/seo schema <url>` | `serp-markup-builder` (title/meta/OG ile birlikte), `geo-schema` şablonları (sameAs), `schema_lint.py` | FAQPage yalnız görünen SSS için; HowTo ve Speakable eklemeyin |
| Title, meta, OG etiketlerini toplu yazmak | `serp-markup-builder` | `metadata_template.py` (kalıp tekrarı ölçümü) | |
| Site haritası | `/seo sitemap <url>` | | |
| Çok dilli site, hreflang | `/seo hreflang <url>` | | |
| Görseller | `/seo images <url>` | `/seo image-gen` (anahtar varsa) | |
| Yapay zekâ görünürlüğü (GEO) denetimi | `/seo geo <url>` | `geo-citability` (önce/sonra farkı), `geo-crawlers`, `geo-llmstxt`, `geo-platform-optimizer` | geo puanlarını mutlak okumayın; gerçek görünürlük ölçümü için [08](08-geo-yapay-zeka-gorunurlugu.md)'deki Chrome yöntemi |
| Sayfayı AI alıntısına hazırlamak (yeniden yazım) | `geo-content-optimizer` | `/seo content` (AI kalıp temizliği), `citability_scorer.py` önce/sonra | |
| Yapay zekâ ajanları siteyi kullanabiliyor mu? | `/seo agentic <url>` | `agentic_check.py` | |
| Anahtar kelime araştırması | `keyword-research` (yöntem) | `keyword_discover.py` (siteden aday), GSC'de 5-20. sıradaki sorgular, `suggest.py` (Autocomplete); bütçe varsa `/seo dataforseo` | WebSearch hacim vermez; hacim uydurmayın ([05](05-anahtar-kelime-ve-icerik-stratejisi.md)) |
| Kümeleme, yamyamlık | `/seo cluster plan <tohum>` | | Aynı kelimeye iki sayfa: top-10'da 7+ ortak URL varsa tek sayfa |
| İçerik planı, takvim | `/seo cluster` + `content-gap-analysis` | Yeni site için `/seo plan saas` (ya da sektörünüze uygun şablon) | |
| Yazara brif | `/seo content-brief <konu>` | `serp-analysis` | |
| Yazı yazma ya da yenileme | `content-writer` ya da kullandığınız blog üretim hattı ([06](06-blog-uretim-hatti.md)) | Yayın kapısı: `/seo content` + `content-quality-auditor`; `content_humanize.py` | |
| SERP ve niyet okuması | `serp-analysis` | `/seo sxo` | WebSearch genellikle ABD dizininden bakar; yerel SERP'i Chrome'da doğrulayın |
| Rakip karşılaştırma / alternatif sayfası | `/seo competitor-pages` | `page-play-builder` karşılaştırma modu (rakip başına YAML, `[needs source]`), `content-quality-auditor` comparison profili | Karşılaştırmalı reklam kurallara bağlı; yayından önce hukuk onayı |
| Programatik sayfalar | `/seo programmatic plan` | `page-play-builder` programatik modu | Benzersizlik kapıları (%40 / %30); küçük partilerle yayın |
| Site yapısı, iç bağlantı, yetim sayfa | `site-structure-optimizer` (`crawl.py` + `linkgraph.py`) | `seo-audit` `crawl-summary.json` (site haritasına göre yetimler) | |
| Backlink | `/seo backlinks <url>` | `offsite-signal-analyzer` (AI yönlendirme trafiği), `domain-authority-auditor` (CITE) | |
| Rakip analizi | `competitor-analysis` | `content-gap-analysis` | |
| Marka ve varlık güveni | `domain-authority-auditor` (CITE Identity + Trust) | `geo-schema` sameAs şablonları | `geo-brand-mentions` sonucuna güvenmeyin |
| Sıra takibi | `rank-tracker` (GSC dışa aktarımıyla) | | |
| Aylık rapor | `performance-monitor` (KPI eşikleri) | Anahtar varsa `/seo google report` (PDF/HTML/XLSX) | claude-seo raporundaki reklam alt bilgisini silin |
| GSC, GA4, PSI, CrUX verisi | `/seo google <komut>` | Anahtarsız yol: [03](03-olcum-altyapisi.md) | |
| Bing ve IndexNow | Sitenin deploy kancası ([07](07-dizine-ekleme-ve-tarama.md)) | `/seo bing` (anahtar varsa) | |
| Yerel işletme | `/seo local <url>` | `/seo maps` (DataForSEO), `page-play-builder` yerel modu | |
| E-ticaret | `/seo ecommerce <url>` | Shopify ise `/seo shopify` | |
| Google güncellemesi bitti mi? | `/seo` (güncelleme kaydı) | status.search.google.com | Pencere içindeki sıra değişimini içerik etkisi saymayın |
| Strateji oturumu | `/seo plan <tür>` ya da `/seo flow` | | |

---

## 9. Aynı işi yapan setler: öneri ve çelişki kararları

### 9.1 İş alanına göre öneri

| İş alanı | claude-seo | aaron | geo-seo-claude | SNLabat | Öneri ve neden |
|---|---|---|---|---|---|
| Site geneli denetim | `seo-audit` | | `geo-audit` | `seo-geo-aeo` | **`seo-audit`.** Deterministik betikler, ölçülmemiş veriyi rapora sokmayan kapı, Sonnet ajanları. `geo-audit` Türkçe sayfalara düşük puan verir ve ana modelde çalışır; `seo-geo-aeo` raporu Claude Code'da çalışmaz |
| Tek sayfa | `seo-page` | `on-page-seo-checker` | `/geo page` | | **`seo-page`.** Düşüş teşhisi için `on-page-seo-checker` |
| Teknik | `seo-technical` | `technical-seo-checker` | `geo-technical` | | **`seo-technical`**: 9 kategori, `page_checks.py` (47 kontrol), `transport_check.py`, JS çizim farkı |
| İçerik kalitesi | `seo-content` | `content-quality-auditor` | `geo-content` | | **İkisi birlikte:** `seo-content` ilk tarama ve AI kalıp temizliği; `content-quality-auditor` yayın kapısı (veto maddeleri) |
| Şema | `seo-schema` | `serp-markup-builder` | `geo-schema` | | **`seo-schema`**; head etiketleri için `serp-markup-builder`; `geo-schema` yalnız şablon kaynağı |
| GEO | `seo-geo`, `seo-agentic` | `geo-content-optimizer` | `geo`, `geo-citability`, `geo-crawlers`, `geo-llmstxt`, `geo-platform-optimizer` | AEO listesi | **`seo-geo` denetim; `geo-citability` önce/sonra farkı; `geo-content-optimizer` yeniden yazım; `seo-agentic` ajanlar için.** AEO maddeleri içerik şablonunda |
| Anahtar kelime | `keyword_discover.py`, `seo-dataforseo`, `/seo google keywords` | `keyword-research` | | | **`keyword-research` yöntemi + GSC verisi**; ücretli veri gerekiyorsa `seo-dataforseo` |
| İçerik planı | `seo-cluster`, `seo-content-brief`, `seo-plan` | `content-gap-analysis` | | | **`seo-cluster` + `seo-content-brief` + `content-gap-analysis`** |
| Rakip ve karşılaştırma | `seo-competitor-pages` | `page-play-builder` (karşılaştırma), `competitor-analysis` | (`geo-compare` farklı iş: aylık fark raporu) | | **`seo-competitor-pages` + `page-play-builder`**: claude-seo sayfa yapısı, aaron veri dosyası ve dürüstlük kapıları |
| Programatik | `seo-programmatic` | `page-play-builder` (programatik) | | | **İkisi birlikte:** claude-seo kapıları + aaron oyun kitapları ve kanıt bloğu |
| Backlink ve site dışı | `seo-backlinks` | `offsite-signal-analyzer`, `domain-authority-auditor` | `geo-brand-mentions` | | **`seo-backlinks` + `offsite-signal-analyzer`**; `geo-brand-mentions` güvenilmez |
| İzleme | `seo-drift` | `rank-tracker`, `performance-monitor` | `geo-compare` | | **`seo-drift` deploy için; `rank-tracker` / `performance-monitor` dönem için.** `geo-compare` yalnız ajans raporu |
| Raporlama | `google_report.py` | `performance-monitor` | `geo-report`, `geo-report-pdf` | docx (bozuk) | **`google_report.py`** (reklam alt bilgisini silin) |
| Site yapısı | `crawl_site.py` (yetimler) | `site-structure-optimizer` | | | **`site-structure-optimizer`** |

Kısaca setlerin rolü:

| Set | Rolü |
|---|---|
| claude-seo | Teknik denetim, sayfa kontrolleri, kümeleme, SXO, karşılaştırma ve programatik kapılar. En geniş ve en sağlam set |
| aaron | Ana yöntem kaynağı: formül, niyet taksonomisi, şablonlar, CORE-EEAT ve CITE, ölçüm protokolü |
| geo-seo-claude | Hızlı alıntılanabilirlik, robots ve llms.txt kontrolleri; puanlar Türkçe için düzeltmeyle okunur |
| SNLabat | Yalnız AEO kontrol listesi |

### 9.2 Setler arası çelişkiler ve öneriler

| Konu | Çelişki | Öneri |
|---|---|---|
| FAQ / HowTo / Speakable şeması | `seo-geo-aeo` ve aaron öneriyor; claude-seo'ya göre FAQ ve HowTo rich result'ları kaldırıldı (FAQPage rich result'ı Mayıs 2026'da) | FAQPage yalnız sayfada **görünen** SSS'yi işaretlemek için kalır; rich result beklenmez. HowTo ve Speakable eklenmez |
| Pasaj uzunluğu (134-167 kelime) | geo-seo-claude kural gibi sunuyor; claude-seo sezgisel sayıyor; Google parçalamaya gerek olmadığını söylüyor | Kural değil kılavuz: soru biçimli H2 + 40-60 kelimelik doğrudan cevap + 100-170 kelimelik, tek başına anlaşılır blok |
| llms.txt | geo-seo-claude puana katıyor; claude-seo sıfır ağırlık veriyor | Dosya varsa kalsın; Google için etkisi yok, öncelik değil |
| Görünürlük puanları | Bazı şablonlar "ChatGPT: 68/100" gibi sayılar üretiyor | Ölçüm aracı yoksa sayı verilmez. WebSearch ile yapılan kontrol "WebSearch Proxy" diye etiketlenir |
| Arama hacmi | aaron formülü hacim istiyor; ücretli araç yoksa hacim yok | Hacim = GSC gösterimi (Ölçüldü) ya da "Bilinmiyor". Bilinmeyen hacim formüle girmez; ön elemede Öncelik Puanı ve SERP tabanlı zorluk kullanılır |

Bu önerilerden çıkan birleşik kontrol listesi (öncelik formülü, niyet taksonomisi, ticari sayfa şablonu, karşılaştırma ve programatik kapıları, iç bağlantı eşikleri, GEO kuralları, ölçüm ritmi) [05-anahtar-kelime-ve-icerik-stratejisi.md](05-anahtar-kelime-ve-icerik-stratejisi.md) ve [08-geo-yapay-zeka-gorunurlugu.md](08-geo-yapay-zeka-gorunurlugu.md) içinde.

---

## 10. Önerilen kullanım ritmi

Aşağıdaki ritim tek bir site için genel bir başlangıç önerisidir; sitenizin büyüklüğüne ve yayın sıklığına göre ayarlayın.

| Ne zaman | İş | Skill ya da betik | Çıktıyı nereye yazın |
|---|---|---|---|
| Başlangıç (ilk hafta) | Site geneli taban denetimi | `/seo audit https://<ALAN_ADI>` | Taban puanı ve kategori puanları kanıt defterine ([09](09-kanit-defteri-ve-raporlama.md)) |
| Başlangıç | Önemli sayfaların anlık görüntüsü | `/seo drift baseline <url>` (ana sayfa, fiyat, ürün/hizmet sayfaları) | `~/.cache/claude-seo/drift/` |
| Başlangıç | Yöntemleri okuma ve birleşik kontrol listesini kurma | `seo-cluster`, `seo-programmatic`, `seo-competitor-pages`, `keyword-research`, `content-quality-auditor` SKILL.md ve referansları; AEO listesi | [05](05-anahtar-kelime-ve-icerik-stratejisi.md), [08](08-geo-yapay-zeka-gorunurlugu.md) |
| Başlangıç | GEO taban ölçümü | `citability_scorer.py` (önemli sayfalar), `geo-crawlers`, `llmstxt_generator.py validate`; gerçek görünürlük için Chrome yöntemi | Kanıt defteri |
| Başlangıç | Site yapısı taraması | `crawl.py` + `linkgraph.py` (`site-structure-optimizer`) | Yetim ve derin sayfa listesi |
| Her deploy | Gerileme kontrolü | `/seo drift compare <url>`, `page_checks.py` | Deploy notu |
| Her yeni ya da değişen sayfa | Yayın kapısı | `/seo page <url>` + `content-quality-auditor` + `/seo schema <url>` | Yayın kontrol listesi |
| Karşılaştırma / programatik sayfa yazarken | Kapılar | `seo-competitor-pages` + `page-play-builder` | Sayfa brifi |
| Haftalık | Arama ve AI görünürlüğü okuması | GSC (Chrome ya da API), Chrome ile yapay zekâ motoru ölçümü ([08](08-geo-yapay-zeka-gorunurlugu.md)) | Kanıt defteri |
| Aylık | GEO denetimi, iç bağlantı, rapor | `/seo geo <url>`, `site-structure-optimizer`, `performance-monitor` | Aylık rapor |
| Üç ayda bir | Site geneli denetim, rakip analizi, araç sürümleri | `/seo audit`, `competitor-analysis`, [01 §12](01-repolar-ve-kurulum.md#12-sürüm-sabitleme-ve-güncelleme-takvimi)'deki sürüm kontrolü | Kanıt defteri, sürüm tablosu |

Pratik ders: işin çoğu skill'lerin yöntemlerini okuyup uygulamak ve deterministik betikleri doğrudan çalıştırmaktır. Ağır orkestratörleri (`seo-audit`) taban çizgisi ve büyük değişiklik sonrası için saklayın; günlük işte tek sayfa ve tek konu skill'leri yeter.

---

## 11. Maliyet ve verim ipuçları

1. **`seo-audit`'i seyrek çalıştırın.** 11-18 Sonnet ajanı ve ana oturumda sentez demektir. Tek sayfa için `/seo page`, teknik için `/seo technical`. Site geneli denetim üç ayda bir ya da büyük değişiklikten sonra yeter.
2. **Tarama sınırı.** Stage 0 varsayılan 100 sayfa tarar, tavan 500. Büyük sitede önce bölüm bölüm çalışın.
3. **geo ajanları ana modeli devralır.** `geo-audit`'i Opus oturumunda çalıştırmayın ([7.2](#72-geo-seo-claude-ajanları-5)).
4. **WebSearch'ü bir kez yapın.** `seo-cluster` (8-12 arama), `seo-sxo`, `seo-competitor-pages`, `seo-geo` (5-6 arama) aynı kelimeler için ayrı ayrı arama yapar. Aynı kelime grubunu birden çok skill'e vereceksiniz, önce bir SERP notu çıkarıp onu girdi olarak verin.
5. **Tekrarlanan kontrolleri betiklerle yapın.** `page_checks.py`, `crawl_site.py`, `keyword_discover.py`, `drift_*`, `citability_scorer.py`, `crawl.py` + `linkgraph.py`, `schema_lint.py` model kullanmaz ([1. bölüm](#betikleri-doğrudan-çalıştırma-token-harcamaz)). Çok siteli bir platformda otomatikleştirilecek kontroller de bunlardır ([11](11-cok-siteli-seo-platformu-mimarisi.md)).
6. **PSI kotası.** Anahtarsız PageSpeed kotası sık dolar. Ücretsiz bir Google API anahtarı ([01 §7.3](01-repolar-ve-kurulum.md#73-google-api-kurulumu-adım-adım)) ya da `seo-unlighthouse` kullanın.
7. **Ayrı çalışma klasörü.** `~/seo-calisma/<SITE_ANAHTARI>/` içinde başlatın: claude-seo `<alan>-audit/`, aaron `memory/`, geo `GEO-*.md` hepsi orada kalır, site reposu kirlenmez.
8. **Doğal dilde skill adını yazın.** Üç setin tetikleyicileri çakışıyor; yanlış skill seçilirse hem süre hem token boşa gider.
9. **Ücretli çağrılar.** DataForSEO harcama kancası yalnız eklenti kurulumunda çalışır. Elle kurulumda bütçe koruması yoktur; ücretli skill'leri bilinçli çağırın.

---

## 12. Kapsam dışı skill'ler

- `find-skills` gibi genel yardımcılar ("X için skill var mı?" sorusuna yeni skill arayıp kurmayı önerir) SEO'ya özgü değildir.
- Makinenizde sosyal medya, ürününüze özel asistan ya da başka alanlar için skill'ler de olabilir. Bunlar bu rehberde anlatılmaz ve SEO çalışması için kurulmaları gerekmez. Doğal dil tetikleyicilerinin SEO skill'leriyle çakışmadığını kontrol edin; çakışıyorsa SEO işinde skill adını açıkça yazın.

---

## 13. Kendi ortamınızda kontrol edin

Aşağıdaki noktalar araç sürümüne ya da Claude Code sürümüne göre değişebilir; ekibe açmadan önce bir makinede deneyin.

- **claude-seo sürüm farkları.** Bu katalogdaki claude-seo satırları 2.7.x skill dosyalarına dayanır. 3.0.0 ve sonraki sürümlerde `seo-publish` gibi yeni skill'ler ve değişen eklentiler var; kurduğunuz sürümün `SKILL.md` dosyalarına bakın.
- **Eklenti kurulumunda adlandırma.** claude-seo ve aaron eklenti olarak kurulduğunda skill'ler `claude-seo:` / `aaron-marketing:` ön ekiyle görünebilir; `/` menüsünden kontrol edin.
- **Ağırlık düzeyleri tahmindir.** Token ölçümü değil; skill belgelerindeki ajan sayısı, arama bütçesi ve tarama sınırından çıkarıldı. Eklenti kurulumunda `claude plugin details` tahmini maliyeti gösterir.
- **geo ajanlarının model davranışı.** `model` alanı olmayan ajanın ana oturum modelini devralması Claude Code'un ajan belgesine dayanır; ayarlarınız farklıysa davranış da farklı olabilir.
- **`geo-update`'in etkisi.** Kurulum betiğinin venv yamalarını ezebilir; çalıştırmanız gerekirse önce bir yedek alın ve sonra `./install.sh` ile yeniden kurun.
- **Anahtar gerektiren skill'ler** (eklenti skill'leri, `seo-dataforseo`, `seo-google`, `seo-bing`, `seo-image-gen`, `seo-posthog`, `seo-shopify`): satırlar skill belgelerinden yazıldı; anahtarı bağladıktan sonra küçük bir istekle deneyin.
- **aaron skill'lerinin çıktı yolları** skill belgelerinden alındı; ilk çalıştırmadan sonra `memory/` klasör yapısını kontrol edin.
- **Eklenti kurulumu, Windows ve aaron'un eklenti/npx yolları** için [01 Ek B](01-repolar-ve-kurulum.md#ek-b-kendi-ortamınızda-kontrol-edilecekler)'ye bakın.
