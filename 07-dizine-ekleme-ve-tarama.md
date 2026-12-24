# 07. Dizine ekleme ve tarama

Yeni ya da değişen bir sayfanın Google'a ve Bing'e uçtan uca nasıl tanıtıldığını, dizine girmeyen sayfalarda ne yapıldığını ve günlük kotalı "Dizine eklenmesini iste" işinin kuyrukla nasıl yönetildiğini anlatır.

Örnekler Next.js ile yapılmış, CDN (ör. Cloudflare) arkasında çalışan ve düzenli blog yayınlayan bir site üzerinden anlatılır. Süreler ve davranışlar gözlemdir; Google ve Bing davranışı zamanla değişebilir. Ölçüm araçlarının kurulumu: `03-olcum-altyapisi.md`.

Kullanılan dosyalar:

| Dosya | Ne |
|---|---|
| `betikler/gsc-url-denetimi.mjs` | Toplu URL denetimi (dizin durumu), TSV |
| `betikler/dizin-kuyrugu-guncelle.py` | Kuyruk ve gönderim kaydını yönetir |
| `betikler/indexnow-gonder.mjs` | Bing ve Yandex'e elle IndexNow bildirimi |
| `sablonlar/dizin-kuyrugu-ornek.txt` | Kuyruk dosyası örneği |
| `sablonlar/gonderildi-ornek.tsv` | Gönderim kaydı örneği |

---

## İçindekiler

