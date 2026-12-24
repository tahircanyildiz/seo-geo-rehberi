# Dalga brifi: <DALGA_ADI> (<TARIH>)

> Şablon. `<...>` ile yazılan her yeri doldurun, örnek satırları silin. Bu dosya dalgayı yazan **bütün yazar ajanlara aynen** verilir; her ajana ayrıca kendi yazı listesi (bölüm 3'teki satırlar) verilir. Rehberde ilgili bölümler: 05 (bölüm 5, 8, 9, 11, 12) ve 06 (bölüm 7).

Site: `https://<ALAN_ADI>` · Dil: `<tr|en|...>` · Dalga klasörü: `<dalga-klasoru>/` · Yazı sayısı: `<N>` · Yayın planı: `<parti 1: tarih, parti 2: tarih>`

---

## 1. Kesin kurallar (her ajan önce bunu okur)

1. **Yayın YOK.** Taslak oluşturma (`olustur`), yayınlama (`yayinla`), görsel yükleme, IndexNow ve GSC işlerini **ana oturum** yapar. Yazar ajan bu komutları çalıştırmaz.
2. Yalnız `<dalga-klasoru>/<slug>/` altına yazılır. Günlük otomasyonun kuyruğuna (`drafts/`), sitenin kaynak koduna ve başka dalgaların klasörlerine yazılmaz.
3. Sitenin kaynak kodu (çapa kuralları, sayfa listesi, araç metinleri) yalnız **okunur**.
4. Yeni görselin canlı adresine (`https://<ALAN_ADI>/uploads/<dosya>.webp`) **istek atılmaz**. Yüklenmemiş adrese atılan istek CDN'de 404 olarak saatlerce önbelleğe girer.
5. Ürün hakkında yalnız `IDDIALAR.md`'de yazanlar yazılır. Orada olmayan özellik, rakam, oran, sertifika, sunucu konumu, model/sağlayıcı adı, müşteri adı yazılmaz.
6. Her olgu birincil kaynakta doğrulanır ve `sources.md`'ye yazılır. Doğrulanamayan olgu yazıya girmez; `SUMMARY.md`'nin "emin olamadıklarım" bölümüne yazılır.
7. Yaşanmamış deneyim yazılmaz ("müşterilerimizde gördük", "test ettiğimizde" gibi).
8. Uzun tire kullanılmaz; düz tire ya da virgül kullanılır.

---

## 2. Dalganın amacı ve hipotezi

| Alan | Değer |
|---|---|
| Amaç | `<ör. "X" kümesindeki talebi /cozumler/x sayfasına taşımak>` |
| Hipotez | `<ör. 20 yazı yayımlanınca 28 gün içinde kümedeki marka dışı gösterim ve /cozumler/x'e blogdan giriş artar>` |
| Başarı ölçütü | `<ör. GSC'de kümede gösterim ≥ N/gün; en az 5 yazı ilk 20'de; ticari sayfaya blogdan tık>` |
| Okuma tarihi | `<yayından 28 gün sonra>` |
| Kanıt defteri satırı | `<docs/seo-kanit-defteri.md içindeki satırın başlığı>` |

Bu bölüm **veriye bakmadan önce** doldurulur ve kanıt defterine aynen geçer (09).

---

## 3. Yazı listesi

Kelime araştırmasının sonucu `KELIMELER.md`'dedir. Burada yalnız yazılacaklar vardır.

| # | Slug | Hedef sorgu (ana kelime) | Hacim / KD | Niyet | Sayfa tipi | Yan kelimeler | Yazar ajan |
|---|---|---|---|---|---|---|---|
| 1 | `<slug-1>` | `<ana kelime>` | `<hacim> / <KD>` | `<ticari araştırma / bilgi / işlem>` | `<rehber yazı / karşılaştırma / sektör yazısı / maliyet yazısı>` | `<yan 1>, <yan 2>, <yan 3>` | Y1 |
| 2 | `<slug-2>` | `<ana kelime>` | `<hacim> / <KD>` | `<...>` | `<...>` | `<...>` | Y1 |
| 3 | `<slug-3>` | `<ana kelime>` | `<hacim> / <KD>` | `<...>` | `<...>` | `<...>` | Y2 |

Kurallar:

- Slug Türkçe karaktersiz, küçük harf, tireli, en fazla 80 karakter; ana kelimeye yakın (gereksiz "rehberi", "nedir" eklemeyin).
- Hacim kaynağı ve tarihi `KELIMELER.md`'de yazar. Hacim yoksa `-` yazın, uydurmayın.
- Niyet ticari değilse yazının neden bu dalgada olduğu "açı" satırında açıklanır.

### 3.1 Her yazının tek satırlık brifi

Biçim: `slug | ana kelime (hacim) | yan kelimeler | açı | zorunlu linkler | kaynak ipuçları | etiketler`

```text
<slug-1> | <ana kelime> (<hacim>) | <yan 1>, <yan 2> | <kardeş yazılardan farkı, ör. "fiyat değil seçim kriterleri ağırlıklı; teknik servis yazısının yapısını kopyalama"> | /cozumler/<x> ("<çapa>"), /sektorler/<y> ("<çapa>") | <kurum adı ya da resmî sayfa ipucu> | <etiket1>, <etiket2>, <etiket3>
<slug-2> | ...
```

### 3.2 Mevcut sayfalarla çakışma notları

Brif yazılırken check-overlap'in vereceği uyarılar önceden çözülür:

| Yazı | Yakın mevcut sayfa | Karar |
|---|---|---|
| `<slug-1>` | `/blog/<mevcut-yazi>` | `<ör. mevcut yazı uygulama özelliklerini anlatıyor; burada ekip kullanımı. Ona bir link ver.>` |
| `<slug-2>` | `/cozumler/<x>` | `<ör. ticari sayfanın sorgusuna girme; ana kelimeyi "<x> nasıl seçilir" yap.>` |

Bilinçli istisna (benzer slug'a rağmen yayın) olacaksa gerekçesi burada ve yazının `SUMMARY.md`'sinde yazar.

---

## 4. Sayfa tipi ve niyet kuralları

| Sayfa tipi | Ne zaman | Yapı vurgusu |
|---|---|---|
| Rehber yazı | "nasıl", "nedir", "ne işe yarar" + ticari alt niyet | tanım → adımlar → kontrol listesi → ürün bölümü |
| Seçim / karşılaştırma yazısı | "en iyi", "program", "yazılım", "uygulama" | seçim kriterleri tablosu → senaryolar → kontrol listesi |
| Maliyet yazısı | "fiyat", "ücret", "maliyet" | maliyet kalemleri tablosu (rakam yalnız kaynaklı) → hesaplama örneği (varsayımlar açık) |
| Sektör yazısı | "<sektör> + <iş>" | sektörün gerçek iş akışı → sık sorunlar → sektör sayfasına link |

- Sorgu ticari sayfanın sorgusuysa (ör. `<korunan sorgu>`) **yazı yazılmaz**; ticari sayfaya link verilir. Korunan sorgular `KONULAR.md`'dedir.
- Başlık arama niyetine doğrudan cevap verir; tıklama tuzağı yok.

---

## 5. Zorunlu iç linkler

- Her yazıda **en az 2 ticari sayfaya** link (`TICARI_YOLLAR`: `<ör. /cozumler, /sektorler, /moduller, /rehber, /fiyatlandirma>`).
- Linkler 3.1'deki satırda yazan sayfalara verilir. Ek link verilecekse yalnız `SAYFALAR.md`'deki sayfalara.
- **Çapa kuralı:** çapa metni hedef sayfanın konusunu söyler ("<x> için <ürün türü>"); "tıklayın", "buradan" yok. Aynı çapa iki farklı sayfaya gitmez.
- Link verilmeyecek sayfalar (`YASAK_YOLLAR` ve `SAYFALAR.md`'de `weak` işaretliler): `<ör. /iletisim, /gizlilik, /kariyer>`.
- Varsayılan dildeki yazıda iç adreslerde dil öneki olmaz (`/cozumler/x`, `/tr/cozumler/x` değil). Diğer dillerde önek zorunludur (`/en/...`).
- Dalgadaki kardeş yazılara link verilebilir; yayın sırası belli değilse kardeş linkler link denetiminde `--atla <slug>` ile geçilir ve yayından sonra canlı doğrulamada kontrol edilir.
- Tek harekete geçirme: SSS'den önce **tek cümle, tek link**, yazının talep sayfasına. Kayıt butonu, "ücretsiz deneyin" kutusu eklenmez (site yazı sonuna kendi CTA bölümünü koyuyorsa; rehber 05, bölüm 11.3).

---

## 6. Yasaklı iddialar ve yazılmayacaklar

Genel liste `IDDIALAR.md`'dedir. Bu dalgaya özel ekler:

| Yazılmaz | Neden | Yerine |
|---|---|---|
| `<ör. "gerçek zamanlı analiz">` | `<analiz gün sonunda yapılıyor>` | `<"gün sonunda rapor">` |
| `<ör. bu dalganın sektöründe yasal tavsiye>` | `<yetki yok>` | `<"bir uzmana danışın" + resmî kaynak>` |
| Ürün için oran, yüzde, tasarruf rakamı | kaynaksız | çıkarın |
| Rakip adı ve rakip fiyatı | `IDDIALAR.md` rakip kuralı | genel ifade ("bazı sağlayıcılar") |

**Fiyat kuralı:** `<ör. Ürün fiyatı yazılmaz; "fiyatlandırma sayfasında güncel paketler" denir ve /fiyatlandirma'ya link verilir. Pazar fiyatı yazılacaksa kaynağı ve tarihi verilir, aralık olarak yazılır.>`

Marka adı yazıda en fazla 8 cümlede geçer; yazı tanıtım yazısına dönmez. Markadan söz eden cümleler `marka-cumleleri.md`'ye düşer ve insan yalnız bu listeyi okur.

---

## 7. Kaynak kuralları

- Her yazıda en az 3 kaynak; mümkünse en az 2'si birincil (mevzuat metni, Resmî Gazete, kurumun kendi duyurusu, resmî istatistik, platformun kendi yardım/değişiklik sayfası).
- Haber siteleri, bloglar, rakip siteleri kaynak olarak gösterilmez; yalnız konu bulmak için okunur.
- Madde numarası, yürürlük tarihi, rakam yazılacaksa metin **açılıp görülür**; ilk bulunan sonuç yanlış metne gidebilir.
- Her olgu `sources.md`'de: olgu, birincil kaynak adresi, kaynakta görülen ifade, kaynağın tarihi.
- Metinde her kaynak `<sup>N</sup>` ile atıflanır; kaynakçadaki her madde en az bir kez atıflanır.
- Link verilmeyecek dış alan adları: `<ör. rakip alan adları, kısaltılmış link servisleri, oturum isteyen sayfalar>`.
- Dış linkler `target="_blank" rel="noopener"`.

---

## 8. Yapı ve uzunluk

- **Uzunluk:** `<1.600-2.200>` kelime (içindekiler ve kaynakça hariç). Denetim aralığı: `--en-az <1550> --en-cok <2600>`.
- Gövde iskeleti ve zorunlu `post-*` bölümleri (önek sitenizin `SINIF_ONEKI` değeri): 05, bölüm 11.1. Gövdede `h1` ve `<script>` yok.
- İçerikteki her h2/h3'te küçük harfli `id`; içindekiler linkleri var olan bir `id`'ye gider.
- En az 1 tablo, en az 2 `post-inline-faq`, 1 kontrol listesi, 4-5 soruluk SSS, tarihli bilgilendirme notu.
- Ana kelime başlıkta, `metaTitle`'da, ilk paragrafta (kalın ilk cümlede) ve en az bir h2'de doğal geçer. Doldurma yok.
- Bölüm sırası (kalıcı yazı): kalın giriş → içindekiler → kısa cevap/tanım → adım adım / seçim kriterleri → örnekler veya karşılaştırma tablosu → kontrol listesi → "Bu iş <ürün türü> ile nasıl kolaylaşır?" (150-250 kelime, yalnız `IDDIALAR.md`) → tek cümlelik harekete geçirme → SSS → kaynakça → bilgilendirme notu.

`meta.json` sınırları: `title` ≤ 95, `metaTitle` ≤ 60, `metaDescription` 120-160, `excerpt` 1-2 cümle, `tags` 3-5 (sitenin "İlgili çözüm" kutusunu etiketler belirler), `keywords` 6-10, `slot` = yayın günü.

Örnek yerine kişi adı gerekiyorsa yalnız sitenin sabit kurgu adları kullanılır: `<KURGU_AD_1>`, `<KURGU_AD_2>`, `<KURGU_AD_3>`. Başka ad uydurulmaz.

---

## 9. Görsel planı

- Her yazıda **3 fotoğraf**: 1 kapak + gövdede 2. Hepsi 1600×900, `.webp`.
- Dosya adları: `<slug>-kapak.webp`, `<slug>-1.webp`, `<slug>-2.webp`; gövdede `src="https://<ALAN_ADI>/uploads/<dosya>"`, `width="1600" height="900"`, anlamlı `alt` ve kısa `figcaption`.
- Sahne yazının konusuna **doğrudan** uyar (ör. tezgâhta arıza kaydı alan teknisyen). Robot, beyin, devre kartı, hologram yok.
- Kişiler varsa sitenin iki marka yüzüyle üretilir (`"the man"`, `"the woman"`); referans dosyaları yalnız üretimi yapan makinede durur, ajana verilmez.
- **Kapakta logo zorunlu**; gövdede en az birinde, doğal duruyorsa. Logonun konacağı nesne sahnede açıkça bulunur (kupa, kapalı defter, laptop kapağı, telefonun arka kapağı).
- Görselde okunur yazı, tabela, marka adı yok; ekranlar bulanık ya da karanlık.
- Ajan her görsel için plan satırı yazar (`sablonlar/gorsel-plani-ornek.json` biçimi). Üretimi `<ajan | ana oturum>` yapar:

```bash
GEMINI_API_KEY=... node betikler/gemini-gorsel.mjs --plan <dalga-klasoru>/gorsel-plani.json \
  --cikti-kok <dalga-klasoru> --yuz "the man=<ERKEK_YUZ_DOSYASI>" --yuz "the woman=<KADIN_YUZ_DOSYASI>" \
  --yalniz-yuz "the woman" --logo-dosyasi <LOGO_PNG> --esz 5
```

- Üretimden sonra her `.png` kopyası **açılıp bakılır**: yazı/harf, bozuk el/yüz, logo yönü, yanlış nesne. Bozuksa aynı satır `--yalniz <ad>` ile yeniden üretilir.

---

## 10. Denetimler (yazar ajan teslimden önce çalıştırır)

```bash
node betikler/blog-api-istemcisi.mjs denetle <dalga-klasoru>/<slug> --en-az <1550> --en-cok <2600>
node betikler/check-claims.mjs <dalga-klasoru>/<slug> --kurallar IDDIALAR.md
node betikler/check-overlap.mjs <dalga-klasoru>/<slug> --kurallar KONULAR.md --sayfalar SAYFALAR.md \
  [--yonlendirmeler blog-redirects.json] [--kutular kutular.json]
node betikler/canli-dogrulama.mjs --yerel <dalga-klasoru>/<slug> --atla <kardes-slug-1> --atla <kardes-slug-2>
```

Hepsi çıkış kodu 0 ile bitmeden yazı teslim edilmez. Bilinçli istisna (ör. benzer slug) varsa gerekçe `SUMMARY.md`'ye yazılır.

---

## 11. Teslim

Her yazı için `<dalga-klasoru>/<slug>/`:

| Dosya | İçerik |
|---|---|
| `post.html` | gövde |
| `meta.json` | 05, bölüm 11.2 |
| `images/` | 3 `.webp` (+ kontrol için `.png`) |
| `sources.md` | olgu · kaynak adresi · kaynaktaki ifade · tarih |
| `marka-cumleleri.md` | check-claims çıktısı |
| `SUMMARY.md` | aşağıdaki başlıklar |

`SUMMARY.md` başlıkları: başlık · slug · kelime sayısı · ana kelime · iç linkler ve çapaları · çapa denetimi sonucu · kaynaklar · **emin olamadıklarım** · görsel sahneleri ve logonun yeri · denetim sonuçları · bilinçli istisnalar.

Ajanın son mesajı: her yazı için slug, başlık, kelime sayısı, iç linkler, denetim sonuçları, insanın yayından önce bakması gereken yerler. Uzun açıklama yok.
