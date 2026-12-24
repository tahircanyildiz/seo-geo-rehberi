# KONULAR.md: <ALAN_ADI> blog konu kuralları

> Şablon. Site başına bir tane tutulur. Günlük otomasyon her konu seçiminde, dalga planlayan kişi her brifte buna bakar. `<...>` yerlerini doldurun. Rehberde: 05, bölüm 6 ve 10; 06, bölüm 6.
>
> Örnekler **uydurmadır**: rehberin örnek ürünü olan küçük işletmelere yönelik bir ön muhasebe ve e-fatura yazılımına göre yazılmıştır. Kendi ürününüzün alanına göre değiştirin.
>
> En alttaki iki blok (`text korunan-sorgular` ve `text haber-kancalari`) `betikler/check-overlap.mjs` tarafından okunur. Blok adlarını değiştirmeyin.

Son güncelleme: `<YYYY-MM-DD>`

---

## 1. Okur ve konu ilgi şartı

**Okur:** `<ör. Türkiye'de fatura kesen ve tahsilat takip eden küçük ve orta ölçekli işletmelerin sahipleri ve muhasebe sorumluları>`.

Bir konu yalnız şu sorunun cevabı **evet** ise yazılır:

> `<ör. "Bu gelişme, bir işletmenin fatura kesme, kayıt tutma ya da tahsilat biçimini doğrudan değiştiriyor mu?">`

Gelişmenin **kendisi** ürünün işiyle ilgili alanlardan birinde olmalı; yazının bir bölümünde bağlanabiliyor olması yetmez. Alanlar: `<ör. (1) faturalama ve e-belge, (2) vergi ve kayıt tutma mevzuatı, (3) tahsilat ve nakit yönetimi>`.

Örnekler:

| Konu | Karar | Neden |
|---|---|---|
| `<ör. e-fatura zorunluluk sınırında değişiklik>` | Yaz | İşletmenin fatura kesme biçimini doğrudan değiştirir |
| `<ör. e-belge saklama süresinde değişiklik>` | Yaz | Kayıt tutma yükümlülüğünü değiştirir |
| `<ör. genel bir taksitli satış düzenlemesi>` | Yazma | Ürünün işine dokunmuyor; yalnız dolaylı bağlanabilir |
| `<ör. bir sektörün kendi ürün etiketleme kuralı>` | Yazma | Faturalama ve kayıtla ilgisi yok |

Alakasız konu yerine gün atlanır; ajan nedenini `SUMMARY.md`'ye yazar. Her taslağın özetinde tek cümlelik "ilgi gerekçesi" zorunludur (yazılamıyorsa konu alakasızdır).

---

## 2. Yazılmayacaklar

Örnek liste; kendi alanınıza göre değiştirin:

- Genel tüketici ve ticaret hukuku haberleri (faturalama ve kayıt tutmaya dokunmuyorsa).
- Yalnız bireyleri ilgilendiren, işletmeye dokunmayan vergi ve harç haberleri.
- Bir sektörün kendi ürün düzenlemesi.
- Genel bilişim, donanım, kripto haberleri.
- Şirket haberleri, yatırım ve birleşme haberleri.
- Ticari sayfaların sorgusuna giren konular (bölüm 7'deki korunan sorgular).
- `<siteye özel ekler>`

---

## 3. Kategoriler ve haftalık dağılım

| Kategori | Haftada | Örnek konu |
|---|---|---|
| `<ör. e-belge>` | `<2>` | `<...>` |
| `<ör. vergi ve mevzuat>` | `<2>` | `<...>` |
| `<ör. tahsilat ve nakit akışı>` | `<2>` | `<...>` |
| `<ör. işletme yönetimi>` | `<1>` | `<...>` |

Günlük otomasyon kullanıyorsanız kategori adlarını kısa ad olarak yazın (ör. `e-belge`, `vergi-ve-mevzuat`) ve `ayarlar.env` içindeki `KATEGORI_KOTALARI` ile aynı tutun; ajan `meta.json`'daki `category` alanına bu adı yazar.

Haftalık sayı **takvime göre** sayılır: yayın gününden önceki 7 günde yayımlananlar. "Son 7 yazı"ya göre saymayın; tek günde birkaç yazı çıktığında ya da yayın atlanan günlerde kategori kilitlenir ve hiçbir konu seçilemez (06, bölüm 6.7).

---

## 4. Konu seçme kuralları

1. **Tazelik:** son 7 gündeki gelişme; yoksa 14 gün; en fazla 30 gün.
2. **Ülke etkisi:** `<ör. Türkiye'deki işletmeyi etkilemeyen yabancı gelişme yazılmaz; AB/ABD gelişmesi ancak Türkiye'deki işletmeye etkisi açıkça yazılabiliyorsa>`.
3. **Birincil kaynak:** gelişmenin kurumun ya da platformun kendi sayfasında görülmesi şart (bölüm 5). Yalnız haber sitesinde olan konu yazılmaz.
4. **Tekrar yok:** aynı gelişme daha önce yazıldıysa yalnız yeni bir aşama varsa (yürürlük, uygulama tarihi, ilk ceza) yazılır; eski yazıya link verilir.
5. **Ticari sayfalarla yarışma yok:** ana kelime korunan bir sorguysa ya da onu içeriyorsa yazının bir haber kancası olmalı (bölüm 7).
6. **Sezon kancası** (bayram, yılbaşı, kampanya dönemi, beyanname dönemi) yalnız resmî veri ya da resmî duyuru varsa kullanılır.
7. **Kategori istisnası:** izinli kategoride uygun konu yoksa son 2 yazının kategorisi dışındaki bir kategoriden seçilebilir; ilgi şartı aynen geçerlidir.
8. Seçilen konu tarih, kategori, kaynak ve slug ile kaydedilir. Günlük otomasyonda ([otomasyon/gunluk-blog/](../otomasyon/gunluk-blog/)) bu kayıt taslak klasöründeki `meta.json`'dur; ayrı bir konu kaydı gerekmez.

---

## 5. Birincil kaynaklar

| Tür | Kaynak | Ne için |
|---|---|---|
| Mevzuat | `<ör. mevzuat bilgi sistemi, Resmî Gazete>` | kanun, yönetmelik, tebliğ metni ve yürürlük tarihi |
| Düzenleyici kurum | `<ör. gelir idaresi, kişisel veri, rekabet, tüketici kurumları>` | kurul kararları, duyurular |
| İstatistik | `<ör. ulusal istatistik kurumu, sektör düzenleyicisinin raporu>` | rakamlar |
| AB / ABD | `<ör. AB resmî gazetesi, ilgili federal kurum>` | sınır ötesi etkisi olan kurallar |
| Platformlar | `<ör. ödeme ve banka platformlarının geliştirici değişiklik kayıtları, yardım merkezleri>` | ücret, politika, API değişiklikleri |

Kurallar:

- Madde numarası, yürürlük tarihi ve rakam yazılacaksa metin açılıp görülür.
- Her olgu taslağın `sources.md` dosyasına yazılır: olgu, adres, kaynaktaki ifade, kaynağın tarihi.

---

## 6. Ton ve sınırlar

- Okur avukat ya da mali müşavir değil işletme sahibidir: ne değişti, kimi etkiliyor, ne yapmalı.
- Hukuki ya da mali tavsiye verilmez; "uzmanınıza danışın" + resmî kaynak.
- Ürün yalnız `IDDIALAR.md`'deki ifadelerle anılır; haber yazısında ürün bölümü kısa tutulur ya da hiç yazılmaz.

---

## 7. Makine blokları (check-overlap okur)

### 7.1 Korunan sorgular

Ticari sayfaların sorgusu. Her satıra bir sorgu; `#` ile başlayan satır açıklamadır. Karşılaştırma Türkçe karakterler sadeleştirilerek yapılır (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).

- Yazının ana kelimesi bir korunan sorguyla **aynıysa**: durdurur.
- Ana kelime korunan sorguyu **içeriyorsa** ve yazıda haber kancası (7.2) **yoksa**: durdurur.

```text korunan-sorgular
# <ticari sayfa adresi> sayfasının sorguları
<ör. ön muhasebe programı>
<ör. on muhasebe yazilimi>
<ör. e-fatura programı>
# <başka ticari sayfa>
<ör. stok takip programı>
<ör. cari hesap takibi>
```

### 7.2 Haber kancaları

Ana kelime korunan bir sorguyu içerdiğinde yazıyı "haber/güncel gelişme" yapan işaretler. Her satır bir düzenli ifade parçasıdır; satırlar `|` ile birleştirilir, büyük/küçük harf duyarsızdır. Hem ana kelimede hem başlıkta hem slug'da aranır; Türkçe karakterli ve sadeleştirilmiş biçim ikisi de denenir.

```text haber-kancalari
20\d\d
ocak|şubat|subat|mart|nisan|mayıs|mayis|haziran|temmuz|ağustos|agustos|eylül|eylul|ekim|kasım|kasim|aralık|aralik
yönetmelik|yonetmelik|kanun|tebliğ|teblig|genelge|kurul kararı|kurul karari
<ör. düzenleyici kurum kısaltmaları>
<ör. platform adları>
rapor|istatistik|araştırma|arastirma
sezon|bayram|yılbaşı|yilbasi|kampanya dönemi
```
