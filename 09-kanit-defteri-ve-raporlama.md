# 09. Kanıt defteri ve raporlama

SEO ve GEO değişikliklerinin sonucu haftalar sonra görünür. Ölçütü önceden yazmazsanız, sonradan her rakamı "işe yaradı" diye okursunuz. Kanıt defteri bunu önler: her yayın ve deney için tek satır, ölçüt veriye bakmadan önce yazılır, okuma tarihinde sonuç doldurulur.

Defter, sitenin kod deposunda düz bir Markdown dosyası olarak tutulabilir (ör. `docs/seo-kanit-defteri.md`); böylece her değişiklikle aynı commit'te güncellenir. Şablonlar: `sablonlar/kanit-defteri-sablonu.md`, `sablonlar/haftalik-seo-raporu-sablonu.md`.

---

## İçindekiler

- [9.1 Defterin yapısı](#91-defterin-yapısı)
- [9.2 Bir satır nasıl yazılır](#92-bir-satır-nasıl-yazılır)
- [9.3 Okuma kuralları ve süreleri](#93-okuma-kuralları-ve-süreleri)
- [9.4 Okuma nasıl yapılır](#94-okuma-nasıl-yapılır)
- [9.5 Sonuç örnekleri](#95-sonuç-örnekleri)
- [9.6 90 gün ve 6 ay okumaları](#96-90-gün-ve-6-ay-okumaları)
- [9.7 Okuma takvimi](#97-okuma-takvimi)
- [9.8 Haftalık ve aylık rapor](#98-haftalık-ve-aylık-rapor)
- [9.9 Defter nerede durur, kim yazar](#99-defter-nerede-durur-kim-yazar)
- [9.10 Bir platforma ya da otomasyona taşırken](#910-bir-platforma-ya-da-otomasyona-taşırken)

---

## 9.1 Defterin yapısı

Önerilen defter beş bölümden oluşur:

| Bölüm | İçerik |
|---|---|
| Başlık notu | Defterin amacı; bağlı planlar (tarih ve dosya adıyla); veri kaynağı (`<GSC_MULKU>`, çekme betiği); dönüşüm notu: GA4'te hangi olayların hangi tarihten beri önemli etkinlik olduğu ("bu tarihten önce dönüşüm sayısı yok; kayıt karşılaştırmaları işaretlemenin ertesi gününden başlar") |
| Okuma kuralları | Değişiklik türüne göre başarı ve geri alma kuralları ([9.3](#93-okuma-kuralları-ve-süreleri)) |
| Taban | Planın başlangıcındaki site geneli rakamlar ve çekirdek sorgu tablosu (28 gün ve 90 gün gösterim / tık / sıra) |
| Yayınlar | Kayıtlar ne zaman canlıya çıktı: kayıt grubu, canlıya çıkış zamanı, sürüm (PR numarası, commit). **Okuma süresi kaydın tarihinden değil, canlıya çıktığı andan sayılır.** |
| Kayıtlar | Asıl tablo: Tarih, Değişiklik, Hipotez, Başarı ölçütü, Okuma, Sonuç |

Neden iki tablo: kayıt, değişikliğin PR'ıyla birlikte yazılır; canlıya çıkış bazen günler sonra olur (onay, deploy). "Yayınlar" tablosu okuma saatini doğru başlatır.

Şablonda (ve bir platforma taşınacak yapıda) aynı bilgi tek tabloda, ayrı sütunlarla tutulur: Tarih, Canlıya çıkış, Sürüm (PR/commit), Sayfalar, Değişiklik, Hipotez, Ölçüt, Taban değer, Okuma, Sonuç. Taban değeri ölçüt metninin içine gömmek yerine ayrı sütunda tutmak okumayı kolaylaştırır.

---

## 9.2 Bir satır nasıl yazılır

| Sütun | Ne yazılır | Örnek (kurgusal, kısaltılmış) |
|---|---|---|
| Tarih | Kaydın yazıldığı gün | 2027-03-02 |
| Canlıya çıkış | Gün ve mümkünse saat | 2027-03-02 |
| Sürüm | PR numarası, commit, ya da "blog servisi (CMS)" | Yazılar CMS'te; defter güncellemesi ayrı bir "yalnız belge" PR'ında |
| Sayfalar | Etkilenen adresler ya da desen | 20 yeni TR yazı (`/blog/...`) |
| Değişiklik | Ne yapıldı, neden bu sayfalar, bilerek yapılmayan | Hacim aracıyla seçilen, sitede sayfası olmayan 20 ticari sorgu için yazı; toplam aylık arama hacmi not edildi; birincil kaynaklar; rakip adı ve başka firma fiyatı yok |
| Hipotez | Hangi mekanizmayla hangi rakam değişecek | Bu sorgularda sayfa olmadığı için gösterim 0; yazılar dizine girince gösterim ve ilk 20'de yazı gelir |
| Ölçüt | Sayısal, tarihli, tek anlamlı; başarısızlık eşiği de | 28 günde 20 yazının en az 15'i dizinde, toplam en az 2.000 gösterim, en az 3 yazı ilk 20'de. Mevsimlik yazı yalnız sezon sonuna kadarki gösterimle okunur. |
| Taban | Ölçütteki rakamın bugünkü değeri ve kaynağı | 0 gösterim (sayfa yok); yayından 1 gün sonra 6/20 dizinde (URL denetimi) |
| Okuma | Tarih | Canlıya çıkış + 28 gün |
| Sonuç | Okumada doldurulur | (boş) |

Yazım kuralları:

- **Ölçüt veriye bakmadan önce yazılır, sonradan değiştirilmez.** Ölçüt ölçülemez çıkarsa bu sonuç sütununa yazılır ve yeni kayıt açılır.
- Ölçüt **rakam ve eşik** içerir: "sıra iyileşir" değil, "en iyi sıra 15'in önünde; hiçbiri 20'nin gerisinde değil".
- Başarısızlıkta ne yapılacağı da yazılır: "gösterim düşerse ilgili satır geri alınır", "30 gün sonra gösterim 0 ise kapatılır ya da birleştirilir".
- **Bilerek yapılmayan da kayda girer:** "ayrı sayfa açılmadı, mevcut yazı aynı sorguyu karşılıyor (yamyamlık)". Altı ay sonra "neden açmadık" sorusunun cevabı defterdedir.
- **Yalnız ölçüm olan kayıtlar** da girer, başına "(ölçüm; site değişmedi)" yazılır: toplu dizin taraması, haftalık yapay zekâ ölçümü. Bunlar sonraki kayıtların tabanı olur.
- Müşteri adı, kişisel veri, gizli bilgi yazılmaz (defter git'te ve ekipler arasında dolaşır).
- Rapor dosyası git dışındaysa yolu kayda yazılır.

---

## 9.3 Okuma kuralları ve süreleri

Önerilen kurallar (kendi sitenize göre eşikleri ayarlayın, ama planın başında yazın):

| Değişiklik türü | Okuma | Başarı | Geri alma / yeniden düşünme |
|---|---|---|---|
| Başlık paketi (title/H1) | 28 gün | Baş terimin en iyi sırası 15'in önünde | Sıra 20'nin gerisine düşer ve yerini sitenizin başka adresi almazsa paket toptan geri alınır |
| Yönlendirme (308 birleştirme) | 28 gün | Eski adresin taşıdığı sorgu kümesi hedef sayfada görünmeye başlar | 28 gün sonra o kümede gösterim 0 ise hedef yeniden düşünülür |
| Araç veya şablon sayfası | 15 gün | İlk sayfaya girer, tıklanma oranı %5'i geçer | 30 gün sonra gösterim 0 ise kapatılır ya da birleştirilir |
| Yeni yazı dalgası | 28 gün | Dizin oranı + toplam gösterim + ilk 20'deki yazı sayısı | Dizine girmeyenler birleştirme ya da yenileme adayı |
| Teknik düzeltme (Site Audit) | Yayından sonraki ilk tarama | Hedeflenen uyarı sayısı | |
| Yapay zekâ görünürlüğü | Haftalık ölçüm; ölçüt 28 günde | Belirli soruda anılma / doğru aktarım | |
| Veri sayfası | 1 ay | Dizine girme, istatistik sorgularında gösterim, yapay zekâda kaynak | |
| Rakip bilgisi içeren sayfa | 3 ay | (Okuma değil, yeniden kontrol) Rakip fiyat ve özelliklerinin güncelliği | |
| Dış fiyat tablosuna dayanan sayfa | Kaynağın bir sonraki değişiklik tarihinden önce | | |

**Tek değişken kuralı:** başlangıçta "aynı sayfada okuma tarihinden önce ikinci bir başlık veya H1 değişikliği yapılmaz" kuralını koymanız önerilir. Hız öncelikli olduğunda bu kural kaldırılabilir. Kaldırırsanız defterde kuralın altına tarihiyle not düşün: bundan sonra aynı sayfada art arda değişiklik olabilir, okumada etkiler tek tek ayrılamaz, kayıtlarda bu belirtilir. Kural değişikliğini kayda geçirmezseniz okumalar yanlış yorumlanır.

---

## 9.4 Okuma nasıl yapılır

1. **Kaydı açın, ölçütü yazıldığı gibi okuyun.** Okuma bu cümleye karşı yapılır, o günkü beklentiye karşı değil.
2. **Canlıya çıkış zamanını "Yayınlar"dan alın.** Okuma penceresi oradan başlar.
3. **Veriyi tabanla aynı yöntemle çekin:** aynı mülk, aynı filtre (ör. marka dışı = aynı dışlama ifadesi), aynı boyut, aynı pencere uzunluğu. Betik: `betikler/gsc-performans.mjs`.
4. **Pencereleri kurun:**
   - Sonrası: canlıya çıkışın ertesi günü → son kesin veri günü (bugünden 2-3 gün önce).
   - Öncesi: aynı gün sayısı, canlıya çıkıştan bir gün önce biten.
   - Gösterim ve tığı **gün başına** çevirin; sıra ve tıklanma oranını doğrudan karşılaştırın.
5. **Sayfa düzeyine inin.** Sorgu kümesinde gösterimi hangi adres alıyor? Asıl soru çoğu zaman "gösterim blog yazısından ticari sayfaya geçti mi"dir. Geçiş döneminde (yönlendirme sinyali birleşirken) sıra geçici düşebilir.
6. **Karışan etkenleri yazın:** aynı pencerede aynı sayfaya ya da site geneline çıkan başka kayıtlar ("Yayınlar" tablosundan), mevsim (yılbaşı yazısı), dizine giriş tarihi, veri gecikmesi. Tek değişken kuralı yoksa bunu sonuçta belirtin.
7. **Sonucu yazın:**
   - Durum: **Tuttu / Kısmen / Tutmadı / Erken** (veri yetersiz; yeni okuma tarihiyle).
   - Rakamlar: önce → sonra, pencereleriyle.
   - Bir cümle neden.
   - Karar: kalır / geri alınır / yeniden düşünülür / şu tarihte yeniden okunur.
8. Sonucu aynı PR'da (ya da bir sonraki belge PR'ında) deftere işleyin; haftalık rapora "okunan kayıtlar" olarak girer.

Örnek okuma tarifi (ticari sorgu kümesi için):

```
Sonrası  = canlıya çıkışın ertesi günü -> son kesin veri günü
Öncesi   = aynı gün sayısı, canlıya çıkıştan bir gün önce biten
Filtre   = sorgu "içerir": "<baş terim 1>", "<baş terim 2>", "<ticari kelime>", "<sektör kelimesi>"
Bakılan  = küme başına gösterim/gün, tık/gün, sıra, tıklanma oranı; kümede gösterim alan sayfalar
Asıl soru = gösterim alan sayfa blog yazısından ticari sayfaya geçti mi, tıklanma oranı arttı mı
Rapor    = önce sonuç (tuttu / tutmadı / erken), sonra önce/sonra tablosu, sonra bir sonraki adım
```

---

## 9.5 Sonuç örnekleri

Kurgusal ama tipik örnekler; amaç sonucun nasıl yazıldığını göstermek:

| Kayıt | Ölçüt | Sonuç |
|---|---|---|
| Teknik düzeltme paketi | Sonraki Site Audit taramasında geçersiz yapılandırılmış veri ≤ 10, ölü sitelere kırık bağlantı 0, tek iç bağlantılı yazı 0, sağlık ≥ %90 | **Tutmadı.** Hata ve geçersiz yapılandırılmış veri sayısı belirgin düştü ama eşiğin üstünde kaldı. Kalan hataların hepsi bilerek eklenmeyen puan şemasından; bu kalıcı. Kalanlar sayfa türü değiştirilerek bir sonraki kayıtta ele alındı. |
| İkinci teknik paket | Hreflang çakışması, uzun başlık, H1 = başlık, geçersiz yapılandırılmış veri 0; kırık dış bağlantı ≤ 10 (yalnız botlara 429/500 veren canlı siteler). Bilerek kalanlar ölçütte adıyla yazılı. | **Tuttu.** Sonraki taramada hata 0; dört uyarı türü 0. Kalan birkaç kırık dış bağlantı da botlara 403/429 veren ama gerçek tarayıcıda açılan sayfalara gidiyor; bunlar Semrush'ta gizlendi. |
| HTML hafifletme | Yerel ölçüm tabanı yazılı (toplam HTML boyutu ve metin oranı); sonraki taramada düşük metin/HTML uyarısı belirgin azalır | **Tuttu.** Uyarı ve sorunlu sayfa sayısı yaklaşık yarıya indi; canlıda örnek sayfalarda HTML boyutu düştü, metin oranı arttı. Önce ve sonra rakamları pencereleriyle yazıldı. |
| Fiyat aktarımı (yapay zekâ) | Fiyat sorusunda motorun cevabında paket fiyatı yer alır | **Tuttu.** Google AI Modu ve Bing YZ Modu cevabında paket fiyatı yer alıyor; en ucuz paket hâlâ anılmıyor (yeni bulgu, yeni kayıt açıldı). |

Okunmayı bekleyen tipik ölçütler:

- Dizin taraması: blog dizin oranı %X'ten en az %Y'ye, İngilizce blog %A'dan en az %B'ye; sabit sayfaların tamamı dizinde. Çıkmazsa dizinde olmayan yazılar için birleştirme ya da içerik yenileme kararı.
- Başlık deneyi: (1) İngilizce ana sayfa "dizine eklendi" olur ve belirli sorguların yurt dışı gösterimi bu sayfada görünür, bu kümede yurt dışı tıklanma oranı %2'yi geçer; (2) sıra 8'in önündeyken tıklanma oranı %2'yi geçer.
- Başlık paketi (ara okuma 14. günde, asıl okuma 28. günde): dört baş terimden en az ikisinin en iyi sırası 15'in önünde, hiçbiri 20'nin gerisinde değil.

---

## 9.6 90 gün ve 6 ay okumaları

Tek tek kayıtların üstünde, planın bütününü okuyan iki tarih vardır: planın başlangıcından **90 gün** ve **6 ay** sonra. Bu tarihleri plan yazılırken deftere yazın.

Okunan rakamlar planın başında yazılan tabanla aynıdır:

| Metrik | Taban (<plan başlangıcı>) | 90 gün | 6 ay |
|---|---|---|---|
| Marka dışı tık (28 gün) | | | |
| Marka dışı gösterim (28 gün) | | | |
| Marka dışı ortalama sıra | | | |
| İlk 10'daki sorgu payı | | | |
| Ticari sorgularda tık (28 gün) | | | |
| GA4 önemli etkinlik (28 gün) | | | |
| Yapay zekâ ölçümü (anılma / geçerli cevap) | | | |
| Semrush yapay zekâ görünürlük skoru | | | |
| Semrush Authority Score | | | |
| Bing `site:` sonuç sayısı | | | |

Taban değeri hiç ölçülmemiş ya da 0 olan bir metrik varsa (ör. önemli etkinlik henüz işaretlenmemişse) bunu açıkça yazın; okumada "0'dan artış" diye yanlış yorumlanmasın.

90 gün okumasında ayrıca:

- Hangi iş kolu (başlıklar, araç sayfaları, blog dalgaları, karşılaştırmalar, varlık sinyalleri) rakamların ne kadarını getirdi? Sayfa grubu bazında tık ve önemli etkinlik.
- Bekleyen büyük kararlar bu okumaya bağlanabilir (ör. yurt dışı pazara yatırım).
- Planın tahmini hedefi ("tahmin" diye yazılmış aralık, ör. "90 günde ayda X-Y ticari tık") gerçekleşenle yan yana yazılır.

6 ay okumasında plan ya yenilenir ya kapatılır; sonuç defterin başına özet olarak yazılır.

---

## 9.7 Okuma takvimi

Okuma tarihleri dağınık kalırsa kaçar. Defterin başında ya da ortak takvimde yaklaşan okumalar listesi tutun. Örnek biçim (göreli tarihlerle):

| Tarih | Ne okunur |
|---|---|
| Canlıya çıkış + 14 gün | Başlık paketi ara okuması |
| Her hafta aynı gün | Haftalık yapay zekâ ölçümü |
| Yıl değişiminden önce | Başlıkta yıl geçen sayfalar: içerik ve "son güncelleme" birlikte gözden geçirilir (yalnız başlıktaki yılı değiştirmek dürüst değildir) |
| Kaynağın yeni yayını çıkınca | Veri sayfası: yeni dönem kamu verisiyle güncelleme |
| Canlıya çıkış + 28 gün | Başlık, yönlendirme ve iç bağlantı kayıtları; teknik ve içerik paketleri; başlık deneyleri |
| Canlıya çıkış + 28 gün | Her blog dalgası ayrı satırda |
| Toplu tarama + 4 hafta | Dizin taraması hedefi |
| Yayın + 1 ay | Veri sayfası |
| Teknik paket + 8 hafta | Site Audit tekrarı ve ikinci teknik paket |
| Plan başlangıcı + 90 gün | Büyüme planı 90 gün okuması |
| Her 3 ayda bir | Rakip bilgisi içeren sayfaların yeniden kontrolü |
| Dış kaynağın değişiklik tarihinden önce | Dış fiyat tablosuna dayanan rehberin güncellenmesi |
| Plan başlangıcı + 6 ay | Büyüme planı 6 ay okuması |

Göreli tarihleri kayıt açılırken gerçek tarihe çevirip takvime yazın.

---

## 9.8 Haftalık ve aylık rapor

Şablon: `sablonlar/haftalik-seo-raporu-sablonu.md`.

### Biçim kuralları

- Türkçe, kısa. **Önce sonuç** (iyi / kötü / değişmedi, bir paragraf), sonra tablolar, sonra bir sonraki adım.
- Her rakamın yanında **pencere ve kaynak**: "GSC, 28 gün, <bitiş tarihi>'ne kadar". Tarihsiz rakam yazılmaz.
- Önceki raporla aynı pencere uzunluğu ve aynı filtreler. Değiştiyse yazın.
- Tek ölçümdeki küçük oynamayı (ör. yapay zekâ ölçümünde motor başına ±1) "gürültü olabilir" diye işaretleyin.
- Okunan kanıt defteri kayıtları ayrı bölümde, sonuçlarıyla.
- Karar gerektiren konular ayrı bölümde, seçenekleriyle; karar verilmeden yapılmış gibi yazılmaz.
- Müşteri adı ve kişisel veri yok.

### Haftalık rapor bölümleri

1. Özet (3-5 madde)
2. Google: marka dışı tık / gösterim / sıra, ticari sorgular, yeni çıkan ve kaybedilen sorgular
3. Dizin: yeni adreslerin durumu, kuyrukta kalan, gönderilen istekler
4. Bing: `site:` sonucu, marka sırası
5. Yapay zekâ ölçümü: motor bazında anılma, yanlış aktarımlar
6. Dönüşüm (GA4): kanal başına önemli etkinlik
7. Bu hafta yayınlananlar (kanıt defteri satırlarıyla)
8. Okunan kayıtlar ve sonuçları
9. Karar bekleyenler
10. Gelecek hafta

### Aylık rapora eklenenler

- Toplu dizin taraması (klasör ve dile göre oran)
- Semrush: Site Audit sağlık ve hata, Position Tracking'de çekirdek kelimeler
- Dış profiller ve yorumlar
- 90 gün hedefine göre ilerleme (taban tablosunun güncel sütunu)

---

## 9.9 Defter nerede durur, kim yazar

| Belge | Önerilen yer | Kim yazar |
|---|---|---|
| Kanıt defteri | Site deposunda `docs/seo-kanit-defteri.md`; her değişiklikle aynı PR'da ya da ayrı "yalnız belge" PR'ında | Değişikliği yapan (insan ya da ajan) |
| Yapay zekâ görünürlük defteri | Site deposunda ör. `docs/ai-gorunurluk-defteri.md`: soru seti, yöntem, her ölçümün özeti ve tablosu | Ölçümü yapan |
| Ayrıntılı ölçüm raporları | Git dışında, ekip klasöründe (tarihli dosya adıyla); defter dosya yoluna işaret eder | Ölçümü yapan |
| Planlar | Git dışında, tarihli; defterin başında adıyla anılır | Plan sahibi |
| Haftalık rapor | Ekip kanalında ya da paylaşılan belgede | SEO sorumlusu |

Ajanlarla çalışırken: ajan her canlıya çıkışta "Yayınlar"a satır ekler, okuma tarihi gelince kaydı okur ve sonucu yazar. Ölçütü ajan değil, işi isteyen kişi onaylar.

---

## 9.10 Bir platforma ya da otomasyona taşırken

Birden çok siteyi yönetiyorsanız defter bir SEO platformunda ya da kendi otomasyonunuzda site başına bir tablo olabilir. Çok siteli mimarinin bütünü (ölçüm ve kanıt defteri modülü dahil) için: [`11-cok-siteli-seo-platformu-mimarisi.md`](11-cok-siteli-seo-platformu-mimarisi.md). Tablo için öneri:

| Alan | Tür | Not |
|---|---|---|
| `site` | metin | Alan adı |
| `tarih` | tarih | Kaydın yazıldığı gün |
| `canliya_cikis` | tarih-saat | Okuma buradan sayılır |
| `surum` | metin | PR / commit / CMS |
| `sayfalar` | liste | Adresler ya da desenler |
| `tur` | seçim | başlık, yönlendirme, araç sayfası, yazı dalgası, teknik, yapay zekâ, veri sayfası, ölçüm |
| `degisiklik`, `hipotez` | metin | |
| `olcut` | metin | Veriden önce yazılır; kayıttan sonra düzenlenemez |
| `olcut_metrik` | yapılandırılmış | ör. `{kaynak: gsc, metrik: dizin_orani, filtre: "/blog/", esik: 0.70}`; otomatik okumaya izin verir |
| `taban_deger` | sayı + kaynak + tarih | |
| `okuma_tarihi` | tarih | Türüne göre varsayılan (28 / 15 gün) |
| `sonuc_durumu` | seçim | Tuttu / Kısmen / Tutmadı / Erken |
| `sonuc_metni`, `karar` | metin | |

Otomasyon fikirleri: okuma tarihinde hatırlatma; `olcut_metrik` yapılandırılmışsa GSC ve URL denetimi verisini o pencere için kendiliğinden çekip önce/sonra tablosunu hazırlamak; haftalık raporun "okunan kayıtlar" bölümünü bu tablodan üretmek.
