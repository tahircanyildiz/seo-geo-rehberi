# SAYFALAR.md: <ALAN_ADI> blogunda bağlantı verilecek site sayfaları

> Şablon. Site başına bir tane tutulur. Yazar ajanlar (dalga yazarları ve günlük otomasyon) iç bağlantıları bu dosyadan seçer; çapa metni uydurmaz. `<...>` yerlerini doldurun. Rehberde: 05, bölüm 7.
>
> Örnekler **uydurmadır**: rehberin örnek ürünü olan küçük işletmelere yönelik bir ön muhasebe ve e-fatura yazılımına göre yazılmıştır. Kendi sayfalarınızla değiştirin.
>
> En alttaki `text site-sayfalari` bloğu `betikler/check-overlap.mjs --sayfalar SAYFALAR.md` tarafından okunur (yeni yazının slug'ı bir site sayfasına fazla benziyorsa uyarır). Blok adını değiştirmeyin.

Son güncelleme: `<YYYY-MM-DD>`

---

## 1. Genel kural

- Her yazı 2-4 site sayfasına (en az 2'si ticari sayfa: ürün, çözüm, sektör, fiyat) ve uygunsa 1-2 eski yazıya bağlantı verir.
- Site içi bağlantılar kök yoldan yazılır (`/cozumler/e-fatura`); alan adı yazılmaz. Varsayılan dildeki yazıda dil öneki olmaz; diğer dillerde `/<dil>/...` kullanılır.
- "Daha fazla bilgi", "buraya tıklayın", "incele" gibi genel çapalar kullanılmaz. Çapa, hedef sayfanın konusunu anlatır.
- Aynı sayfaya bir yazıda en fazla bir bağlantı verilir.
- Fiyat sayfasına yalnız yazının sonundaki tek harekete geçirme cümlesinde bağlantı verilir.

## 2. Çapa metni kuralı

Çapada geçen ifade, bağlantının gideceği sayfayı belirler. Daha özel ifade önce yazılır (ör. "e-fatura iptali" kuralı "e-fatura" kuralından önce).

| Çapada geçen ifade | Gideceği sayfa |
|---|---|
| `<ör. e-fatura iptali, fatura iptal>` | `<ör. /rehber/e-fatura-iptali>` |
| `<ör. e-fatura, elektronik fatura>` | `<ör. /cozumler/e-fatura>` |
| `<ör. stok takibi, stok programı>` | `<ör. /cozumler/stok-takibi>` |
| `<ör. restoran, kafe>` | `<ör. /sektorler/restoran>` |
| `<ör. fiyat, paket>` | `<ör. /fiyatlandirma>` (yalnız harekete geçirme cümlesinde) |

## 3. Sayfalar ve ne zaman bağlantı verilir

| Sayfa | Ne anlatıyor | Hangi yazılarda |
|---|---|---|
| `<ör. /cozumler/e-fatura>` | `<ör. E-fatura kesme, gönderme, iptal>` | `<ör. fatura kesme, fatura iptali, e-belge geçişi>` |
| `<ör. /cozumler/stok-takibi>` | `<ör. Stok giriş-çıkış, sayım, uyarılar>` | `<ör. stok sayımı, depo düzeni, kritik stok>` |
| `<ör. /sektorler/restoran>` | `<ör. Restoranlar için kullanım>` | `<ör. restoran işletmeciliği, adisyon, tedarik>` |
| `<ör. /fiyatlandirma>` | `<ör. Paketler>` | `<ör. yalnız harekete geçirme cümlesi>` |

## 4. Birleştirilen konular

Bu konularda yeni yazı açılmaz; yalnız yeni bir haber kancasıyla (yeni düzenleme, fiyat değişikliği, araştırma) açılır ve tek sayfaya bağlantı verir.

| Konu | Tek sayfa |
|---|---|
| `<ör. e-fatura nedir, e-fatura nasıl kesilir>` | `<ör. /rehber/e-fatura-nedir>` |

## 5. Bağlantı verilmeyecek sayfalar

`<ör. /gizlilik, /kullanim-kosullari, /giris, /kayit>` (ayarlar.env içinde `YASAK_YOLLAR` ile de denetlenir)

## 6. Slug benzerliği denetimi için site sayfaları

Sitenin bütün sabit sayfaları, satır başına bir kök yol:

```text site-sayfalari
/cozumler/e-fatura
/cozumler/stok-takibi
/sektorler/restoran
/rehber/e-fatura-nedir
/rehber/e-fatura-iptali
/fiyatlandirma
```
