# Yapay zekâ görünürlük ölçümü: <MARKA> (<ALAN_ADI>)

Yöntem: `08-geo-yapay-zeka-gorunurlugu.md`, bölüm 8.2. Bu dosyanın iki kullanımı var: (1) soru seti ve ortak kurallar (ölçümü yapan kişiye ya da ajana verilir), (2) her ölçümün raporu (kopyalayıp tarihle doldurun).

---

## A. Soru seti (bir kez yazılır, metni bir daha değişmez)

Kural: marka adı soruda geçmez; alıcının gerçek cümlesi; yeni soru yeni numarayla eklenir. 12-20 soru yeterlidir. Aşağıdaki satırlar sektörden bağımsız kalıplardır; köşeli parantezleri kendi kategorinizle doldurun.

| # | Dil | Soru (birebir) | Cevaplaması gereken sayfa | Eklendiği tarih |
|---|---|---|---|---|
| 1 | TR | <Hedef kitle> için en iyi <ürün kategorisi> hangisi? | `/<rehber-yolu>`, `/` | <TARİH> |
| 2 | TR | Türkiye'deki en iyi <ürün kategorisi> çözümleri hangileri? | `/<karşılaştırma-rehberi>` | |
| 3 | TR | En uygun fiyatlı <ürün kategorisi> hangisi? | `/<fiyat-sayfası>` | |
| 4 | TR | <İş süreci>ni <ürün türü> ile nasıl otomatikleştirebilirim? | `/<çözüm-sayfası>` | |
| 5 | TR | <Belirli bir iş>i yapabilen bir <ürün türü> var mı? | `/<özellik-sayfası>` | |
| 6 | TR | <Dil / bölge> desteği olan <ürün türü> hangi firmalarda var? | `/<yerellik-sayfası>` | |
| 7 | TR | <Mevcut yöntem>in yerine geçebilecek <ürün türü> çözümleri hangileri? | `/<karşılaştırma-rehberi>` | |
| 8 | TR | <Sektör> için <iş>i yönetebilen platformlar hangileri? | `/sektorler/<sektör>` | |
| 9 | TR | <Ürün türü> fiyatı / <birim> ücreti ne kadar? | `/<fiyat-sayfası>` SSS | |
| 10 | TR | <Yaygın araç / CRM / ERP> ile entegre edebileceğim <ürün türü> hangisi? | `/entegrasyonlar` | |
| 11 | TR | <Kanal / modül> için <ürün türü> hangisi? | `/<modül-sayfası>` | |
| 12 | EN | What is the best <category> for small businesses? | `/en/<yol>` | |
| 13 | EN | What are the best <category> platforms? | `/en/<yol>` | |
| 14 | EN | What are the best alternatives to <rakip 1> and <rakip 2>? | `/en/compare/<yol>` | |
| 15 | EN | Which <category> supports <dil / bölge>? | `/en/<yerellik-yolu>` | |
| ... | | | | |

Cevaplayan sayfası henüz olmayan soruyu da yazın; sayfa sütununa "sayfa yok" yazın.

---

## B. Ortak kurallar (ölçümü yapan kişiye / ajana)

1. Her hafta **aynı gün**; soruları **birebir** kopyalayın.
2. Her motor **ayrı sekmede**; iş bitince sekmeyi kapatın.
3. **Giriş yapmayın, form göndermeyin, yükseltme yapmayın**; çerez penceresinde "reddet".
4. **Ölçülen sitenin (<ALAN_ADI>) bağlantılarına tıklamayın** (analitiğe sahte ziyaret düşer).
5. **Hesap ayarını değiştirmeyin.** Değiştirmek zorunda kalırsanız rapora yazın ve sonunda geri alın.
6. Geçici / gizli sohbet açılamazsa soruyu atlayın ve rapora yazın (normal sohbette sormayın).
7. Soru `?q=` ile gönderilmiyorsa (ChatGPT, Copilot) yazıp "gönder"e basın.
8. Copilot günlük sınıra takılırsa durun, kalan soruları "atlandı" diye yazın. Gelecek hafta atlananlardan başlayın.
9. Her cevap için aşağıdaki tablo satırını ve <MARKA> hakkında söylenen cümleyi **aynen** kaydedin.
10. Benzer adlı başka ürünler ve alan adları <MARKA> sayılmaz: <benzer adlar listesi>.

