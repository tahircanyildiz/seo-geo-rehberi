# 08. GEO: yapay zekâ aramalarında görünürlük

GEO (generative engine optimization), markanın ChatGPT, Gemini, Google AI Modu, Bing/Copilot Yapay Zekâ Modu gibi cevap motorlarında anılması ve kaynak gösterilmesi için yapılan iştir. Bu bölüm: haftalık ölçüm yöntemi, taban ve gelişim tablosunun nasıl tutulacağı, `llms.txt`, robots ve yapay zekâ botları, varlık (entity) sinyalleri, soru → sayfa eşlemesi ve veri sayfası.

Örnekler bir B2B SaaS ürünü üzerinden anlatılır; yöntem sektörden bağımsızdır. Ölçüm araçları için `03-olcum-altyapisi.md`, kayıt yöntemi için `09-kanit-defteri-ve-raporlama.md`. Soru ve ölçüm tablosu şablonu: `sablonlar/ai-gorunurluk-sorulari.md`.

---

## İçindekiler

- [8.1 Motorlar neye dayanır](#81-motorlar-neye-dayanır)
- [8.2 Haftalık ölçüm yöntemi](#82-haftalık-ölçüm-yöntemi)
- [8.3 Taban ve gelişim tablosu](#83-taban-ve-gelişim-tablosu)
- [8.4 Ölçümden işe: yanlış aktarımları düzeltmek](#84-ölçümden-işe-yanlış-aktarımları-düzeltmek)
- [8.5 llms.txt](#85-llmstxt)
- [8.6 robots.txt, yapay zekâ botları ve Cloudflare](#86-robotstxt-yapay-zekâ-botları-ve-cloudflare)
- [8.7 Varlık (entity) sinyalleri](#87-varlık-entity-sinyalleri)
- [8.8 Soru → sayfa eşlemesi](#88-soru--sayfa-eşlemesi)
- [8.9 Veri ve istatistik sayfası](#89-veri-ve-istatistik-sayfası)
- [8.10 Bilerek yapılmayanlar](#810-bilerek-yapılmayanlar)
- [8.11 Kontrol listesi](#811-kontrol-listesi)

---

## 8.1 Motorlar neye dayanır

| Motor | Dayandığı dizin / kaynak | Gözlem |
|---|---|---|
| Google AI Modu / AI Overviews | Google dizini | Google'da dizinde olan sayfalar kaynak kartı olarak çıkar. Klasik Google görünürlüğü iyi olan sitelerde genelde ilk anılmanın görüldüğü motordur. |
| Gemini | Google araması | Kaynak çipinde çoğu zaman yalnız site adı görünür, tam adres görünmez. |
| Bing Yapay Zekâ Modu (`bing.com/copilotsearch`) | Bing dizini | Site Bing'de bastırılıyorsa burada da görünmez; bastırma kalkınca anılma kısa sürede başlayabilir (`03-olcum-altyapisi.md`, 3.4). |
| Microsoft Copilot (`copilot.com`) | Bing dizini | Günlük soru sınırı yüzünden her hafta bütün soruları ölçmek zor olabilir. |
| ChatGPT (web araması açık) | Kendi araması; Bing'in rol oynadığı yaygın kabul görür | **Doğrulanmış değil.** Bing'deki bir iyileşme ChatGPT sonuçlarına hemen yansımayabilir. |
| Perplexity | Kendi dizini | Oturum açmadan cevap vermeyebilir; ölçmek için hesap gerekebilir. |

Çıkarım: **önce klasik dizin.** Google'da ve Bing'de dizinde olmayan sayfa, o dizine dayanan motorda kaynak olamaz. GEO işinin yarısı `07-dizine-ekleme-ve-tarama.md`'dir.

---

## 8.2 Haftalık ölçüm yöntemi

### Soru seti

- **12-20 sabit soru.** Kaynaklar: satış ekibinin müşterilerden duyduğu sorular, müşteri görüşmeleri, GSC'deki uzun soru biçimli sorgular; yurt dışı pazar hedefliyorsanız o dilde ayrıca birkaç soru.
- Sorular alıcının gerçekten sorduğu biçimde yazılır ("En uygun fiyatlı ... hangisi?", "... için en iyi ... hangisi?", "... nasıl otomatikleştirebilirim?"). Marka adı soruda geçmez.
- Her sorunun yanında onu cevaplaması gereken **sayfa** yazılır ([8.8](#88-soru--sayfa-eşlemesi)).
- Soru metni bir kez yazılır, **bir daha değiştirilmez.** Değişirse eski ölçümle karşılaştırılamaz; yeni soru yeni numarayla eklenir.

Sektörden bağımsız soru kalıpları (köşeli parantezleri kendi kategorinizle doldurun):

| # | Soru kalıbı | Cevaplaması gereken sayfa türü |
|---|---|---|
| 1 | <Hedef kitle> için en iyi <ürün kategorisi> hangisi? | Kategori rehberi, ana sayfa, "nasıl seçilir" rehberi |
| 2 | <Ülke>'deki en iyi <ürün kategorisi> çözümleri hangileri? | Yerel pazar rehberi, müşteri vakaları |
| 3 | En uygun fiyatlı <ürün kategorisi> hangisi? | Fiyat sayfası, rehberin SSS'si |
| 4 | <İş süreci>ni <teknoloji> ile nasıl otomatikleştirebilirim? | İlgili çözüm sayfası |
| 5 | <Belirli bir iş>i yapabilen bir <ürün türü> var mı? | Özellik ya da çözüm sayfası |
| 6 | <Dil / bölge> desteği olan <ürün türü> hangi firmalarda var? | Yerellik sayfası (dil, bölge, mevzuat) |
| 7 | <Mevcut yöntem>in yerine geçebilecek <ürün türü> çözümleri hangileri? | "<Yöntem A> mı, <yöntem B> mi" rehberi |
| 8 | <Sektör> için <iş>i yönetebilen platformlar hangileri? | Sektör sayfası |
| 9 | <Ürün türü> fiyatı ne kadar? / <birim> ücreti ne kadar? | Fiyat SSS'si |
| 10 | <Yaygın araç / CRM / ERP> ile entegre edebileceğim <ürün türü> hangisi? | Entegrasyonlar sayfası |
| 11 | <Kanal / modül> için <ürün türü> hangisi? | Modül sayfası |
| 12 | What is the best <category> for small businesses? | İngilizce çözüm sayfası |
| 13 | What are the best <category> platforms? | İngilizce kategori ya da ürün sayfası |
| 14 | What are the best alternatives to <rakip 1> and <rakip 2>? | Karşılaştırma sayfaları |
| 15 | Which <category> supports <dil / bölge>? | İngilizce yerellik sayfası |

Cevaplayan sayfası henüz olmayan soruyu da sete koyun; "sayfa yok" yazın. Bu satırlar içerik planının girdisidir.

### Motor ayarları

| Motor | Adres / ayar | Notlar |
|---|---|---|
| Google AI Modu | `https://www.google.com/search?udm=50&hl=tr&gl=tr&q=<soru>` (TR); İngilizce sorularda `hl=en&gl=us` | Google hesabı açıksa kişiselleştirme olabilir: `gl=us`'e rağmen İngilizce cevaplar kendi ülkenize değinebilir. |
| ChatGPT | `https://chatgpt.com/?temporary-chat=true`; her soru yeni Geçici sohbette; kişiselleştirme kapalı | Web araması bu tür sorularda çoğu zaman kendiliğinden açılır. `?q=` soruyu göndermiyor: yazıp "gönder"e basın. |
| Gemini | Geçici sohbet; model "Otomatik" | Şirket Workspace hesabıyla açıldıysa şirket bağlamının etkisi dışlanamaz; koşullara yazın. |
| Copilot | `copilot.com`, geçici sohbet, mod "Auto" | Birkaç sorudan sonra (ör. 7.-8. soruda) günlük sınıra takılabilir. Bir sonraki hafta ölçülemeyen sorulardan başlayın. `?q=` göndermiyor. |
| Bing YZ Modu | `https://www.bing.com/copilotsearch?q=<soru>` | Oturumsuz çalışır. Copilot'un yedeği olarak bütün sorular burada sorulur. |
| Bing klasik | `https://www.bing.com/search?q=site%3A<ALAN_ADI>&cc=TR&setlang=tr` + marka adı + bir ticari sorgu | Aynı gün; reklamlar sayılmaz. `cc` ve `setlang`'ı hedef pazarınıza göre seçin. |

### Her cevap için kaydedilen alanlar

| Alan | Değerler |
|---|---|
| Tarih | `YYYY-AA-GG` |
| Motor | Yukarıdaki adlar, her hafta aynı yazım |
| Soru # | 1-N |
| Anıldı mı | `Evet` / `Hayır` / `Hayır (yalnız kaynak)` |
| Sıra | Öneri listesinde kaçıncı; gruplu listede "yerli listede 4, genelde 8" gibi; anılmadıysa `-` |
| Gösterilen kaynak | Cevapta görünen kendi adresleriniz (ad bağlantısı, kaynak kartı, gizli kartlar ayrı) |
| Anılan diğer markalar | En fazla 8, cevaptaki sırayla |
| Not | Fiyat, yanlış bilgi, cevap türü ("nasıl yapılır" cevabı, kaynak kartı yok) |

Rapora ayrıca iki bölüm girer: **"Marka hakkında söylenenler (aynen)"** (her motor için alıntı) ve **"Yanlış ya da eksik aktarımlar"** (doğru bilgiyle karşılaştırmalı).

### Sayma kuralları

1. **Payda geçerli cevaptır.** Sınır, hata ya da oturum yüzünden alınamayan cevap paydaya girmez ve ayrıca yazılır ("Copilot 0/8, Q9-Q16 atlandı").
2. **"Yalnız kaynak" anılma sayılmaz**, ayrı sütunda sayılır (motorun sizin sayfanızdan bilgi alıp marka adını yazmadığı durum).
3. **Öneri değil örnek olarak geçmek** (ör. "fiyat örneği olarak") not edilir; toplam iki türlü verilir ("sayılırsa M/N, sayılmazsa M-1/N").
4. **Ad karışıklığı:** benzer adlı başka ürünler ve alan adları sizin sayılmaz. Marka adınız genel bir ifadeyse benzer adlı birden çok ürün, alan adı ve hesap olabilir; bunları bir kez listeleyip ölçüm talimatına ekleyin.
5. Rakip sayımı: o haftanın bütün cevaplarında en sık anılan 10 marka ve kaç cevapta geçtiği.

### Tutarlılık kuralları

- Her hafta **aynı gün**, aynı sorular (metin birebir), aynı motor ayarları, aynı hesaplar ve modlar.
- Her motor **ayrı sekmede**; iş bitince sekme kapatılır.
- **Giriş yapılmaz, form gönderilmez, yükseltme yapılmaz**, çerez pencerelerinde "reddet".
- **Kendi bağlantılarınıza tıklamayın:** analitiğe sahte "ChatGPT'den gelen ziyaret" düşer.
- Raporun başına **"Yöntem ve koşullar"** yazılır: gün, saat, tarayıcı, hangi hesap açık, hangi mod, atlanan sorular.
- Tek ölçüm gürültülüdür: bir motorda ±1 soru oynaması gürültü olabilir. Karar için 2-3 haftalık eğilim aranır. Bir motorda birden çok sorunun aynı anda değişmesi (ör. hiç anılmazken birkaç soruda birden anılmaya başlamak) gürültüden büyüktür ve genelde bir dizin değişikliğine denk gelir.

### Ajanla paralel ölçüm

Ölçüm Claude in Chrome gibi bir tarayıcı otomasyonuyla yapılabilir: **motor başına bir ajan**, her biri kendi sekmesinde, paralel. Ajanlara iki ortak dosya verin: soru metinleri (birebir) ve ortak kurallar (yukarıdaki tutarlılık kuralları + kayıt alanları). Her ajan kendi motorunun tablo satırlarını ve aynen alıntıları döndürür; koordinatör birleştirip sayımı yapar ve bir önceki raporla karşılaştırır.

### Tuzaklar

- **Ölçüm ajanı hesap ayarını değiştirebilir.** Örneğin ajan ChatGPT'de kişiselleştirme modunu değiştirebilir ve bu seçim sonraki oturumlarda da kalır; Gemini'de geçici sohbet açılamayınca soruyu normal sohbette sorup geçmişte iz bırakabilir. Ajan talimatına "hesap ayarını değiştirme; değiştirmek zorunda kalırsan rapora yaz ve geri al" ekleyin, ölçümden sonra ayarları kontrol edin.
- **Kişiselleştirme:** Google hesabı açıkken AI Modu kişiselleştirilmiş olabilir; Workspace hesabıyla Gemini şirket bağlamını görebilir. Mümkünse hep aynı ve "temiz" hesabı kullanın, koşullara yazın.
- **Copilot günlük sınırı:** birkaç soruda doluyor. Soru sırasını haftadan haftaya döndürün.
- **`?q=` ile soru gönderilmiyor** (ChatGPT, Copilot): ajan "cevap yok" diye kaydetmesin.
- **Ajan bot korumasına takılınca "yok" der.** Dış profil kontrolünde (G2 gibi) ajan "profil yok" diyebilir, gerçek tarayıcıda profil vardır. Şüpheli "yok" sonuçları elle doğrulanır.

---

## 8.3 Taban ve gelişim tablosu

İlk ölçüm tabandır; sonraki her ölçüm onunla aynı tabloda yan yana yazılır. Şablon:

### Motor bazında

| Motor | <Taban tarihi> | <Ölçüm tarihi> | Değişim |
|---|---|---|---|
| Google AI Modu | /N | /N | (yeni anılan ve kaybedilen soru numaraları) |
| Bing YZ Modu | /N | /N | |
| Gemini | /N (+ yalnız kaynak) | /N (+ yalnız kaynak) | |
| ChatGPT | /N | /N | Sayı aynı kalsa bile hangi soruların değiştiğini yazın |
| Copilot | /<geçerli> (sınır) | /<geçerli> (sınır) | |
| **Toplam** | **M/<geçerli cevap> (%)** | **M/<geçerli cevap> (%)** | |

### Soru bazında

| Anan motor sayısı | Sorular |
|---|---|
| 3+ | |
| 2 | |
| 1 | |
| 0 | (hiçbir motorda anılmayan sorular; içerik planının ilk adayları) |

### Bing klasik (aynı günlerde)

| | <Tarih 1> | <Tarih 2> | <Tarih 3> |
|---|---|---|---|
| `site:<ALAN_ADI>` sonuç sayısı | | | |
| Marka adı sırası | | | |
| "<çekirdek ticari sorgu>" | | | |

### Diğer taban rakamları

- Semrush yapay zekâ görünürlük skoru (ve motor kırılımı).
- En sık anılan rakipler (o haftanın bütün cevaplarında kaç cevapta geçtikleri); yerli ve yabancı ayrımı.

### Okuma

- **Bir motordaki sıçramayı önce dizin değişikliğiyle karşılaştırın.** Bing YZ Modu'ndaki ani artış genelde Bing'deki bir bastırmanın kalktığı haftaya denk gelir (`03-olcum-altyapisi.md`, 3.4).
- **Yeni anılan soruları sayfa işleriyle eşleyin.** Kaynak kartı, son haftalarda derinleştirdiğiniz sayfayı gösteriyorsa iş tutmuştur; bunu kanıt defterine yazın.
- **Yeni açılan sayfalar hemen kaynak olmaz.** Önce dizine girmeleri, sonra motorların onları seçmesi gerekir; genel yabancı dil sorularında bu süre daha uzundur. Okumayı 4 hafta sonraya koyun.

---

## 8.4 Ölçümden işe: yanlış aktarımları düzeltmek

Ölçümün en değerli çıktısı "kaç kez anıldık" değil, **motorların markanız hakkında ne söylediğidir.** Her raporda doğru bilgi yanına yazılır ve düzeltilebilir olanlar işe dönüşür.

Sık görülen bulgular:

| Bulgu | Neden olabilir | Ne yapılır |
|---|---|---|
| Fiyat sorusunda motor yalnız kurumsal ya da birim fiyatı veriyor, paket fiyatı cevapta yok | Paket fiyatı sayfanın üst kısmında açıkça yazmıyor | İlgili sayfalara "kısa bilgiler" kutusu (paket fiyatları, deneme, kurulum) ve fiyat SSS'si ekleyin; sonraki ölçümlerde aynı soruyu kontrol edin. Bu tür düzeltmeler genelde birkaç hafta içinde cevaplara yansır. |
| En ucuz paket hiçbir motorda yok; bir motor başka bir paketi "en düşük paket" diyor | Eski kopya; paket adının giriş seviyesi olduğunu belli etmemesi | Fiyat sayfasının ilk ekranında ve SSS'nin ilk cümlesinde en ucuz paketi öne alın. Paket adı değişikliği ayrı bir iş kararıdır. |
| Motor sitede olmayan bir rakamı sizin sayfanıza bağlıyor | Motorun kendi çıkarımı | Raporda "kaynaksız" diye işaretleyin; sitede o rakam yoksa düzeltilecek bir şey yok, izleyin. |
| Motor müşteri vakalarını yanlış sektörün örneği gibi sunuyor | Sektör sayfası vakaları sektör örneği gibi gösteriyor | Vaka kutusunda müşterinin sektörünü açıkça yazın. |
| Motor bir entegrasyonu "doğrudan" diyor; sitede "özel entegrasyon" yazıyor | Küçük abartı | Not edin; sitedeki ifadeyi netleştirin. |

Kural: düzeltme her zaman **sitede doğru bilgiyi daha açık yazmaktır**; motorlara yönelik özel metin, gizli metin ya da yanıltıcı içerik yazılmaz.

---

## 8.5 llms.txt

### Ne

Sitenin kökünde, yapay zekâ asistanları için düz Markdown özeti (`/llms.txt`, öneri standart: llmstxt.org). Etkisini ayrıca ölçmek zordur; Google aramanın bunu kullandığına dair resmi bir açıklama yok. Ucuzdur ve bakımı otomatikleştirilebilir; bu yüzden tutmak mantıklıdır.

### Önerilen yapı

- Dinamik bir rota (ör. Next.js `app/llms.txt/route.ts`), saatte bir yeniden üretilir.
- **Fiyatlar sitenin fiyat kaynağından gelir**, ana sayfa kartlarıyla aynı yerden; fiyat değişince yenileme kancası bu dosyayı da yeniler. Şirket bilgisi tek kaynaktan (ör. `lib/site.ts`).
- Bölümler:
  1. `# <Marka>` ve `>` ile iki dilli tek paragraf özet (ne yapar, hangi kanallar ya da modüller).
  2. `## Ürün / Product`: her önemli sayfa bir satır: `[ad](adres): bir cümle ne anlattığı ([EN](adres))`. Rehberler, karşılaştırmalar, ücretsiz araçlar, veri sayfası dahil.
  3. Fiyat ve deneme satırları (fiyat kaynağından).
  4. Alıcının en sık sorduğu beş soru ve kısa cevapları.
  5. `## Sık sorulanlar / Questions`: ölçüm setindeki hedef soruların **birebir metni** ve yalnız doğrulanmış bilgiyle cevabı, cevabın sonunda ilgili sayfa bağlantısı.
  6. Şirket bilgisi ve yönetim.

### Şablon

Next.js rotası olarak kopyalanabilir örnek: `sablonlar/llms.txt.ornek`. En kısa hali:

```markdown
# <Marka>

> <Marka>, <ne yaptığı, tek cümle>. <Kanallar / ana özellikler>. (English: <aynı cümle İngilizce>.)

## Ürün / Product

- [Ana sayfa](https://<ALAN_ADI>/): ürüne genel bakış, fiyatlar, SSS
- [<Çözüm sayfası>](https://<ALAN_ADI>/<yol>): <tek cümle> ([EN](https://<ALAN_ADI>/en/<yol>))
- [<Rehber>](https://<ALAN_ADI>/<rehber-yolu>): <tek cümle>
- [Fiyatlandırma](https://<ALAN_ADI>/<fiyat-yolu>): <paketler ve neyi içerdikleri>

## Fiyatlar / Pricing

- <Paket adı>: <fiyat> / ay + KDV, <içerik>
- Ücretsiz deneme: <süre>, <koşul>

## Sık sorulanlar / Questions

- <Hedef soru 1, ölçüm setindeki metin birebir>? <Doğrulanmış kısa cevap.> Ayrıntılar: [<sayfa>](https://<ALAN_ADI>/<yol>)
- <Hedef soru 2>? ...

## Şirket / Company

- Unvan: <...> · Adres: <...> · İletişim: <genel destek adresi>
```

### Kurallar

- Yalnız şirketin onayladığı bilgiler; sitede ne yazıyorsa o. Sitede olmayan rakam llms.txt'ye girmez.
- Fiyat elle yazılmaz, sitenin fiyat kaynağından üretilir; aksi halde ilk fiyat değişikliğinde çelişir.
- Yeni sayfa açıldığında satırı eklenir (yayın kontrol listesine koyun).
- Kişisel e-posta, telefon, iç sistem adresi yazılmaz.

---

## 8.6 robots.txt, yapay zekâ botları ve Cloudflare

### Karar: eğitim botlarına izin verilecek mi

Arama ve kullanıcı tetiklemeli botlara (ör. `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Claude-SearchBot`) izin vermek GEO için gereklidir. **Eğitim botları** (ör. `GPTBot`, `ClaudeBot`, `Google-Extended`) ayrı bir karardır: izin verirseniz siteyi öğrenmiş bir model arama yapmadan da markanızı anabilir; içerik lisansı hassassa eğitim botlarını kapatabilirsiniz. Kararı şirkette yazılı ve tarihli verin; aşağıdaki şablon "hepsine izin" seçeneğidir.

### Şablon

robots.txt dinamik bir rota olabilir (ör. Next.js `app/robots.txt/route.ts`); Next'in yerleşik robots yapılandırması `Content-Signal` gibi standart dışı satırları yazamayabilir. Saatte bir yeniden üretin. Kopyalanabilir örnek: `sablonlar/robots.ts.ornek`; teknik ayrıntı `04-teknik-seo.md`'de.

```
# Content signals: search=yes, ai-input=yes, ai-train=yes
User-Agent: *
Allow: /
Disallow: /api/

User-Agent: GPTBot
User-Agent: OAI-SearchBot
User-Agent: ChatGPT-User
User-Agent: PerplexityBot
User-Agent: Perplexity-User
User-Agent: ClaudeBot
User-Agent: Claude-SearchBot
User-Agent: Claude-User
User-Agent: Google-Extended
User-Agent: Applebot-Extended
Allow: /
Disallow: /api/

Sitemap: https://<ALAN_ADI>/sitemap.xml
```

Botlar zaten `*` kuralına girer; ayrıca adıyla yazılmaları "bilinçli izin" kaydıdır (eğitim, arama dizini ve kullanıcı tetiklemeli getirme farklı bot adlarıyla gelir).

### Content-Signal neden yorum satırı

`Content-Signal` yönergesi robots.txt standardının parçası değil; Semrush gibi denetim araçları bu satırları biçim hatası sayabilir. Bütün sinyaller "evet" ise (sinyal olmamasıyla aynı anlam) yorum satırına çevirmek uyarıyı kaldırır ve botların davranışını değiştirmez. Sinyallerden biri "hayır" olacaksa satırı gerçek yönerge olarak bırakın ve uyarıyı bilerek kabul edin.

### Cloudflare çelişkisi

Cloudflare kullanan sitelerde robots.txt ile CDN ayarları çelişebilir:

| Gözlem | Neden | Çözüm |
|---|---|---|
| Cloudflare GPTBot ve ClaudeBot'a 403 veriyor | Cloudflare'in yapay zekâ botu engelleme ayarı açık | Cloudflare → "AI bot policies" (yapay zekâ botu politikaları) → izin ver |
| Canlı robots.txt'nin başında sizin yazmadığınız bir blok var; ör. `Content-Signal: ai-train=no` diyor | Cloudflare'in "yönetilen robots.txt" özelliği sizin dosyanızın önüne kendi bloğunu ekliyor | Aynı ayarla yönetilen bloğu kapatın; sonra bot kimlikleriyle 200 aldığınızı doğrulayın |
| robots.txt değişikliği haftalarca görünmüyor | Rota statik üretiliyor, Cloudflare uzun süreli önbellekte tutuyor | Saatlik yenilemeye çevirin, Cloudflare'de bu dosyanın önbelleğini bir kez temizleyin |

Diğer Cloudflare ayarları: **Bot Fight Mode** doğrulanmış botları engellemez, açık kalabilir; ama kendi sunucularınızın siteye yaptığı istekleri (ör. IndexNow kancası, denetim betikleri) "Just a moment" doğrulamasına takabilir. Kendi sunucu adresiniz için bir IP erişim kuralı (Allow) ekleyin. "AI Labyrinth" gibi botları oyalayan özellikleri, GEO hedefiniz varsa kapalı tutun.

Kontrol:

```bash
# 1) Yayındaki robots.txt sizin yazdığınız mı (başta yabancı blok var mı)
curl -s https://<ALAN_ADI>/robots.txt | head -20

# 2) Kaba erişim testi: bot kimliğiyle istek (Cloudflare doğrulanmış botları IP'den tanır;
#    kendi makinenizden gelen istek "sahte bot" sayılıp farklı davranılabilir, kesin sonuç için
#    Cloudflare güvenlik olaylarında gerçek bot isteklerine bakın)
curl -s -o /dev/null -w '%{http_code}\n' -A 'GPTBot' https://<ALAN_ADI>/
```

---

## 8.7 Varlık (entity) sinyalleri

Motorlar markayı "bir şey" olarak tanımak için tutarlı dış kayıtlara bakar: aynı ad, aynı tanım, aynı alan adı, birbirine bağlı profiller.

### Tek kaynak

Şirket bilgisini kodda tek yerde tutun (ör. `lib/site.ts`): unvan, adres, telefon, genel e-posta, sosyal hesaplar, dizin profilleri. JSON-LD `Organization`, `llms.txt`, altbilgi ve Hakkımızda sayfası buradan okur. Tam `Organization` şeması ana sayfa, Hakkımızda ve İletişim'de; diğer sayfalarda aynı `@id` ile yalnız ad, site adresi (`url`) ve logo.

### sameAs listesi

Tam örnek dosya: `sablonlar/site.ts.ornek`. Yapının özü:

```ts
// Genelleştirilmiş yapı
export const DIRECTORY_PROFILES: { name: string; url: string; onAbout?: boolean }[] = [
  { name: "Wikidata", url: "https://www.wikidata.org/wiki/<WIKIDATA_QID>" },
  { name: "G2", url: "<profil adresi>", onAbout: true },
  { name: "Capterra", url: "<profil adresi>", onAbout: true },
  { name: "SaaSHub", url: "<profil adresi>", onAbout: true },
  { name: "Trustpilot", url: "<profil adresi>", onAbout: true },
  // ...
]
export const SAME_AS = [
  ...Object.values(SITE.social),          // LinkedIn, Instagram, YouTube ...
  SITE.googleBusinessProfile.entity,      // https://www.google.com/search?kgmid=<KG_KIMLIGI>
  ...DIRECTORY_PROFILES.map((p) => p.url),
]
```

Kurallar:

- **Yalnız girişsiz açılan sayfalar** sameAs'e girer. Ziyaretçiyi giriş sayfasına yönlendiren profiller (bazı girişim veritabanları böyledir) listeye girmez.
- **Google İşletme Profili** için paylaşım bağlantısı (yönlendirme yapar) değil, bilgi grafiği kimliğiyle düz adres (`google.com/search?kgmid=...`) kullanılır. Paylaşım bağlantısı İletişim sayfasındaki adrese bağlanabilir.
- `onAbout: true` olanlar Hakkımızda'da "yazılım platformlarında" satırında bağlantıyla görünür. Bazı dizinler "doğrulanmış satıcı" işaretini sitenizde takip edilebilir bir bağlantı olduğu sürece verir ve düzenli kontrol eder: o bağlantıya `rel="nofollow"` vermeyin, kaldırırsanız işaret düşer.
- Profil adresi değişirse (bazı dizinler adres yapısını değiştirir ve eski adres 404 olur) listeyi güncelleyin; sameAs'te 404 profil bırakmayın.

### Wikidata

- Kayıtta Türkçe ve İngilizce ad ve açıklama, temel bilgiler (tür, resmi site, ülke, kuruluş tarihi, sosyal hesaplar) ve her bilgi için mümkünse bağımsız kaynak bulunsun.
- **Kişisel hesapla** açın: Wikimedia kurum adlı kullanıcı hesaplarını engeller.
- Kaydın adresini sameAs'e ekleyin.
- Bazı özellikler (ör. belirli sosyal ağ kimlikleri) kurallara takılıp eklenemeyebilir; eksikleri not edip zorlamayın.

### Dizin profilleri

| Dizin | Not |
|---|---|
| G2, Capterra, GetApp, Software Advice | Capterra, GetApp ve Software Advice aynı şirket ailesindendir; bir kez başvurunca üçü birlikte yayına girebilir. G2'de kategori seçimi sınırlıdır; en yakın kategoriyi dikkatle seçin. Yayına girmek yorum getirmez; yorumlar ayrı çaba ister. |
| SaaSHub | Ücretsiz inceleme kuyruğu uzun olabilir, ücretli hızlı inceleme seçeneği vardır. Doğrulama rozeti süreli olabilir; yenileme tarihini takvime yazın. Kullanıcı profili sameAs'e girmez, ürün sayfası girer. |
| Toolradar ve benzeri araç dizinleri | "Doğrulanmış satıcı" işareti sitenizden takip edilebilir bağlantı ister. Fiyat modelini doğru seçin: ücretsiz deneme ücretsiz plan değildir ("Freemium" seçmeyin). |
| Trustpilot | Ücretsiz planda şirket açıklaması düz metindir; HTML ücretli planda. Kimlik doğrulama ayrıca belge ister. |
| Crunchbase | Şirket profili; kuruluş ve ekip bilgisi tutarlı olmalı. |
| Google İşletme Profili | Doğrulandıktan sonra sameAs'e `kgmid` adresi. |

Dikkat: bazı dizinlerin "listelendiniz" e-postaları otomatik satış e-postası olabilir. Listelenmek için çoğu zaman satıcı portalına girip ürün bilgilerini doldurmanız gerekir; dizinde gerçekten göründüğünüzü tarayıcıda kontrol edin.

Profil kuralları:

- **Her yerde aynı tanım**, sitedeki onaylı iddialarla aynı. Sitede yazmayan şey (çalışma süresi yüzdesi, sertifika, altyapı sağlayıcısı adı, çelişkili sayılar) profile de yazılmaz.
- **Marka adı genel bir ifadeyse alan adıyla yazın** ("<MARKA> (<ALAN_ADI>)"). Motorlar benzer adlı ürünleri karıştırır.
- Dış profilleri ayda bir denetleyin: sosyal ağlardaki şirket açıklamaları ve dizin tanımları eskiyebilir, ürünün sunmadığı özellikleri yazabilir.

### Yorumlar

- Yalnız gerçek müşteriler yazar. **Çalışan, kurucu ya da şirket adresiyle yorum yazılmaz.** Platformlar şirket içinden yazılan yorumları tespit edip kaldırır; böyle bir yorum fark ederseniz kaldırılmasını siz isteyin.
- Müşteriye yorum metni yazılmaz; yalnız yol gösteren sorular verilir.
- Yorum daveti için müşteri listesi dış servise yüklenmez (KVKK, GDPR); davet bağlantısı şirketin kendi kanalından gönderilir.
- Sitedeki yapılandırılmış veride kendi topladığınız yorumla puan (`aggregateRating`) verilmez.

### Awesome listeleri

GitHub'daki "awesome-..." listeleri geliştirici odaklı ürünlerde hem bağlantı hem motor kaynağıdır. Liste seçerken şunları eleyin: birikmiş, cevapsız PR'ı çok olan listeler ve yalnız açık kaynak kabul eden listeler. PR açtıktan sonra birleşip birleşmediğini takip edin; birleşmeyen PR'ı tekrar tekrar açmayın.

Kural: PR açıklamasında şirketle bağınızı açıkça yazın; listenin katkı kurallarına uyun; aynı listeye tekrar tekrar PR açmayın.

### Wikipedia kuralı

- **2-3 bağımsız, editoryal haber çıkmadan madde açılmaz.** Açılacaksa "Madde oluşturma" (AfC) taslağıyla ve çıkar çatışması beyanıyla.
- **Sahte ya da ısmarlama "haber" asla.** Böyle bir istek gelirse reddedin; hem etik hem yasal risktir ve Wikipedia'da kalıcı olarak işaretlenmenize yol açar.
- Marka adlı kullanıcı hesabı kullanılmaz (reklam süzgecine takılır, kurallara aykırı).
- Meşru yollar: etiketli (ücretli olduğu belli) bülten dağıtımı, "en iyi araçlar" listelerine başvuru, kurucunun kendi adıyla makaleleri, özgün veri raporu ([8.9](#89-veri-ve-istatistik-sayfası)).

---

## 8.8 Soru → sayfa eşlemesi

Her hedef soruya **bir** sayfa. O sayfa soruyu ilk paragrafta ve SSS'de birebir cevaplar.

### Süreç

1. Soruları toplayın: satış ekibi, müşteri görüşmeleri, GSC'deki uzun soru biçimli sorgular, ölçüm sırasında motorların "ilgili sorular"ı.
2. Her soru için cevaplayan sayfayı seçin. Yoksa açın; varsa güçlendirin. Aynı soruya iki sayfa açmayın (yamyamlık; `07`, 7.11).
3. Sayfada:
   - Sorunun cevabı ilk paragrafta, tek cümleyle (motorlar bu cümleyi alıntılar).
   - SSS bölümünde sorunun **birebir metni** başlık olarak ve cevabı.
   - Somut bilgi: fiyat, süre, desteklenen kanal, kurulum adımları; tarihli.
   - Rakipler anılıyorsa yalnız rakibin kendi sitesindeki bilgiyle, kaynak ve kontrol tarihiyle, olumsuz iddia olmadan. Rakiplere bağlantı vermek zorunda değilsiniz.
4. `llms.txt`'nin "Sık sorulanlar" bölümüne aynı soruyu ve kısa cevabı ekleyin.
5. Ölçüm tablosundaki "cevaplaması gereken sayfa" sütununu güncelleyin.

### Örnek durumlar

| Soru türü | Durum | Yapılacak |
|---|---|---|
| "<Rakip 1> ve <rakip 2>'ye alternatifler" | Cevaplayan sayfa yok | Bir karşılaştırma merkezi ve rakip başına sayfa (gerekirse iki dilde); her firma için aynı ölçütler, bilgiler firmaların kendi sitelerinden, kontrol tarihiyle |
| "Küçük işletmeler için en iyi <kategori>" (yabancı dil) | Ayrı sayfa yok | O dilde hedef kitleye özel bir çözüm sayfası ve gerekiyorsa karşılaştırma sayfası |
| Sayfası olan ama anılmayan sorular | Sayfa var | Sorunun birebir metnini SSS'ye ve llms.txt'ye ekleyin; ilk paragrafı tek cümlelik cevapla başlatın |
| Motorun yanlış aktardığı fiyat sorusu | Motor yanlış aktarıyor | Kısa bilgiler kutusu + fiyat SSS'si ([8.4](#84-ölçümden-işe-yanlış-aktarımları-düzeltmek)) |

Yapılandırılmış veri: görünen SSS'si olan sayfalarda `FAQPage`. Karşılaştırma ve şablon sayfalarında SSS şemasını zorlamayın; içerik SSS biçiminde değilse kullanmayın.

---

## 8.9 Veri ve istatistik sayfası

Kaynak gösterilebilir rakamlar içeren sayfa, yapay zekâ cevaplarında ve haberlerde alıntılanır, doğal bağlantı kazanır.

### Örnek kurgu

- Sayfa: sektörünüzle ilgili bir ülke istatistikleri sayfası (ör. Türkiye'de telefon, internet ya da e-ticaret kullanımı), sitenin ana dilinde.
- Kaynak: **kamu verisi** (ör. BTK çeyreklik pazar raporları ve bültenleri, TÜİK hane halkı bilişim araştırmaları, İYS istatistikleri). Her rakamın yanında kaynağı ve dönemi; sayfada yöntem bölümü ve kaynak bağlantıları.
- **Kendi veriniz pazarı temsil etmiyorsa kullanmayın.** Örneğin kullanımınızın büyük kısmı birkaç müşteriden geliyorsa bu veriden "Türkiye'de ..." diye rakam çıkarmak yanıltıcıdır. Kendi veri mi kamu verisi mi kararını yazılı verin; yayını şirkette yetkili kişi onaylasın.
- Güncelleme takvimi sayfada ve kanıt defterinde: kaynağın bir sonraki yayını çıkınca (ör. BTK'nın yeni çeyrek bülteni) rakamlar ve tablolar güncellenir, "son güncelleme" tarihi değişir.
- İç bağlantı: ilgili rehberler ve blog yazıları, bağlam içi bir rakam cümlesiyle sayfaya bağlanır. Tuzak: bağlantı metninde bir ürün ya da kanal adı geçerse otomatik blog bağlantı kuralları onu başka bir sayfaya yönlendirebilir; veri sayfasına giden bağlantı metnini sayfanın kendi adıyla yazın.
- Başarı ölçütü (okuma 1 ay sonra): dizine girmesi, istatistik sorgularında gösterim, yapay zekâ ölçümünde kaynak olarak görünmesi.

### Kurallar

- Rakam uydurulmaz, tahmin "tahmin" diye yazılır.
- Kendi küçük veriniz bir pazarı temsil etmiyorsa pazar rakamı olarak kullanılmaz. Kullanılacaksa örneklem açıkça yazılır ("X müşterimizin Y işleminde") ve müşteriyi tanıtacak ayrıntı verilmez.
- Kaynak bağlantısı resmi yayına gider; aracı sitelere değil.
- Güncelleme tarihi hem sayfada hem site haritası `lastmod`'unda.

---

## 8.10 Bilerek yapılmayanlar

| Yapılmayan | Neden |
|---|---|
| Kendi yorumlarınızla `aggregateRating` | Google'ın kuralları kendi topladığınız yorumla puan şemasını desteklemiyor; sahte sinyal |
| Sahte ya da ısmarlama haber | Etik ve yasal risk; Wikipedia ve basın kuralları |
| Etiketsiz ücretli "en iyi" listesi yerleşimi | Yanıltıcı; yapılacaksa bütçe kararıyla ve ücretli olduğu belli şekilde |
| Kendi müşteri verisinden "sektör raporu" | Temsil etmiyor; müşteri verisi |
| Motorlara özel gizli metin | Yanıltıcı; arama motoru kurallarına aykırı |

---

## 8.11 Kontrol listesi

| # | İş |
|---|---|
| 1 | 12-20 hedef soru yazıldı, her birine cevaplayan sayfa atandı |
| 2 | Taban ölçümü yapıldı, rapor ve tablo kaydedildi; kanıt defterine satır |
| 3 | Haftalık ölçüm günü sabitlendi; motor ayarları ve kurallar ortak dosyada |
| 4 | `llms.txt` yayında; fiyat ve şirket bilgisi tek kaynaktan; hedef sorular birebir |
| 5 | robots.txt yapay zekâ botları kararı yazılı; Cloudflare yapay zekâ botu politikası robots.txt ile çelişmiyor |
| 6 | Google'da ve Bing'de `site:` sonuç veriyor |
| 7 | Wikidata kaydı; sameAs listesi tek kaynakta, yalnız girişsiz açılan profiller |
| 8 | Dizin profilleri aynı tanımla; Hakkımızda'dan takip edilebilir bağlantı |
| 9 | Yorum ilkeleri ekibe yazılı (çalışan yorumu yok, metin yazılmaz) |
| 10 | Bir veri sayfası (kamu verisi, kaynaklı, güncelleme takvimli) |
| 11 | Her ölçümde "yanlış aktarımlar" listesi işe dönüştürüldü |
