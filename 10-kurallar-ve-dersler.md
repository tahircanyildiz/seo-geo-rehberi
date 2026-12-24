# 10. Kurallar ve dersler

Bu dosyanın iki parçası var:

- **Kurallar:** her ekibin uyması gereken, pazarlığı olmayan maddeler.
- **Dersler:** gerçek bir sitede bir şey bozulduktan ya da zaman kaybedildikten sonra öğrenilenler. Her ders "belirti → neden → ne yapmalı" düzenindedir.

Kendi çalışmanızda yeni bir ders öğrendiğinizde aynı düzende kaydedin. Bu dosyanın tek amacı, aynı hatanın ikinci kez yapılmaması.

---

## A. İçerik ve iddia kuralları

1. **Üründe olmayan özellik yazılmaz.** Her sitenin bir `IDDIALAR.md` dosyası olur ([şablon](sablonlar/IDDIALAR-sablonu.md)). Bu dosyada ürünün yaptığı ve yapmadığı şeyler açıkça yazılır. Her yazı yayından önce bu listeye göre denetlenir.
   - Otomatik üretilen yazılarda sık çıkan yanlış iddia türleri: aslında sonradan yapılan bir işi "anlık / gerçek zamanlı" diye anlatmak, belgesi olmayan güvenlik iddiaları ("uçtan uca şifreleme"), kanıtsız ölçek iddiaları ("binlerce eş zamanlı işlem"), olmayan altyapı ("yerel veri merkezi", "çoklu bölge"), panelde olmayan işlemler, var olmayan entegrasyonlar, ölçülmemiş yüzdeler ("%70 tasarruf", "%99,9 erişilebilirlik").
   - Otomatik denetim bu iddiaların bir kısmını yakalar. Asıl sorunlar ise marka ya da ürün adının geçtiği cümlelerin listesi cümle cümle okunarak bulunur. Otomatik denetim tek başına yetmez.
2. **Ölçülmemiş rakam yazılmaz.** Müşteri sayısı, işlem hacmi, memnuniyet yüzdesi, çalışma süresi (uptime) gibi rakamlar ancak ölçülmüş ve kaynağı belliyse yazılır. Sitede birbiriyle çelişen sayılar (ör. bir sayfada 1.000+, diğerinde 500+) varsa önce onlar düzeltilir.
3. **Güvenlik sayfasında iddia yoktur.** Sunucu konumu, altyapı sağlayıcısı, sertifika ve uptime ancak belgesi varsa yazılır.
4. **Mevzuat iddiası birincil kaynaktan doğrulanır.** Kanun, yönetmelik, kurul kararı, resmî yayın tarihi, kanun numarası gibi bilgiler resmî kaynakta tek tek kontrol edilir. Hukuki şablon içeren yazılara (ihtarname, aydınlatma metni, ileti onayı vb.) yayından önce bir hukukçu bakmalıdır. Yazıda "hukuki tavsiye değildir" notu bulunur.
5. **Konu ürünle doğrudan ilgili olmalı.** Alakasız konuda yazı çıkarmaktansa o gün yazı çıkmaz. Konu listesi çok geniş tutulan otomasyonlar ürünle ilgisi zayıf yazılar (genel ticaret, vergi, ilgisiz mevzuat) üretir. Bu yazılar trafik getirse bile dönüşüm getirmez ve sitenin konu odağını bulandırır. Yayına çıkmışlarsa 308 ile en ilgili sayfaya yönlendirilir.
6. **Örnek kişi adları sabittir.** Videolarda, örnek diyaloglarda ve senaryolarda hep aynı birkaç kurgu ad kullanılır. Gerçek müşteri ya da çalışan adı örnek olarak kullanılmaz.
7. **Sahte sosyal kanıt yoktur.** Sahte yorum, sahte puan (`aggregateRating`), sahte basın haberi, sahte vaka çalışması üretilmez. Bu tür bir istek geldiğinde meşru seçenekler önerilir: etiketli ücretli bülten, "en iyi araçlar" listelerine başvuru, kurucu makaleleri, özgün veri raporu, gerçek müşteriden izinli yorum daveti.
8. **Marka terimleri tutarlıdır.** Markanın kullanmadığı ürün adları ya da şirket adı varyasyonları için bir "kullanılmayacak terimler" listesi tutulur ve iddia denetimine eklenir.