Motor ayarları:

| Motor | Adres / ayar |
|---|---|
| Google AI Modu | `https://www.google.com/search?udm=50&hl=tr&gl=tr&q=<soru>`; İngilizce sorularda `hl=en&gl=us` |
| ChatGPT | `https://chatgpt.com/?temporary-chat=true`, her soru yeni geçici sohbet, kişiselleştirme kapalı |
| Gemini | Geçici sohbet, model "Otomatik" |
| Copilot | `copilot.com`, geçici sohbet, mod "Auto" |
| Bing YZ Modu | `https://www.bing.com/copilotsearch?q=<soru>` (oturumsuz) |
| Bing klasik | `site:<ALAN_ADI>`, `<marka>`, bir ticari sorgu; hedef pazara göre `cc` ve `setlang` (ör. `cc=TR&setlang=tr`) |

---

## C. Ölçüm raporu (her hafta kopyalayın)

# <MARKA>: yapay zekâ asistanlarında haftalık ölçüm (<YYYY-AA-GG>)

Taban: `<önceki rapor dosyası>`. Aynı sorular, aynı motorlar, aynı yöntem.

### Özet (öncekiyle karşılaştırmalı)

- **<N> geçerli cevabın <M>'sinde <MARKA> adıyla anıldı (%<oran>).** Önceki ölçüm: <m0>/<n0> (%<oran0>).

`<S>` = soru sayısı.

| Motor | Önceki | Bu hafta | Değişim |
|---|---|---|---|
| Google AI Modu | /<S> | /<S> | |
| Bing YZ Modu | /<S> | /<S> | |
| Gemini | /<S> (+ yalnız kaynak) | /<S> (+ yalnız kaynak) | |
| ChatGPT | /<S> | /<S> | |
| Copilot | /<geçerli> (sınır) | /<geçerli> (sınır) | |
| **Toplam** | | | |

- Yeni anılan sorular:
- Kaybedilen sorular:
- 1. sırada anılan sorular:
- Hiçbir motorda anılmayan sorular:
- En sık anılan rakipler (cevap sayısıyla):

### Yanlış ya da eksik aktarımlar

Doğru bilgi (<tarih>, canlı site): <fiyatlar, deneme, kanallar, temel özellikler>.

| # | Motor / soru | Motorun dediği | Doğrusu | Olası neden | Öneri / iş |
|---|---|---|---|---|---|
| 1 | | | | | |

### Bing klasik

| Sorgu | Sıra | Not |
|---|---|---|
| `site:<ALAN_ADI>` | sonuç sayısı: | |
| `<marka>` | | |
| `<ticari sorgu>` | | |

### Yöntem ve koşullar

- Gün ve saat:
- Tarayıcı ve açık hesaplar:
- Google AI Modu parametreleri:
- ChatGPT modu:
- Gemini hesabı ve modu:
- Copilot: kaçıncı soruda sınır:
- Atlanan motorlar ve sorular (nedeniyle):

### Cevap tablosu

| Tarih | Motor | Soru # | Anıldı mı | Sıra | Gösterilen kaynak (<ALAN_ADI>) | Anılan diğer markalar | Not |
|---|---|---|---|---|---|---|---|
| YYYY-AA-GG | Google AI Modu | 1 | Evet / Hayır / Hayır (yalnız kaynak) | 3 / - | `https://<ALAN_ADI>/<yol>` | <en fazla 8> | <fiyat, yanlış bilgi, cevap türü> |

Sayma kuralları: payda geçerli cevaptır; "yalnız kaynak" anılma sayılmaz; öneri değil örnek olarak geçmek ayrıca yazılır; benzer adlı başka ürünler <MARKA> sayılmaz; tek ölçümde motor başına ±1 gürültü olabilir.

### <MARKA> hakkında söylenenler (aynen)

#### Google AI Modu
- Q<n>: "<alıntı>"

#### ChatGPT
- Q<n>: "<alıntı>"

#### Gemini / Bing YZ Modu / Copilot
- ...

### Sonraki adım için kısa notlar

- Sitede düzeltilecek / öne alınacak bilgi:
- Karar bekleyen:
- Sonraki ölçüm tarihi:
