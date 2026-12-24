# IDDIALAR.md: <MARKA_ADI> hakkında yazılabilecekler ve yazılamayacaklar

> Şablon. Site başına bir tane tutulur ve ürün hakkında **yazılabilecek her şeyin tek kaynağıdır**. Yazar ajanlar, günlük otomasyon ve insan editör yalnız buna bakar. `<...>` yerlerini doldurun, örnek satırları kendi ürününüze göre değiştirin. Rehberde: 05, bölüm 9.
>
> Örnek satırlar **uydurmadır**: rehberin örnek ürünü olan küçük işletmelere yönelik bir ön muhasebe ve e-fatura yazılımına göre yazılmıştır. Kendi ürününüzün gerçeğiyle değiştirin.
>
> En alttaki `json iddia-kurallari` bloğunu `betikler/check-claims.mjs` okur. Blok geçerli JSON olmalı; düzenli ifadelerde `\` iki kez yazılır (`\\d`).

Son güncelleme: `<YYYY-MM-DD>` · Sorumlu: `<ROL, ör. ürün sorumlusu>` · Onaylayan: `<ROL>`

---

## 1. Kaynak ve tarih

Her madde bir karara ya da canlıdaki bir özelliğe dayanır. Yeni madde eklenirken bu tabloya da satır eklenir.

| Tarih | Karar / değişiklik | Kaynak | Etkilenen maddeler |
|---|---|---|---|
| `<YYYY-MM-DD>` | `<ör. stok modülü canlıya çıktı>` | `<ör. sürüm notu / ürün toplantısı notu>` | 2.2 |
| `<YYYY-MM-DD>` | `<ör. "sunucu konumu yazılmaz" kararı>` | `<ör. güvenlik sayfası kararı>` | 4 |
| `<YYYY-MM-DD>` | `<ör. paket başına kullanıcı sınırı netleşti>` | `<ör. paket tablosu>` | 3 |

Kural: sitede henüz anlatılmayan bir özellik, ürün ekibine sorulmadan buraya eklenmez.

---

## 2. Yazılabilir

### 2.1 Ürün tek cümlede

`<ör. <MARKA_ADI>, küçük işletmelerin fatura kesme, tahsilat takibi ve gelir-gider kaydı işlerini tek yerden yönetmesini sağlayan bir ön muhasebe yazılımıdır.>`

### 2.2 Modül modül

| Modül | Yazılabilir ifade (aynen) | Canlıya çıkış | Not |
|---|---|---|---|
| `<E-fatura ve e-arşiv>` | `<"E-fatura ve e-arşiv faturayı panelden keser ve gönderir.">` | `<YYYY-MM-DD>` | `<entegratör koşulları>` |
| `<Cari hesap>` | `<"Müşteri ve tedarikçi bakiyelerini tek ekranda gösterir.">` | `<YYYY-MM-DD>` | |
| `<Tahsilat takibi>` | `<"Vadesi gelen alacakları listeler ve hatırlatma gönderir.">` | `<YYYY-MM-DD>` | `<hatırlatma kanalı ve izin koşulu>` |
| `<Stok takibi>` | `<"Ürün giriş-çıkışlarını ve kritik stok seviyesini izler.">` | `<YYYY-MM-DD>` | |
| `<Raporlar>` | `<...>` | `<YYYY-MM-DD>` | |
| `<Mobil uygulama>` | `<...>` | `<YYYY-MM-DD>` | |

### 2.3 Özellikler

| Özellik | Yazılabilir ifade (aynen) | Yazılamaz biçimi |
|---|---|---|
| `<Raporlama>` | `<"Gün sonunda özet rapor üretir.">` | `<"gerçek zamanlı analiz", "anlık uyarı">` (yapmıyorsa) |
| `<Veri güvenliği>` | `<"Veriler aktarımda ve depolamada şifrelenir.">` | `<"uçtan uca şifreleme">` (belgesi yoksa) |
| `<Akıllı öneriler>` | `<"Tanımladığınız kurallara göre öneri verir.">` | `<"her kullanımdan öğrenir">` (kullanıcı verisi model eğitiminde kullanılmıyorsa) |
| `<Entegrasyon aktarımı>` | `<"Kayıtlar işlem bitince bağlı uygulamaya aktarılır.">` | `<"anlık eşitlenir">` (aktarım sonradan yapılıyorsa) |
| `<Banka bağlantısı>` | `<"Bağlı banka hesabının hareketlerini günde bir kez içe alır.">` | |

---

## 3. Rakamlar

Ürün hakkında rakam **yalnız bu tablodaki biçimiyle** yazılır. Tabloda olmayan rakam (oran, yüzde, tasarruf, müşteri sayısı, işlem sayısı) yazılmaz.

| Konu | Yazılabilir biçim | Yazılamaz biçim |
|---|---|---|
| `<Eşzamanlı kullanıcı>` | `<"pakete göre 5'e kadar; kurumsal tekliflerde artar">` | `<"hazır paketlerde 5", "binlerce eş zamanlı kullanıcı" (ölçülmediyse), "sınırsız kullanıcı">` |
| `<Dil sayısı>` | `<"N dilde">` | |
| `<Fiyat>` | `<"Güncel paketler fiyatlandırma sayfasındadır." + /fiyatlandirma linki>` | `<rakamla fiyat>` |

---

## 4. Yazılmaz

| Konu | Örnek ifade | Neden |
|---|---|---|
| Üründe olmayan özellik | `<ör. olmayan bir entegrasyon, olmayan bir modül, "otomatik muhasebe kaydı">` | yok |
| "Yakında" olan özellik | `<ör. "yakında X entegrasyonu">` | canlı değil |
| Sertifika | ISO 27001, SOC 2, PCI DSS, HIPAA | `<yok / belge yok>` |
| Sunucu konumu, altyapı | veri merkezi, yerel sunucu, çoklu bölge, bulut sağlayıcı adı | karar: yazılmaz |
| Model ve sağlayıcı adı | kullanılan yapay zekâ modeli, altyapı sağlayıcısı | karar: yazılmaz |
| Uptime ve performans oranı | "%99,9 uptime", "%70 tasarruf" | kaynaksız |
| Müşteri adı | `<MUSTERI_ADI>` gibi gerçek şirketler | izin yok |
| Yaşanmamış deneyim | "müşterilerimizde gördük", "test ettiğimizde" | doğrulanamaz |
| Rakip adı ve fiyatı | `<RAKIP_ADI>` | bölüm 6 |
| Yazar kartında kurum adı | "Yayın Kurulu", "Editör Ekibi" | gerçek yazar gösterilir: `<YAZAR_ADI>` |

---

## 5. Yazım

- Marka adının yazılışı: `<MARKA_ADI>` (ek alırken: `<MARKA_ADI>'nin`, `<MARKA_ADI>'de`). Yanlış yazımlar: `<ör. bitişik, küçük harf>`.
- Kullanılmayan kelimeler: `<ör. okurun yanlış anladığı ya da eski bir çağrışımı olan bir ürün kelimesi yerine ekibin seçtiği güncel ad>`.
- Ürünün kendisi için kullanılan tek ad: `<ÜRÜN_TÜRÜ>` (ör. "ön muhasebe yazılımı"); eş anlamlılarla ("program", "uygulama", "sistem") rastgele değiştirilmez.
- Örnek kişi adları yalnız: `<KURGU_AD_1>`, `<KURGU_AD_2>`, `<KURGU_AD_3>`.

---

## 6. Rakip anma

- Rakip adı yalnız karşılaştırma sayfalarında, kaynağı ve tarihi verilen kamuya açık bilgiyle yazılır.
- Blog yazılarında rakip adı ve rakip fiyatı yazılmaz; "bazı sağlayıcılar" denir.
- Rakibi kötüleyen ifade yok; yalnız ölçülebilir fark (modül var/yok, dil var/yok), tarihiyle.

---

## 7. Makine kuralları (check-claims)

- `marka`: markadan söz eden cümleyi yakalayan düzenli ifade.
- `her_yerde`: her cümlede aranan yasak kalıplar. Biçim: `["düzenli ifade", "neden / yerine ne yazılmalı", "bayraklar (isteğe bağlı, varsayılan iu)"]`.
- `marka_cumlesinde`: yalnız markadan söz eden cümlelerde aranan kalıplar (genel bilgi cümlelerinde serbest olan şeyler, ör. "sunucu").
- `uyari_cumle_sayisi`: marka bundan fazla cümlede geçerse uyarı.

Düzenli ifadeler Türkçe karakterlerle yazılır; büyük/küçük harf duyarsızdır. Makine denetimi yasakların yalnız bir kısmını yakalar: anlamsal iddialar (olmayan bir akışı varmış gibi anlatmak) ancak `marka-cumleleri.md` okunarak bulunur.

Aşağıdaki bloktaki `<...>` yer tutucularını kendi değerlerinizle değiştirin (yer tutucu olarak kalırsa düz metin gibi eşleşir ve hiçbir şey yakalamaz).

```json iddia-kurallari
{
  "marka": "<MARKA_ADI>|<MARKA_KISA_ADI>",
  "uyari_cumle_sayisi": 8,
  "her_yerde": [
    ["uçtan uca şifrel", "Belgesi yoksa yazılmaz; doğruysa 'aktarımda ve depolamada şifrelenir' yazın"],
    ["binlerce\\s+(eş\\s?zamanlı|aynı anda)", "Ölçülmemiş kapasite; bölüm 3'teki biçimi kullanın"],
    ["sınırsız\\s+(kullanıcı|fatura|işlem|kayıt)", "Paket sınırı var; bölüm 3"],
    ["%\\s?99[.,]\\d+|99[.,]\\d+\\s?%|uptime", "Uptime/erişilebilirlik oranı yazılmaz"],
    ["müşterilerimiz(de|den|le)\\s+(gördük|aldığımız|elde)", "Yaşanmamış deneyim"],
    ["test ettiğimizde|denediğimizde|kendi deneyimimiz", "Yaşanmamış deneyim"],
    ["yayın kurulu|editör ekibi", "Yazar kartı gerçek kişi olmalı"]
  ],
  "marka_cumlesinde": [
    ["ISO\\s?27001|SOC\\s?2|PCI[\\s-]?DSS|HIPAA|sertifika", "Sertifika yazılmaz"],
    ["sunucu|veri merkezi|data center|bölge|lokasyon", "Sunucu konumu ve altyapı yazılmaz"],
    ["<MODEL_SAGLAYICI_1>|<MODEL_SAGLAYICI_2>|dil modeli sağlayıcı", "Model/sağlayıcı adı yazılmaz"],
    ["%\\s?\\d+|\\d+\\s?%|yüzde\\s?\\d+", "Ürün için oran/yüzde yazılmaz"],
    ["(anlık|gerçek zamanlı)\\s+(analiz|uyarı|eşitle)", "Analiz ve aktarım sonradan yapılıyorsa yazılmaz; bölüm 2.3"],
    ["her kullanımdan öğren|kendi kendine öğren", "Kullanıcı verisi model eğitiminde kullanılmıyorsa yazılmaz"],
    ["<OLMAYAN_OZELLIK_1>|<OLMAYAN_OZELLIK_2>", "Üründe olmayan özellik (kendi listenizi yazın)"],
    ["yakında", "Canlı olmayan özellik yazılmaz"]
  ]
}
```

Kuralları değiştirdikten sonra bilinen temiz bir yazıda ve bilinen kirli bir yazıda deneyin:

```bash
node betikler/check-claims.mjs <temiz-taslak> --kurallar IDDIALAR.md      # çıkış 0 olmalı
node betikler/check-claims.mjs <kirli-taslak> --kurallar IDDIALAR.md      # ilgili kuralı göstermeli
```