## B. Rakip anma kuralları

1. Rakip bilgisi yalnız rakibin kendi sitesinden ve dokümanından alınır. Kaynak sayfada düz metin olarak yazılır, bağlantı verilmez.
2. Rakip hakkında olumsuz iddia yazılmaz. Karşılaştırma tablosunda ölçütler nesneldir. Rakipte bilgisi bulunmayan hücreye "belirtilmemiş" yazılır, tahmin edilmez.
3. Çelişkili rakip verisi (sitenin iki yerinde farklı müşteri sayısı gibi) kullanılmaz.
4. Rakip fiyatları ve özellikleri değişir. Her karşılaştırma sayfasında "kontrol tarihi" bulunur ve kanıt defterine yeniden okuma tarihi yazılır (3 ay önerilir).
5. Rakip markasını hedefleyen sayfa (ör. "X alternatifleri") ancak o sorgunun hedef pazarda gerçek hacmi varsa açılır. Bu tür sorguların hacmi ülkeden ülkeye çok değişir; bir dilde açmaya değer, diğerinde değmeyebilir. Hacmi her dil ve ülke için ayrı ölçün.

## C. Ölçüm kuralları

1. Her yayının kanıt defterinde bir satırı olur: tarih, değişiklik kaydı (commit ya da PR), sayfalar, hipotez, ölçüt, taban, okuma tarihi ([09](09-kanit-defteri-ve-raporlama.md)).
2. Okuma genelde 28 gün sonra yapılır. Sezonluk içerik (yılbaşı mesajı gibi) yalnız sezon içindeki gösterimle okunur.
3. Başlık deneylerinde aynı sayfada aynı anda ikinci değişiklik yapılmaz; yoksa hangi değişikliğin işe yaradığı bilinmez.
4. Yapay zekâ görünürlüğü sabit soru setiyle ve aynı yöntemle ölçülür. Soru değişirse seri yeniden başlar.
5. Bir araç veri döndürmezse "yok" değil, "erişemedim" yazılır.
6. Ortalama sıra yanıltıcıdır. Sayfanın ortalamasını uzun ve ilgisiz sorgular aşağı çeker. Karar sorgu düzeyinde verilir.

## D. Süreç ve onay kuralları

1. Canlıya alma (site, API, panel) her seferinde onaylanır. "Plan boyunca sormadan canlıya al" gibi geniş bir onay ancak açıkça verilmişse geçerlidir ve yalnız o planın site işlerini kapsar. Hesap ayarları, dış yayın ve mesaj gönderme yine ayrı onay ister.
2. Canlı veritabanına yazma her seferinde onaylanır. Önce yedek alınır, geri alma yolu yazılır.
3. Gizli değerler (API anahtarı, yazma anahtarı, servis hesabı dosyası) repoya, loga, dokümana, commit mesajına girmez.
4. Otomasyon taslak üretir, yayın kararını insan verir. Onaysız yayın yoktur.
5. Rapor ve denetim çıktıları site reposuna girmez (`.git/info/exclude` kullanılır). Repoda yalnız kalıcı belgeler durur: kanıt defteri, ajan dokümanları.
6. Her iş bir iş takip kartına bağlanır: ne yapıldı, nerede, nasıl doğrulandı.
7. Kişisel ve müşteri verisi dış servise yüklenmez. Örneğin yorum daveti için müşteri listesi bir dış araca aktarılmaz.

---

## E. Teknik dersler

| Belirti | Neden | Ne yapmalı |
|---|---|---|
| Yeni yayınlanan sayfa "Sayfa bulunamadı" başlığı ve `noindex` ile görünüyor | Yayından önce adrese istek atıldı (örneğin link denetimi). Site 404 üretti, ISR bunu önbelleğe aldı. | Yayından önce yeni adrese istek atma. Yayından 5+ dakika sonra başlık ve robots kontrolü yap. Hata kendiliğinden düzelmezse sayfayı yeniden üret. |
| Yeni yüklenen görsel 404 veriyor, sunucuda dosya var | CDN 404 cevabını saatlerce önbelleğe aldı, çünkü adrese dosya yüklenmeden önce istek atıldı. | Görsel adresini yüklemeden önce asla denetleme. Hata olduysa yeni dosya adıyla yükle. |
| Yayındaki yazının görselini değiştirdin, eski görsel görünmeye devam ediyor | Aynı adla değiştirilen dosya CDN ve tarayıcı önbelleğinde kalıyor (`immutable`). | Değiştirilen görsele yeni ad ver (`-v2`) ve yazıdaki bütün referansları güncelle ([betikler/gorsel-v2.mjs](betikler/gorsel-v2.mjs)). |
| Yazının gövdesini güncelledin, yazı taslağa düştü | Bazı blog API'leri PATCH'te `status` gönderilmezse yazıyı varsayılan duruma (taslak) çeker. | Yayındaki yazıyı güncellerken `status: "published"` ve eski yayın tarihini de gönder. Güncellemeden sonra durumu doğrula. API'nizin PATCH davranışını bir test yazısıyla önceden öğrenin. |
| Yalnız meta alanını değiştirdin, yazının "güncellenme tarihi" bugüne döndü | Blog servisi her güncellemede `updated_at` alanını şimdiye çekiyor; bu da `dateModified` olarak siteye yansıyor ve arama motoruna yanlış tazelik sinyali veriyor. | İçerik gerçekten değişmediyse güncelleme yapma ya da servis tarafında "içerik güncellenme tarihi"ni ayrı tut ([11](11-cok-siteli-seo-platformu-mimarisi.md)). |
| Varsayılan dil dışındaki yazının bağlantısı 404 veriyor | Blog servisi kanonik adrese dil önekini (`/de/`, `/en/`) koymuyor. | Yeni dil eklerken kanonik adresi, iç bağlantıları ve JSON-LD adreslerini kontrol et. |
| Latin dışı alfabedeki yazı (Arapça, Rusça vb.) yayında geçersiz slug hatası veriyor | Slug üretici yalnız a-z ve 0-9 bırakıyor. | Latin dışı harfleri koruyan ya da çeviren slug üretici kullan. Yeni bir yazı sistemi kurarken çok dilli slug testi yap. |
| Deploy'dan hemen sonra link denetimi onlarca kırık bağlantı gösteriyor | Önbellek boş, sayfalar ilk istekte üretiliyor ve zaman aşımına düşüyor. | Bir dakika bekleyip denetimi yeniden çalıştır. |
| Blog sayfalarını paralel taramak 429 hatası veriyor | Blog servisi hız sınırı uyguluyor. | Tek tek ve aralıklı tara. |
| Blog servisi betikten gelen isteğe 403 veriyor | Varsayılan istemci kimliği (Python, curl vb.) engelleniyor. | İstekte tanımlı bir User-Agent gönder. |
| Bazı dış siteler denetimde kırık görünüyor ama tarayıcıda açılıyor | Bot koruması (403, 429). Mesajlaşma kısa bağlantıları, büyük platformların şeffaflık sayfaları ve bazı resmî kurum siteleri sık görülür. | Gerçek tarayıcıda kontrol et. Gerçekten açılıyorsa denetim aracında gizle. Bot korumalı bağlantıyı sunucu HTML'inde site içi bir sayfaya ver, tarayıcıda asıl adrese çevir. |
| Site denetim aracı yüzlerce kırık bağlantı gösteriyor | Ortak bileşende (logo şeridi, altbilgi) ölü bir dış bağlantı var; her sayfada tekrarlanıyor. | Ortak bileşenleri önce denetle. Tek bir ölü bağlantı sayfa sayısı kadar hata üretir. |
| Metin/HTML oranı uyarısı yüzlerce sayfada | Header ve footer ağır (satır içi stil, satır içi SVG ikonlar). | Ortak sınıfları tek CSS dosyasına topla, ikonları sprite yap. Bu, toplam HTML boyutunu belirgin biçimde düşürür. Doğası gereği kısa sayfalardaki (yasal metin, araç sayfası) kalan uyarıları dolgu içerikle kapatmaya çalışma. |
| Arama motoru farklı dildeki sayfayı gösteriyor ve kimse tıklamıyor | O dil sürümünün ana sayfası dizinde değil ("Tarandı - dizine eklenmedi"). | Her dil ana sayfasının dizin durumunu URL denetimiyle kontrol et, gerekirse dizin isteği gönder. |
| Yayın otomasyonu sunucuya bağlanırken "Host key verification failed" ile düşüyor | Başka bir işlem `known_hosts` dosyasını değiştirdi. | Parmak izini doğrulayıp kaydı geri ekle. Otomasyona ayrı bir `known_hosts` ver. |

## F. Dizine ekleme ve Search Console dersleri

1. **"Dizine eklenmesini iste" kotası takvim gününe göre değil, 24 saatlik kayan pencereyle işler.** Kota genelde günde 10 civarındadır. Akşam atılan istekler ertesi sabah hâlâ kotayı doldurur. İstekleri her gün aynı saatte at.
2. **Öncelik sırası:** önce "URL Google tarafından bilinmiyor", sonra "Keşfedildi", sonra "Tarandı - dizine eklenmedi" durumundaki ticari sayfalar. Zaten dizindekilere istek harcama; önce toplu URL denetimiyle durumu ölç.
3. **Search Console'da URL denetiminin doğrudan bağlantısı her zaman çalışmaz.** Adresi üstteki denetim çubuğuna yazıp Enter'a bas.
4. Servis hesabıyla URL Inspection API yalnız okuma ve denetim yapar. Dizin isteği atamaz; dizin isteği arayüzden yapılır. Google'ın Indexing API'si yalnız iş ilanı ve canlı yayın sayfaları için resmî destek verir.
5. Yeni bir yazı dalgası yayınlandığında site haritasını yeniden gönder. Google haritayı genelde birkaç saat içinde okur, yazılar "Keşfedildi" olur.
6. "Tarandı - dizine eklenmedi" çoğu zaman bir kalite ya da yamyamlık sinyalidir. Çare dizin isteğini tekrarlamak değil; iç bağlantı vermek, yazıyı derinleştirmek ya da benzer yazıyla birleştirmektir. Sabit sayfalardan bağlantı alan yazılar bile bazen haftalarca dizine girmez; sabırlı olun ve önce kaliteye bakın.
7. Zamanlanmış görevler (yapay zekâ asistanlarının oturum içi zamanlayıcıları gibi) oturum kapanınca kaybolabilir. Kuyruk dosyası kalıcı olmalı; görev çalışmadıysa kuyruktan elle devam et. Kalıcı zamanlama için işletim sisteminin zamanlayıcısını (cron, launchd, systemd) kullan.

## G. Araç dersleri

1. **Araştırma ajanı "yok" diyorsa gerçek tarayıcıda bak.** Ajanlar bot korumasına takılıp var olan bir profili (yazılım dizini, sosyal profil) "yok" diye raporlayabilir.
2. **Semrush:** Position Tracking'de proje başına tek hedef olur; ikinci bir dil ya da ülke için ayrı proje gerekir. Projeler kartındaki "Set up" sihirbazsız, varsayılan ülkeyle kurabilir; ayarları kurulumdan sonra kontrol et. Yanlış alarmları "Hidden" sekmesine al (geri alınabilir).
3. **Ekrandaki tabloyu okumak** dışa aktarma kotası harcamadan veri almanın en hızlı yolu: [betikler/semrush-tablo-oku.js](betikler/semrush-tablo-oku.js). Yalnız kendi aboneliğinizdeki veriyi kendi işiniz için okuyun.
4. **Search Console tabloları** tarayıcıda 1.000 satıra kadar DOM'da tam durur; aynı betikle ya da `document.querySelector('table').rows` ile okunabilir.
5. **Tarayıcı otomasyonunda** `127.0.0.1` adresine istek atmak Chrome'un yerel ağ izni yüzünden takılabilir; bu yolu kullanma.
6. **Yapay zekâ ölçümünde** ölçüm ajanı bir motorun ayarını değiştirebilir (kişiselleştirmeyi kapatmak gibi) ya da açık sohbet bırakabilir. Ölçüm sonunda hesap ayarlarını kontrol et. Bazı motorların günlük soru sınırı var; soruları dönüşümlü sırayla sor.
7. **Keyword içe aktarmalarında** CSV dosyası UTF-8 BOM'lu olmalı. BOM olmazsa Türkçe başlıklar bozulur ve alan eşleşmeleri kaybolur. Kayıt silmek yerine pasif yapın; çoğu panelde silme geri alınamaz.
8. **Blog servisinde site başına tek yazma anahtarı varsa** anahtarı yenilemek o anahtarı kullanan diğer istemciyi keser. İki istemci varsa (platformun kendi üretimi ve sitenin otomasyonu gibi) anahtarın kimde olduğunu yaz.

## H. Otomasyon dersleri

1. **Otomasyon çalışırken kodunu güncelleme.** Çalışan betik dosyası değişince iş yarıda bozulabilir.
2. **Kilit dosyası bayat kalabilir.** İş yarıda ölürse kilit kalır ve sonraki çalışmalar iz bırakmadan çıkar; günlerce yazı çıkmayabilir. Kilide süreç kimliği yaz, sahibi yaşamıyorsa kilidi temizle. Günlük kayıt dosyası yoksa ilk bakılacak yer kilittir ([otomasyon/gunluk-blog/](otomasyon/gunluk-blog/)).
3. **Elle çalıştırma, günlük deneme sayacını doldurmamalı.** Doldurursa zamanlanmış iş o gün çalışmaz.
4. **Kategori kilidi takvime göre sayılmalı.** "Son 7 yazı" gibi adet bazlı sayım, aynı güne birden fazla yazı çıkınca kategorileri kilitler ve yazı akışı durur. Sayım "son 7 gün" olarak yapılmalı.
5. **İki ayrı sistem aynı siteye aynı dilde yazı üretmesin.** Bir içerik platformunun kendi otomatik yazısı ve sitenin otomasyonu aynı dilde çalışırsa konu çakışır. Dilleri ya da kategorileri bölüştür.
6. **Otomatik iç bağlantı motorları denetlenmeli.** Sık görülen sorunlar: yönlendirilmiş adreslere bağlantı vermek, eski yazılara izinsiz "İlgili içerik" eklemek, CTA'yı ilgili ürün sayfası yerine ana sayfaya vermek, gerçek yazar yokken genel bir "editör kurulu" kartı göstermek. Site tarafında bağlantıları gösterirken yeniden yazan bir kural katmanı kurun ([04](04-teknik-seo.md)).

## I. Görsel dersleri

