# KELIMELER.md: <DALGA_ADI> (<TARIH>) kelime tablosu

> Şablon. Dalga başına bir tane tutulur ve `BRIEF.md`'den önce doldurulur. Araştırma yöntemi rehberin 05 bölümündedir (bölüm 2-3). `<...>` yerlerini doldurun; örnek satırları silin. **Hacim yoksa `-` yazın, tahmin yazmayın.**
>
> Örnek satırlar **uydurmadır** (rehberin örnek ürünü: küçük işletmelere yönelik bir ön muhasebe ve e-fatura yazılımı).

Site: `<ALAN_ADI>` · Dil / ülke: `<tr / Türkiye>` · Hazırlayan: `<ROL>` · Araştırma tarihi: `<YYYY-MM-DD>`

---

## 1. Kaynaklar

| Kaynak | Ne alındı | Tarih / dönem | Not |
|---|---|---|---|
| Semrush Keyword Overview | hacim, KD, niyet | `<YYYY-MM-DD>` | `<ör. kaç partide, kaç aday>` |
| Semrush Keyword Magic Tool | yan kelimeler | `<YYYY-MM-DD>` | tohumlar: `<tohum 1>, <tohum 2>` |
| Semrush Organic Research | `<sektördeki bir sitenin>` sıralamaları | `<YYYY-MM-DD>` | sitede sayfası olmayan sorgular |
| Google Autocomplete | talep var/yok, kelime sırası | `<YYYY-MM-DD>` | `<dil/ülke ayarı, harf genişletme yapıldı mı>` |
| Google Search Console | gösterim, sıra, sorgu → sayfa | `<son 28 gün>` | marka sorguları dışlandı |
| Keyword yönetim aracı (varsa) | sınıf, grup, hacim alanı | `<YYYY-MM-DD>` | `<hacim alanı dolu mu>` |

---

## 2. Tohum listesi

| Tohum | Neden | Bağlı ticari sayfa |
|---|---|---|
| `<ör. e-fatura>` | `<e-fatura modülü>` | `/cozumler/<x>` |
| `<ör. stok takibi>` | `<stok modülü>` | `/moduller/<y>` |

---

## 3. Yazılacaklar

Sütunlar:

- **Niyet:** `T` ticari araştırma, `B` bilgi, `İ` işlem, `Y` yerel.
- **GSC:** son 28 günde bu sorguda sitenin gösterimi ve ortalama sırası (`-` = yok).
- **Çakışma:** check-overlap'e takılacak mevcut sayfa (yayındaki yazı, yönlendirilmiş yazı, site sayfası) ya da `-`.
- **Tip:** rehber yazı, seçim/karşılaştırma, maliyet, sektör yazısı (05, bölüm 5).
- **Puan:** 05, bölüm 3.3'teki öncelik puanı (öneri; ekip kendi ağırlığını belirler).

| # | Ana kelime | Hacim | KD | Niyet | GSC (göst. / sıra) | Çakışma | Tip | Slug | Yan kelimeler | Hedef ticari sayfa | Puan |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `<ana kelime>` | `<hacim>` | `<KD>` | T | `<-->` | `-` | seçim | `<slug>` | `<yan 1>, <yan 2>` | `/cozumler/<x>` | `<puan>` |
| 2 | `<ana kelime>` | `<hacim>` | `<KD>` | B | `<120 / 34>` | `/blog/<mevcut>` (benzer, farklı niyet) | rehber | `<slug>` | `<...>` | `/sektorler/<y>` | `<puan>` |

Doldurulmuş biçim örneği (**uydurma**; rakamlar gerçek bir ölçüme dayanmaz):

| # | Ana kelime | Hacim | KD | Niyet | Tip | Slug |
|---|---|---|---|---|---|---|
| 1 | oto servis programı | 700 | 15 | T | seçim | oto-servis-programi |
| 2 | ön muhasebe maliyeti | 400 | 20 | T | maliyet | on-muhasebe-maliyeti |
| 3 | emlak ofisi ön muhasebe | 150 | 5 | T | sektör | emlak-ofisi-on-muhasebe |
| 4 | e-arşiv fatura iptali | 1.900 | 12 | B | rehber | e-arsiv-fatura-iptali |

---

## 4. Elenenler

Her elenen aday nedeniyle yazılır; bir sonraki dalgada aynı aday yeniden araştırılmaz.

| Aday | Hacim | Neden elendi |
|---|---|---|
| `<ör. e-fatura programı>` | `<hacim>` | Korunan sorgu: `/cozumler/<x>` sayfasının sorgusu; yazı yerine ticari sayfa güçlendirilir |
| `<ör. cari hesap takip programı>` | `<hacim>` | Mevcut yazıya slug benzerliği ≥ 0,6 (`/blog/<mevcut>`) |
| `<ör. ücretsiz ... indir>` | `<hacim>` | Niyet uymuyor (indirilebilir ürün arıyor) |
| `<ör. ...>` | `-` | Autocomplete'te yok, GSC'de gösterim yok: talep kanıtı yok |
| `<ör. ...>` | `<hacim>` | Ürün bunu yapmıyor (`IDDIALAR.md`) |

---

## 5. Ticari sayfalara bırakılanlar

Yazı yerine mevcut ticari sayfanın başlığına, H2'lerine ya da SSS'ine eklenecek sorgular.

| Sorgu | Hacim | Sayfa | Yapılacak |
|---|---|---|---|
| `<sorgu>` | `<hacim>` | `/cozumler/<x>` | `<ör. H2 ve 2 SSS sorusu ekle>` |

---

## 6. Kümeler

| Küme | Ana sayfa (hub) | Bu dalgadaki yazılar | Mevcut yazılar |
|---|---|---|---|
| `<küme adı>` | `/rehber/<x>` ya da `/cozumler/<x>` | `<slug-1>, <slug-2>` | `/blog/<a>, /blog/<b>` |

Her kümenin yazıları hub sayfaya link verir; hub sayfa da kümedeki yazılara (05, bölüm 7).

---

## 7. Kontrol

- [ ] Her yazılacak satırın hacim kaynağı bölüm 1'de var.
- [ ] Korunan sorgular (`KONULAR.md`) ile karşılaştırıldı.
- [ ] Mevcut yazı ve site sayfası slug'larıyla benzerlik kontrol edildi (`check-overlap.mjs --yazilar` ile çevrimdışı da yapılabilir).
- [ ] Her yazının hedef ticari sayfası belli.
- [ ] Dizine ekleme kapasitesine göre yayın sırası belirlendi (gözlenen kota günde yaklaşık 10-11 istek; 07).
- [ ] Dalgayla çakışan kelimeler keyword aracında pasife alındı (06, bölüm 11).