- [7.1 Akışın özeti](#71-akışın-özeti)
- [7.2 Yayından önce](#72-yayından-önce)
- [7.3 Yayın anında kendiliğinden olanlar](#73-yayın-anında-kendiliğinden-olanlar)
- [7.4 Yayından 5+ dakika sonra kontroller](#74-yayından-5-dakika-sonra-kontroller)
- [7.5 Site haritasını yeniden göndermek](#75-site-haritasını-yeniden-göndermek)
- [7.6 Durumu ölçmek: toplu URL denetimi](#76-durumu-ölçmek-toplu-url-denetimi)
- [7.7 "Dizine eklenmesini iste": kota ve öncelik](#77-dizine-eklenmesini-iste-kota-ve-öncelik)
- [7.8 Kuyruk dosyası yöntemi](#78-kuyruk-dosyası-yöntemi)
- [7.9 Claude in Chrome ile dizin isteği otomasyonu](#79-claude-in-chrome-ile-dizin-isteği-otomasyonu)
- [7.10 Bing tarafı](#710-bing-tarafı)
- [7.11 "Tarandı - dizine eklenmedi": teşhis ve iyileştirme](#711-tarandı---dizine-eklenmedi-teşhis-ve-iyileştirme)
- [7.12 Gözlenen süreler ve sonuçlar](#712-gözlenen-süreler-ve-sonuçlar)
- [7.13 Tuzaklar listesi](#713-tuzaklar-listesi)
- [7.14 Bir platforma ya da otomasyona taşırken](#714-bir-platforma-ya-da-otomasyona-taşırken)

---

## 7.1 Akışın özeti

```
Yayından önce        Adrese istek atma. Görsel adını değiştirerek yükle. noindex olmadığından emin ol.
      |
Yayın                Site haritası (saatte bir yenilenir) + IndexNow (deploy kancası / blog hattı) + RSS
      |
+5 dk                HTTP 200, <title>, robots, canonical kontrolü (önbellek oturduktan sonra)
      |
Aynı gün             Büyük dalgaysa GSC'de site haritasını yeniden gönder
      |
Aynı gün / ertesi    Toplu URL denetimi -> durum sınıflarına ayır
      |
Her gün aynı saatte  Kuyruktan ~10 adres için "Dizine eklenmesini iste" (önce bilinmeyenler)
      |
Haftada bir          Kuyruğu denetim sonucuyla temizle; dizine girmeyenleri teşhis et
      |
28 gün               Kanıt defterinde dizin oranını oku (bkz. 09)
```

---

## 7.2 Yayından önce

1. **Yayından önce yeni adrese istek atmayın** (tarayıcıda açmak, `curl`, bağlantı denetimi betiği dahil). İki ayrı önbellek sorunu sık görülür:
   - **Sayfa:** Next.js ISR, yayından önce istenen adresin "bulunamadı" halini önbelleğe alabilir. Yeni yazı ilk canlı üretimde "Sayfa bulunamadı" başlığı ve `noindex` ile önbelleğe girer; ISR süresi dolunca (ör. 300 sn) sonraki istekle kendiliğinden düzelir. Bu birkaç dakika içinde Google gelirse `noindex` görür.
   - **Görsel:** CDN'ler 404 cevabını saatlerce önbellekte tutabilir ve planınıza göre bunu temizleme yolunuz olmayabilir. Yüklemeden önce "var mı" diye kontrol edilen görsel adresi saatlerce 404 döndürür. Kural: **görsel adresini yüklemeden önce yoklamayın; sorun çıkarsa yeni adla (ör. `-v2`) yükleyin.**
2. Dalga içindeki yazılar birbirine mutlak bağlantı veriyorsa bağlantı denetimi betiği bu adresleri yayından önce istemesin (denetimi yayından sonraya alın ya da yalnız dosya üzerinde çalıştırın).
3. Sayfa şablonunda `robots` meta etiketinin `index, follow` olduğunu, canonical'ın kendisini gösterdiğini ve site haritasına girdiğini kodda doğrulayın (canlıda değil).
4. Yeni yazının mevcut bir sayfayla aynı sorguyu hedeflemediğini kontrol edin (yamyamlık). Otomatik bir blog hattı kullanıyorsanız önüne bir çakışma denetimi koyun: yeni yazının başlığı ile korunan sorgular ve site sayfalarının adresleri arasında kelime örtüşmesi (Jaccard) 0,5 ve üstündeyse yayın dursun.

---

## 7.3 Yayın anında kendiliğinden olanlar

| Mekanizma | Ne yapar | Örnek uygulama |
|---|---|---|
| Site haritası | Yeni adres listede görünür | Next.js `app/sitemap.ts`, `revalidate = 3600` (saatte bir yeniden üretilir). Yeni adres en geç ~1 saatte haritada. Sabit sayfalar, ürün ve çözüm sayfaları, blog yazıları; tek dilli sayfalar tek adresle, çok dilliler hreflang alternatifleriyle. |
| IndexNow | Bing ve Yandex'e bildirim | Deploy'da `instrumentation.ts` bütün haritayı gönderir; yeni blog yazıları yayın adımında ayrıca bildirilir. CMS'te yalnız gövde değiştiyse elle: `betikler/indexnow-gonder.mjs`. |
| RSS | Yeni yazılar `/feed.xml`'de | Son 50 yazı gibi makul bir sınır |
| Site içi bağlantı | Yazı `/blog` listesinde ve ilgili ticari sayfanın "blog yazıları" bölümünde | Yeni yazının en az iki sabit sayfadan bağlantı alması hedeflenir |

Google'a anında bildirim yolu yoktur: Google IndexNow kullanmaz; Google Indexing API yalnız iş ilanı ve canlı yayın sayfaları için resmi olarak desteklenir, blog ve ürün sayfasında kullanılmaz. Google için araçlar site haritası, iç bağlantı ve Search Console'daki elle istektir.

---

## 7.4 Yayından 5+ dakika sonra kontroller

ISR ve CDN önbelleği otursun diye **en az 5 dakika** bekleyin, sonra:

```bash
URL="https://<ALAN_ADI>/blog/yeni-yazi"

# 1) HTTP durumu, robots başlığı, önbellek
curl -sI "$URL" | grep -iE '^(HTTP|x-robots-tag|cache-control|location|cf-cache-status)'

# 2) Başlık, robots meta, canonical
curl -s "$URL" | grep -oE '<title>[^<]*</title>|<meta name="robots"[^>]*>|<link rel="canonical"[^>]*>'

# 3) Site haritasında mı (en geç ~1 saat)
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -c "/blog/yeni-yazi"
```

Beklenen: `HTTP/2 200`, `x-robots-tag` yok, başlık "Sayfa bulunamadı" değil, robots `index, follow`, canonical kendi adresi.

Başlık "bulunamadı" ya da robots `noindex` ise: 5 dakika daha bekleyip tekrar deneyin (ISR yeniden üretir). Düzelmezse sayfanın yayın durumu ve şablonu incelenir.

> Deploy'dan hemen sonra çalışan canlı bağlantı denetimi de yanlış alarm verir: önbellek boşken yüzlerce bağlantıda onlarca "sorun" görünebilir. Bir dakika sonra tekrar çalıştırın.

---

## 7.5 Site haritasını yeniden göndermek

Ne zaman: tek seferde 10+ yeni adres çıktığında, bir birleştirme (308) dalgasından sonra ya da GSC "Son okuma" tarihi bir haftadan eskiyse.

Nasıl: Search Console → Site haritaları → `sitemap.xml` → Gönder. Servis hesabı Sınırlı kullanıcıysa bu yalnız arayüzden yapılır (`03-olcum-altyapisi.md`, 3.2).

Gözlenen davranış:

| Durum | Önce | Sonra |
|---|---|---|
| Google haritayı bir haftadan uzun süredir indirmemiş | Yeni dalganın yazılarının neredeyse hepsi "URL Google'da yok" | Yeniden gönderimden birkaç dakika sonra yazılar "Keşfedildi"; bazıları aynı gün taranır |
| Aynı gün birden çok gönderim | | Zarar vermez; Google genelde aynı gün ya da ertesi gece okur |
| Canlı haritadaki adres sayısı, GSC'nin son okuduğu sayıdan fazla | Son okuma bir gün önce | Google gece okur; dalga yazılarının önemli kısmı ertesi öğlene kadar dizinde olabilir |

---

## 7.6 Durumu ölçmek: toplu URL denetimi

Dizin isteği göndermeden önce ve haftada bir, adreslerin durumunu API ile ölçün. Arayüzdeki istek kotasını harcamaz.

```bash
export GOOGLE_APPLICATION_CREDENTIALS=<SERVIS_HESABI_JSON_YOLU>
export GSC_MULKU='sc-domain:<ALAN_ADI>'

# Site haritasındaki bütün adresler
curl -s "https://<ALAN_ADI>/sitemap.xml" | grep -oE '<loc>[^<]+' | sed 's/<loc>//' > adresler.txt

# Sıralı (adres başına birkaç saniye)
node betikler/gsc-url-denetimi.mjs adresler.txt > denetim.tsv

# 4 paralel; yarıda kalırsa tamamlananları atlayarak devam
node betikler/gsc-url-denetimi.mjs adresler.txt --paralel 4 > denetim.tsv
node betikler/gsc-url-denetimi.mjs adresler.txt --paralel 4 --atla denetim.tsv --baslik-yok >> denetim.tsv
```

Çıktı sütunları: adres, http, karar (`PASS` / `NEUTRAL` / `FAIL`), kapsam durumu, son tarama, getirme durumu, dizin izni, robots durumu, kullanıcının canonical'ı, Google'ın canonical'ı, site haritası sayısı, yönlendiren sayfa sayısı.

**Durum sınıfları ve anlamları** (`--dil tr` ile Türkçe gelir):

| Kapsam durumu | Anlamı | Ne yapılır |
|---|---|---|
| Gönderildi ve dizine eklendi | Dizinde | Kuyruktan çıkar |
| URL Google tarafından bilinmiyor | Google adresi hiç görmemiş | Kuyruğun **en başına**; site haritası okunmuş mu bak, iç bağlantı ver |
| Keşfedildi - şu anda dizine eklenmiş değil | Adresi biliyor, taramamış | Kuyrukta 2. öncelik; iç bağlantı |
| Tarandı - şu anda dizine eklenmiş değil | Taramış, dizine almamış (değer yargısı) | Ticari olanlar kuyrukta 3. öncelik; asıl iş içerik ve yapı ([7.11](#711-tarandı---dizine-eklenmedi-teşhis-ve-iyileştirme)) |
| Kullanıcının canonical'ı ≠ Google'ın canonical'ı | Google başka adresi standart seçmiş | Kopya içerik ya da yönlendirme hatası; istek göndermeden önce düzelt |
| Getirme durumu başarısız / robots engelli | Teknik engel | İstek işe yaramaz; önce engeli kaldır |

Sonuç özeti (klasör ve dile göre oran) için:

```bash
# Dizinde olan / toplam, dil ve ilk klasöre göre (dil öneklerini kendi sitenize göre değiştirin;
# öneksiz adresler varsayılan dil "tr" sayılır)
awk -F'\t' 'NR>1 && $1 ~ /^https?:/ {
  split($1, a, "/"); dil = "tr"; b = a[4]
  if (a[4] ~ /^(en|de|fr|ar)$/) { dil = a[4]; b = a[5] }
  if (b == "") b = "(kök)"
  k = dil "/" b; t[k]++; if ($3 == "PASS") d[k]++
} END { for (k in t) printf "%s\t%d/%d\n", k, d[k] + 0, t[k] }' denetim.tsv | sort
```

Okurken şuna bakın: taramada canonical uyuşmazlığı, getirme hatası ya da robots engeli yoksa ve dizinde olmayan yazılar `/blog` listesinden ve konusuna uyan en az bir ticari sayfadan bağlantı alıyorsa, sorun teknik değildir. Geriye zaman ve Google'ın değer yargısı kalır; çözüm [7.11](#711-tarandı---dizine-eklenmedi-teşhis-ve-iyileştirme)'dedir. Sabit sayfalar genelde yüksek oranda dizindedir; düşük oran çoğu zaman blog klasöründe ve varsayılan dilde toplanır.

---

## 7.7 "Dizine eklenmesini iste": kota ve öncelik

### Kota

- **Günde yaklaşık 10-12 istek.** Google sayıyı yayımlamaz; sınır aşılınca arayüzde "Kota aşıldı" görünür.
- **Takvim günü değil, 24 saatlik kayan pencere gibi davranır.** Önceki günün istekleri akşam gönderildiyse ertesi sabah ilk istekte kota dolu çıkabilir.
- **Kural: istekleri her gün aynı saatte gönderin.** Günlük görevi bir kez bir saate sabitleyin; saati değiştirmeniz gerekirse ileri alın, geri almayın.
- Her istek arayüzde yaklaşık 1 dakika sürer (Google canlı testi yapar).
- **URL denetimi kotayı harcamaz.** İstekten önce her adresi denetleyin; zaten dizinde olanlara istek göndermeyin. Böylece kotanın tamamı gerçekten dizinde olmayanlara gider.

### Öncelik sırası

1. **"URL Google tarafından bilinmiyor"** olan yeni sayfalar ve yazılar.
2. **"Keşfedildi - şu anda dizine eklenmiş değil"** olanlar.
3. Ticari ürün, araç ve şablon sayfaları (trafiğin ve dönüşümün çoğunu bunlardan bekliyorsanız).
4. **"Tarandı - şu anda dizine eklenmiş değil"** durumundaki ticari sayfalar ve ticari yazılar (önce [7.11](#711-tarandı---dizine-eklenmedi-teşhis-ve-iyileştirme)'deki iyileştirme yapılmış olanlar).

Kuyruğa girmez: zaten dizinde olanlar (göndermeden önce denetlenir), haber ve araştırma yazıları (ticari değeri düşük), birleştirilip 308 verilen adresler.

### Ne beklenmeli

İstek, Google'ın sayfayı yeniden değerlendirmesini hızlandırır; dizine almayı garanti etmez. Bir günde istek gönderilen yazıların bir kısmı birkaç gün içinde dizine girer, bazı günlerin isteklerinden ertesi gün hiçbiri girmemiş olabilir. Buna karşılık uzun süredir "Tarandı - dizine eklenmedi" durumundaki bir sayfa, başlığı ve içeriği iyileştirildikten sonra istenince ertesi günkü denetimde dizinde çıkabilir: istek tek başına değil, iyileştirmeyle birlikte işe yarar.

---

## 7.8 Kuyruk dosyası yöntemi

İki düz metin dosyası, bir betik. Oturum, sohbet ya da zamanlanmış görev kaybolsa bile iş dosyadan devam eder.

**`kuyruk.txt`:** satır başına bir adres, sıra önemli; `#` ile başlayan satırlar not.

```
# Sıra önemli. Önce Google'ın hiç bilmediği ya da yalnız keşfettiği adresler ve ticari ürün sayfaları,
# sonra taranıp eklenmeyen ticari yazılar.
# <YYYY-AA-GG SS:DD>: kota ilk istekte doluydu (24 saatlik kayan pencere). Sıradaki deneme akşam.
https://<ALAN_ADI>/blog/yeni-yazi-1
https://<ALAN_ADI>/ozellikler/yeni-ozellik
https://<ALAN_ADI>/en/blog/new-post
```

**`gonderildi.tsv`:** her deneme bir satır.

```
tarih	saat	adres	sonuc
2027-03-01	19:02	https://<ALAN_ADI>/ozellikler/ornek-ozellik	istendi
2027-03-02	19:04	https://<ALAN_ADI>/kaynaklar/ornek-rehber	zaten-dizinde
2027-03-03	19:15	https://<ALAN_ADI>/blog/mevsimlik-yazi	kota-doldu
```

Sonuç değerleri: `istendi` (istek gönderildi), `zaten-dizinde` (denetimde dizinde çıktı, istek gönderilmedi), `kota-doldu` (istek reddedildi, adres kuyrukta kalır), `hata` (arayüz hatası). `saat` sütunu kayan pencere yüzünden önemlidir; bir sonraki denemenin ne zaman yapılabileceğini o gösterir. Betik saat sütunu olmayan eski 3 sütunlu biçimi de okur.

**Günlük döngü:**

```bash
cd ~/seo/dizin   # kuyruk.txt ve gonderildi.tsv burada

# 1) Kuyruğu son denetimle temizle ve önceliğe göre sırala (haftada bir ya da istekten önce)
node betikler/gsc-url-denetimi.mjs kuyruk.txt --paralel 4 > kuyruk-denetim.tsv   # '#' satırları atlanır
python3 betikler/dizin-kuyrugu-guncelle.py temizle --denetim kuyruk-denetim.tsv --sirala

# 2) Bugün gönderilecekler (aynı saatte)
python3 betikler/dizin-kuyrugu-guncelle.py siradaki -n 12

# 3) Her adres için arayüzde denetle / iste, sonucu kaydet
python3 betikler/dizin-kuyrugu-guncelle.py kaydet https://<ALAN_ADI>/blog/yeni-yazi-1 istendi
python3 betikler/dizin-kuyrugu-guncelle.py kaydet https://<ALAN_ADI>/ozellikler/yeni-ozellik zaten-dizinde
python3 betikler/dizin-kuyrugu-guncelle.py kaydet https://<ALAN_ADI>/en/blog/new-post kota-doldu   # burada dur
```

`kaydet ... istendi|zaten-dizinde` adresi kuyruktan çıkarır; `kota-doldu` adresi kuyruğun başına taşır. Betik her değişiklikten önce kuyruğun tarihli yedeğini alır.

Kuyruğu ilk kez kurarken toplu denetimde dizinde olmayan ticari adreslerle başlayın; her yeni yayın dalgasının adreslerini kuyruğun başına ekleyin. `python3 betikler/dizin-kuyrugu-guncelle.py durum` kuyruk uzunluğunu ve sonuç dağılımını verir; haftalık rapora bu rakamlar girer.

---

## 7.9 Claude in Chrome ile dizin isteği otomasyonu

"Dizine eklenmesini iste" API'de yok; yalnız arayüzde. Bu adım Claude in Chrome gibi bir tarayıcı otomasyon uzantısıyla, Search Console oturumu açık Chrome'da yapılabilir. Otomasyon hesap ayarlarına dokunmamalı, yalnız istek göndermeli.

### Adımlar

1. Claude Code oturumunda tarayıcı araçlarını tek seferde yükleyin (ToolSearch, tek çağrı): `tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `find`, `read_page`, `get_page_text`.
2. `tabs_context_mcp` ile kullanılabilir sekmeleri alın; **yeni bir sekme açın** (kullanıcının açık sekmesine dokunmayın).
3. Doğru Google hesabıyla Search Console'u açın: `https://search.google.com/u/<N>/search-console?resource_id=sc-domain%3A<ALAN_ADI>`. `<N>` mülke yetkisi olan hesabın sırasıdır.
4. Sıradaki adresleri alın: `python3 betikler/dizin-kuyrugu-guncelle.py siradaki -n 12`.
5. Her adres için:
   1. Sayfanın **üstündeki denetim çubuğuna** tıklayın, adresi yazın, Enter. (Derin bağlantıyla açmayın, 404 verebilir.)
   2. Sonucun gelmesini bekleyin (10-30 sn).
   3. Sayfa metnini okuyun:
      - "URL Google'da" → `kaydet <adres> zaten-dizinde`, sıradakine geçin.
      - "URL Google'da değil" ya da "dizine eklenmemiş" → **"Dizine eklenmesini iste"**ye tıklayın, ~1 dk bekleyin.
   4. "Dizine eklenmesi istendi" penceresi → kapatın → `kaydet <adres> istendi`.
   5. "Kota aşıldı" → `kaydet <adres> kota-doldu` ve **durun**.
6. Sonunda kısa özet: kaç istendi, kaçı zaten dizindeydi, kuyrukta kaç adres kaldı.

### Görev istemi şablonu

```
Search Console'da <ALAN_ADI> mülkü için günlük dizin isteği işini yap.
- Yeni bir Chrome sekmesi aç; https://search.google.com/u/<N>/search-console?resource_id=sc-domain%3A<ALAN_ADI>
- Sıradaki adresleri şu komutla al: python3 betikler/dizin-kuyrugu-guncelle.py siradaki -n 12
- Her adresi sayfanın üstündeki denetim çubuğuna yaz (derin bağlantı kullanma).
- "URL Google'da" ise istek gönderme, "zaten-dizinde" diye kaydet.
- Değilse "Dizine eklenmesini iste"ye bas, sonuç penceresini bekle, "istendi" diye kaydet.
- "Kota aşıldı" görünce o adresi "kota-doldu" diye kaydet ve dur.
- Kaydetme komutu: python3 betikler/dizin-kuyrugu-guncelle.py kaydet <adres> <sonuc>
- Başka hiçbir ayara, düğmeye, sekmeye dokunma. Sonunda özet ver.
```

### Zamanlama

- Her gün **aynı saatte** çalıştırın (kayan pencere).
- Oturum içi zamanlanmış görevler kalıcı değildir: sohbet sıkıştırılınca ya da oturum kapanınca görev kaybolabilir ve o günün gönderimi kaçar. **Asıl kaynak kuyruk dosyasıdır**; görev yoksa ya da oturum kapandıysa kuyruktan elle devam edin. Kalıcı zamanlama için bulut zamanlanmış görevi ya da işletim sistemi zamanlayıcısı kullanın.

### Otomasyon tuzakları

- Claude in Chrome'un `javascript_tool` çıktısı `x=y` biçimli satırları engelleyebiliyor; çıktıyı `x|y` biçiminde yazdırın.
- Chrome içinden `127.0.0.1`'e `fetch` yerel ağ izni istediği için takılıyor; tarayıcıdan yerel sunucuya veri taşımayın, kayıt komutunu terminalde çalıştırın.
- Tarayıcı penceresi (onay, uyarı) açılırsa sayfa durur; istek düğmesi dışında hiçbir şeye basmayın.
- Birden çok Google hesabı varsa yanlış hesapla açılan Search Console mülkü göstermez; `/u/<N>`'yi doğrulayın.

---

## 7.10 Bing tarafı

1. Site haritası Bing Webmaster'da kayıtlı olmalı (`03-olcum-altyapisi.md`, 3.4).
2. IndexNow deploy'da otomatik çalışır; CMS'te gövde değiştiyse:

   ```bash
   export INDEXNOW_KEY=<INDEXNOW_ANAHTARI>
   node betikler/indexnow-gonder.mjs --alan <ALAN_ADI> degisen-adresler.txt
   ```

3. Haftada bir Bing'de `site:<ALAN_ADI>` araması (hedef pazarın parametreleriyle, ör. `cc=TR&setlang=tr`). Sonuç sayısı düşüyorsa ya da 0'sa Webmaster'ı açın; panel "dizinde" dese bile sitenin sonuçlarda bastırılıyor olabileceğini unutmayın (`03-olcum-altyapisi.md`, 3.4).
4. Bing Webmaster'da elle adres gönderme aracı da var; IndexNow çoğu durumda yeterlidir.

---

## 7.11 "Tarandı - dizine eklenmedi": teşhis ve iyileştirme

Google sayfayı getirmiş ama dizine almaya değer bulmamış. Tekrar tekrar istek göndermek çözmez; sayfayı ya güçlendirin ya birleştirin.

### Teşhis sırası

| # | Soru | Nasıl bakılır | Sık görülen bulgu |
|---|---|---|---|
| 1 | Teknik engel var mı? | URL denetimi: getirme, robots, `noindex`, canonical | Çoğu zaman yoktur; varsa önce o düzeltilir |
| 2 | Aynı sorguyu hedefleyen başka sayfanız var mı? | GSC'de sorgu → Sayfalar; site içi başlık karşılaştırması | Aynı baş terim etrafında 3-4 yakın kopya yazı |
| 3 | Kaç sayfadan iç bağlantı alıyor? | Site taraması (Semrush "tek iç bağlantılı sayfa"), URL denetiminde yönlendiren sayfa sayısı | Yalnız liste sayfasından bağlantı alan yazılar |
| 4 | İçerik eksik ya da sığ mı? | İçindekiler tablosundaki her bölüm gerçekten yazılmış mı; başlık bağlantıları çalışıyor mu; doğrulanmamış iddia var mı | İçindekilerde listelenen bölümlerin metinde olmaması, eksik başlık kimlikleri, ürüne yanlış atfedilen özellikler |
| 5 | Yeni mi? | Yayın tarihi; ilk tarama tarihi | Yeni yazıların bir kısmı istek olmadan birkaç gün içinde kendiliğinden girer; ilk haftada karar vermeyin |

### İyileştirmeler

1. **Yamyamlığı birleştirin (308).** Aynı sorguyu taşıyan yazılardan verisi olanı ya da daha güçlü terimi taşıyanı bırakın, diğerlerini kalıcı yönlendirmeyle ona ya da ilgili ticari sayfaya bağlayın.
   - Birleştirme tek seferlik bir iş değildir; dizine girmeyen yakın kopyalar biriktikçe dalgalar halinde yapılır ve yönlendirme listesi zamanla büyür.
   - Kurallar: tek adım 308 (zincir yok), hedef 200, yönlendirme listesinden satır silinmez, birleşen yazıya giden site içi bağlantılar doğrudan hedefe yazılır (yazının kendine dönen bağlantısı CMS'te düzeltilir).
   - Yönlendirme yayına girdikten sonra hedef sayfanın o sorgu kümesinde 28 günde görünmeye başlayıp başlamadığı kanıt defterinde okunur.
2. **İç bağlantı verin.** Her yazı en az iki sabit sayfadan bağlantı almalı: liste sayfası + konusuna uyan ticari sayfa. Ticari sayfalara sabitlenen yazı listesi (ör. bir `PINNED_POSTS` dizisi) ve blog bağlantı kuralları (belirli bağlantı metinleri belirli ticari sayfaya gider) bunu sistematik hale getirir. Eski yazılardan yeni yazılara bağlantı eklemeyi de unutmayın; "tek iç bağlantılı sayfa" uyarısını sıfıra yaklaştırmayı hedefleyin.
3. **İçeriği tamamlayın.** İçindekilerde vaat edilen her bölüm yazılır, başlık kimlikleri düzeltilir, kaynaksız rakamlar ve ürüne yanlış atfedilen özellikler çıkarılır. Yazının sonuna ürünün gerçek ekranıyla kısa bir "nasıl kurulur" bölümü eklemek özgün değer katar. Değişiklikten sonra yayın tarihi korunur, IndexNow bildirilir, gerekiyorsa adres kuyruğa yeniden eklenir.
4. **Ticari olmayanı bırakın.** Haber ve araştırma yazıları dizinde olmasa da kuyruğa girmez; kota ticari sayfalara harcanır.
5. **Bekleyin ve ölçün.** Değişiklikten sonra 2-4 hafta; kanıt defterine dizin oranı hedefi yazın (ör. "TR blog dizin oranı %X'ten en az %Y'ye; TR sabit sayfalar tamamı dizinde"). Tutmazsa dizinde olmayanlar için birleştirme ya da yenileme kararı verilir.

---

## 7.12 Gözlenen süreler ve sonuçlar

| Olay | Tipik süre / sonuç |
|---|---|
| Site haritası yeniden gönderimi → "Keşfedildi" | Dakikalar |
| Haritanın Google tarafından okunması | Aynı gün ile ertesi gece arası |
| Dalga yazılarının kendiliğinden dizine girmesi | Bir kısmı ertesi gün, önemli bir kısmı birkaç gün içinde |
| İstek → dizin | Bir kısmı birkaç gün içinde; iyileştirilmiş tek sayfalarda ertesi gün olabilir |
| Tek istek süresi (arayüz) | ~1 dk |
| URL Inspection API | Adres başına birkaç saniye sıralı (yoğun dönemde ~20 sn'ye çıkabilir) |
| Uzun süre "Tarandı - dizine eklenmedi" kalanlar | Toplu ve az düzenlenmiş otomatik yazılar haftalarca bu durumda kalabilir; kalite sinyali olarak okuyun |

---

## 7.13 Tuzaklar listesi

| Tuzak | Belirti | Önlem |
|---|---|---|
| Yayından önce adrese istek | Canlıda "Sayfa bulunamadı" + `noindex` (birkaç dakika) | Yayından önce istek yok; yayından 5+ dk sonra kontrol |
| Görsel adresini önceden yoklamak | CDN saatlerce 404 | Yoklamayın; sorun olursa `-v2` adla yükleyin |
| Derin bağlantıyla URL denetimi | Search Console 404 | Üst denetim çubuğu |
| Kotayı takvim günü sanmak | Sabah ilk istekte "Kota aşıldı" | Her gün aynı saat; `saat` sütunu |
| Zaten dizinde olana istek | Kota boşa gider | Önce denetle (kota harcamaz) |
| Oturum içi zamanlanmış görev | Sohbet sıkışınca görev kaybolur | Kuyruk dosyası asıl kaynak; kalıcı zamanlayıcı |
| Uzun listede API betiği | Sessizce yarıda kalır | `--atla` ile eksikleri tamamla; satır sayısını karşılaştır |
| Servis hesabıyla site haritası | 403 | Arayüzden gönder ya da hesabı "Tam" yap (güvenlik kararı) |
| robots.txt'nin CDN'de eski kalması | Değişiklik görünmüyor | robots.txt statik üretilirse CDN'de çok uzun süre (ör. 1 yıl) önbellekte kalabilir; saatlik yenilemeye çevirin ve önbelleği bir kez temizleyin |
| `noindex` olmayan test ortamı | Bing'de test ortamı adresleri | Bütün test alanlarına `X-Robots-Tag: noindex, nofollow` |
| Deploy sonrası bağlantı denetimi | Onlarca yanlış "kırık" | Bir dakika sonra tekrar |

---

## 7.14 Bir platforma ya da otomasyona taşırken

Bu süreç dosyalarla ve elle başlar; birden çok siteyi yönetiyorsanız bir SEO platformuna ya da kendi otomasyonunuza genel bir "dizin kuyruğu" modülü olarak taşınabilir. Çok siteli mimarinin bütünü için: [`11-cok-siteli-seo-platformu-mimarisi.md`](11-cok-siteli-seo-platformu-mimarisi.md). Dizin modülü için öneri:

1. **Site başına kuyruk tablosu:** adres, öncelik sınıfı (bilinmiyor / keşfedildi / tarandı), son denetim tarihi ve sonucu, istek geçmişi (tarih + saat + sonuç). Dosyadaki `kuyruk.txt` + `gonderildi.tsv` yapısının veritabanı karşılığı.
2. **Günlük denetim işi:** Sınırlı yetkili servis hesabıyla URL Inspection API; dizine girenler kendiliğinden kuyruktan çıkar. Benzersiz anahtarda NULL olabilecek alan bırakmayın (GSC eşitlemesinde yinelenen satır hatasının dersi, `03-olcum-altyapisi.md`, 3.2 Tuzaklar).
3. **İstek adımı:** API olmadığı için ya tarayıcı otomasyonu ya da kullanıcıya "bugün şu 10 adresi iste" listesi. İsteklerin saati site başına sabitlenir.
4. **Yayın kancası:** blog hattı yayınladığı yazıyı kuyruğa "bilinmiyor" sınıfında ekler ve IndexNow bildirimini yapar. Bildirimin hangi bileşende (blog servisi mi, yayın betiği mi) yapıldığını tek yerde toplayın; iki yerde yapılırsa çift bildirim, hiçbir yerde yapılmazsa eksik bildirim olur.
5. **Rapor:** klasör ve dile göre dizin oranı, haftalık değişim; kanıt defterine bağlanır.