1. Yapay zekâ ile üretilen fotoğraflarda sık çıkan hatalar ve istem düzeltmeleri:

   | Hata | İsteme eklenen |
   |---|---|
   | Laptopta tanınır marka logosu | "plain unbranded matte gray laptop, no logo" |
   | Aynı yüz iki kişide | "exactly two people, different faces" |
   | Kâğıtta ya da ekranda okunur yazı | "text tiny and unreadable" |
   | Kulaklık ve ahize birlikte | "headset only, handset in cradle" |
   | Arka planda çocuk | "no children" |
   | Hedef ülkeye uymayan sokak ya da mimari | Hedef ülkenin mimarisini tarif eden bir ifade (ör. "typical <ÜLKE> apartment buildings") |

2. Logo ayrı bir adımda ve sahneye uygun yere (ekran, kupa, tabela, defter) eklenir. Ekrana logo koymak bazen "ekranda yazı" hatası üretir; o zaman başka yer seç.
3. Marka yüzü kullanılacaksa yalnız açık ve yazılı izni olan kişilerin referans fotoğrafları kullanılır. Bu fotoğraflar repoya, dokümana ve paylaşılan klasöre konmaz; yalnız üreten kişinin makinesinde, erişimi kısıtlı bir klasörde durur.
4. Referans yüzün saç ve yaş gibi özellikleri her görselde biraz değişebilir. Bu yüzden alt metne saç, yaş, ten gibi kişisel özellikler yazılmaz; sahne ve eylem yazılır.
5. Her görsel yayından önce gözle kontrol edilir: yazı, logo, el, parmak, yüz tekrarları.

---

## J. Örnek karar kaydı

Kendi sitenizde aynı sorularla karşılaşacaksınız. Aşağıdaki tablo önerilen varsayılanları ve gerekçelerini verir. Kendi kararlarınızı aynı düzende kaydedin.

| Karar | Önerilen varsayılan | Gerekçe |
|---|---|---|
| Yapay zekâ eğitim ve arama botlarına izin | İzin ver (robots.txt ve CDN bot politikası) | Hedef yapay zekâ cevaplarında anılmaksa botları engellemek kendi ayağına sıkmaktır. CDN'in yönetilen robots.txt'si varsa sitenin kendi dosyasıyla çelişip çelişmediğini kontrol et. |
| `aggregateRating` / puan şeması | Ekleme | Sitenin kendi topladığı puanı göstermek Google kurallarına aykırıdır; sahte puan asla. Geçersiz şema uyarısı alıyorsan yazılım ürünleri için `SoftwareApplication` yerine `Service` şeması düşün. |
| Aynı sorgu için ikinci sayfa | Açma | Var olan sayfa sorguyu karşılıyorsa ikinci sayfa yamyamlık yapar; mevcut sayfayı iç bağlantıyla güçlendir. |
| Veri / istatistik sayfası | Kamu verisiyle yap | Kendi verin küçük ya da temsil edici değilse (birkaç büyük müşteriye yığılmışsa) kamu kurumu raporlarını kullan, güncelleme tarihini takvime yaz. |
| Karşılaştırma sayfaları | Yalnız rakip sorgusunun hacmi olan dillerde | Hacim ülkeye göre çok değişir. Hacmi olmayan dilde açılacaksa amacı ürün anlatımı olmalı, trafik beklentisi değil. |
| Metin/HTML oranı uyarısı | Hafiflet ve gerçek içerik ekle; doğası gereği kısa sayfalarda uyarıyı kabul et | Dolgu içerik sıralamaya yaramaz, okuru yorar. |
| Okunabilirlik uyarıları | Uzun ve karmaşık cümleleri sadeleştir | Hem okur hem yapay zekâ cevapları kısa, net cümleleri daha kolay alıntılar. |
| Ücretli yerleşim (listelerde sponsorlu yer) | Bütçeye göre; etiketli olmak şartıyla | Etiketsiz ücretli bağlantı arama motoru kurallarına aykırıdır. |
| Wikipedia maddesi | Bağımsız basın haberi olmadan açma | Kaynaksız madde silinir. Önce Wikidata kaydı aç; Wikipedia için bağımsız kaynak birikmesini bekle. |
