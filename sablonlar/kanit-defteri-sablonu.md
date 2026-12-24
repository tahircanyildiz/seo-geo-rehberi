# SEO kanıt defteri: <ALAN_ADI>

Her SEO / GEO değişikliği buraya tek satır olarak yazılır: tarih, canlıya çıkış, sürüm, sayfalar, değişiklik, hipotez, ölçüt, taban değer, okuma tarihi. **Ölçüt veriye bakmadan önce yazılır, sonradan değiştirilmez.** Okuma yapılınca "Sonuç" doldurulur. Yöntem: `09-kanit-defteri-ve-raporlama.md`.

- Plan: `<plan dosyası, tarihiyle>`
- Veri: Search Console `<GSC_MULKU>`; çekme betiği `betikler/gsc-performans.mjs`; dizin durumu `betikler/gsc-url-denetimi.mjs`.
- Dönüşüm: GA4 mülkü `<GA4_MULK_KIMLIGI>`. Önemli etkinlik olarak işaretli olaylar ve işaretlendiği tarih: `<olay_1>`, `<olay_2>`, ... (<TARİH>'ten beri). Bu tarihten önce dönüşüm sayısı yoktur; kayıt karşılaştırmaları <TARİH+1>'den başlar.
- Yapay zekâ ölçümü: `<ölçüm defteri / rapor klasörü>`.
- Müşteri adı, kişisel veri, gizli bilgi bu dosyaya yazılmaz.

---

## Okuma kuralları

| Değişiklik türü | Okuma | Başarı | Geri alma / yeniden düşünme |
|---|---|---|---|
| Başlık paketi (title / H1) | 28 gün | Baş terimin en iyi sırası <15>'in önünde | Sıra <20>'nin gerisine düşer ve yerini sitenin başka adresi almazsa paket geri alınır |
| Yönlendirme (308 birleştirme) | 28 gün | Eski adresin sorgu kümesi hedef sayfada görünür | 28 gün sonra kümede gösterim 0 ise hedef yeniden düşünülür |
| Araç / şablon sayfası | 15 gün | İlk sayfa, tıklanma oranı > %5 | 30 gün sonra gösterim 0 ise kapat ya da birleştir |
| Yazı dalgası | 28 gün | Dizin oranı + gösterim + ilk 20'deki yazı sayısı | Dizine girmeyenler birleştirme / yenileme adayı |
| Teknik düzeltme | Sonraki Site Audit taraması | Hedef uyarı sayısı | |
| Yapay zekâ görünürlüğü | Haftalık ölçüm, ölçüt 28 günde | Belirli soruda anılma / doğru aktarım | |
| Veri sayfası | 1 ay | Dizinde, istatistik sorgularında gösterim, yapay zekâda kaynak | |
| Rakip bilgisi içeren sayfa | 3 ayda bir | (Yeniden kontrol) bilgiler güncel | |

Tek değişken kuralı: <var / yok>. <Kaldırıldıysa tarihi ve etkisi: "aynı sayfada art arda değişiklik olabilir; okumada etkiler tek tek ayrılamaz.">

---

## Taban (veri <TARİH>'e kadar)

Site geneli, son 28 gün:

| Metrik | Değer | Kaynak |
|---|---|---|
| Marka dışı tık / gösterim / ortalama sıra | / / | GSC |
| İlk 10'daki sorgu payı | % | GSC |
| Ticari sorgular tık / gösterim | / | GSC, filtre: `<ifade>` |
| Marka tık / gösterim | / | GSC |
| Dizin oranı (klasör ve dile göre) | | URL denetimi, <tarih> |
| Önemli etkinlik (kanala göre) | | GA4 |
| Yapay zekâ ölçümü | <anılma>/<geçerli cevap> | <rapor> |
| Bing `site:` sonuç sayısı | | Bing |
| Site Audit sağlık / hata | % / | Semrush |

Çekirdek sorgular:

| Sorgu | 28 gün gösterim / tık | 28 gün sıra | 90 gün gösterim / tık | 90 gün sıra |
|---|---|---|---|---|
| <sorgu 1> | / | | / | |
| <sorgu 2> | / | | / | |

---

## Yaklaşan okumalar

| Tarih | Kayıt |
|---|---|
| <TARİH> | <kayıt kısa adı> |

---

## Kayıtlar

Okuma süresi kaydın tarihinden değil, **canlıya çıktığı andan** sayılır.

| Tarih | Canlıya çıkış | Sürüm | Sayfalar | Değişiklik | Hipotez | Ölçüt | Taban | Okuma | Sonuç |
|---|---|---|---|---|---|---|---|---|---|
| <YYYY-AA-GG> | <YYYY-AA-GG SS:DD> | PR <numara>, `<commit>` | `/<yol>`, `/<yol>` | <ne yapıldı; neden bu sayfalar; bilerek yapılmayan> | <hangi mekanizmayla hangi rakam değişecek> | <sayısal, tarihli, tek anlamlı; başarısızlık eşiği ve o durumda ne yapılacağı> | <ölçütteki rakamın bugünkü değeri ve kaynağı> | <YYYY-AA-GG> | |
| <YYYY-AA-GG> | - | - | - | (ölçüm; site değişmedi) <ne ölçüldü, sonuç özeti, veri dosyası> | <bu ölçüm hangi kararı besler> | <varsa sonraki ölçümde beklenen> | - | <sonraki ölçüm> | |

### Örnek doldurulmuş satır (kurgusal, kısaltılmış)

| Tarih | Canlıya çıkış | Sürüm | Sayfalar | Değişiklik | Hipotez | Ölçüt | Taban | Okuma | Sonuç |
|---|---|---|---|---|---|---|---|---|---|
| 2027-03-02 | 2027-03-02 | CMS; defter güncellemesi ayrı "yalnız belge" PR'ında | 20 yeni TR yazı `/blog/...` | Hacmi ölçülmüş, sitede sayfası olmayan 20 ticari sorgu için yazı (toplam aylık arama hacmi not edildi); birincil kaynaklar; rakip adı ve başka firma fiyatı yok; IndexNow gönderildi, adresler dizin kuyruğunun başında | Bu sorgularda sayfa yok, gösterim 0; yazılar dizine girince gösterim gelir, birkaçı ilk 20'ye girer | 28 günde 20 yazının en az 15'i dizinde, toplam en az 2.000 gösterim, en az 3 yazı ilk 20'de. Mevsimlik yazı yalnız sezon sonuna kadarki gösterimle okunur. Tutmazsa dizine girmeyenler birleştirme / yenileme adayı. | 0 gösterim; yayından 1 gün sonra 6/20 dizinde | 2027-03-30 | |

### Sonuç yazım biçimi

`<Tuttu | Kısmen | Tutmadı | Erken>. <Pencere: önce YYYY-AA-GG - YYYY-AA-GG, sonra YYYY-AA-GG - YYYY-AA-GG.> <Rakam önce → sonra.> <Bir cümle neden; karışan etkenler.> Karar: <kalır | geri alınır | yeniden düşünülür | YYYY-AA-GG'de yeniden okunur>.`
