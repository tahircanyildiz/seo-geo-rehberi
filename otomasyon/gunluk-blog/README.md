# Günlük blog otomasyonu

Her gün bir blog yazısı taslağı üreten, otomatik denetleyen, **insan onayını bekleyen** ve onaylananı yayın saatinde yayınlayan otomasyon. macOS (launchd) ve Linux (cron) üzerinde çalışır. Taslağı Claude Code yazar; denetim, servise ekleme ve yayın bu klasördeki betiklerle yapılır.

Onaysız yayın yoktur. Otomasyon taslak üretir, kararı insan verir.

---

## 1. Akış

```
zamanlayıcı (her 30 dk)
  │
  ├─ saati gelen ONAYLI taslak var mı? ── evet ─→ görselleri yükle → yayınla → IndexNow → dizin kuyruğuna ekle
  │                                                → 5 dk sonra canlı doğrulama → bildirim
  │
  └─ yayın saatinden sonra, sıradaki gün için taslak gerekiyor mu? (günlük deneme sınırı içinde)
        └─ evet ─→ Claude Code (PROMPT.md) ─→ <gün>-<slug>/ klasörü: post.html, meta.json, sources.md, SUMMARY.md
                     │                         (uygun konu yoksa <gün>-atlandi/SUMMARY.md)
                     ├─ görsel planından görsel üret (isteğe bağlı)
                     ├─ denetimler: yapı/meta · iddia · yamyamlık · bağlantılar
                     │     └─ kaldıysa → "denetimden kaldı" bildirimi (düzelt → run.sh --denetle)
                     └─ geçtiyse → blog servisine TASLAK olarak ekle → onizleme.html → "onay bekliyor" bildirimi

insan: onizleme.html'e bakar → run.sh --onayla <klasör> → yazı yayın gününün yayın saatinde yayınlanır
```

## 2. Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `run.sh` | Ana betik: zamanlayıcı modu, elle taslak, yeniden denetim, onay, yayın, durum, ortam kontrolü |
| `kuyruk.mjs` | Yayın sırası: hangi gün için taslak gerekiyor, hangisi onay bekliyor, hangisinin saati geldi, kategori kotaları |
| `PROMPT.md` | Yapay zekâ ajanının talimatı (şablon; "Site ve okur" bölümünü siz doldurursunuz) |
| `kur.sh` | Siteyi `~/.gunluk-blog/<site>/` altına kurar, günceller, zamanlayıcıyı başlatır ya da durdurur |
| `ayarlar.ornek.env` | Gizli olmayan ayarlar şablonu |
| `gizli.ornek.env` | Anahtarlar şablonu (izin 600, git'e girmez, ajana verilmez) |
| `launchd/gunluk-blog.plist.ornek` | macOS zamanlayıcı şablonu (kur.sh doldurur) |

Kullandığı ortak betikler (`../../betikler/`): `blog-api-istemcisi.mjs`, `check-claims.mjs`, `check-overlap.mjs`, `canli-dogrulama.mjs`, `gemini-gorsel.mjs`. Kural dosyaları (`../../sablonlar/`): `IDDIALAR-sablonu.md`, `KONULAR-sablonu.md`, `SAYFALAR-sablonu.md`.

## 3. Kurulum

Gereksinimler: Node.js 20.12+, [Claude Code](https://docs.claude.com/en/docs/claude-code/overview) (`claude` komutu), bash, curl. Görsel üretimi için ayrıca `sharp` paketi ve bir Gemini API anahtarı.

Blog servisiniz 06'daki örnek şemaya uymalı ya da `blog-api-istemcisi.mjs` içindeki küçük fonksiyonlar servisinize göre uyarlanmalı ([06](../../06-blog-uretim-hatti.md)).

```bash
# 1) Kur (dosyaları ~/.gunluk-blog/ornek-site/ altına kopyalar; var olan ayar ve kural dosyalarına dokunmaz)
bash otomasyon/gunluk-blog/kur.sh ornek-site

# 2) Doldur
#    ~/.gunluk-blog/ornek-site/ayarlar.env        site adresi, blog servisi, saat, kategori kotaları, görsel ayarları
#    ~/.gunluk-blog/ornek-site/gizli.env          BLOG_API_KEY, GEMINI_API_KEY, INDEXNOW_ANAHTARI, Claude oturum anahtarı
#    ~/.gunluk-blog/ornek-site/kurallar/          IDDIALAR.md, KONULAR.md, SAYFALAR.md (05'e göre)
#    ~/.gunluk-blog/ornek-site/otomasyon/PROMPT.md  "Site ve okur" bölümü

# 3) Claude Code'un gözetimsiz çalışması için uzun ömürlü oturum anahtarı alın ve gizli.env'e yazın
claude setup-token          # çıkan değeri CLAUDE_CODE_OAUTH_TOKEN= satırına yazın (ya da ANTHROPIC_API_KEY kullanın)

# 4) Kontrol (anahtar değerlerini göstermez, yalnız "tanımlı / boş" yazar)
bash ~/.gunluk-blog/ornek-site/otomasyon/run.sh --kontrol

# 5) İlk taslağı elle üretin ve sonucu okuyun
bash ~/.gunluk-blog/ornek-site/otomasyon/run.sh --taslak

# 6) İyi görünüyorsa zamanlayıcıyı başlatın
bash otomasyon/gunluk-blog/kur.sh ornek-site --zamanlayici-kur
```

Linux'ta `--zamanlayici-kur` launchd yerine eklenecek cron satırını yazar:

```
*/30 * * * * /usr/bin/env bash $HOME/.gunluk-blog/ornek-site/otomasyon/run.sh --zamanlayici >> $HOME/.gunluk-blog/ornek-site/kayitlar/cron.log 2>&1
```

**Neden `~/.gunluk-blog`?** macOS, zamanlayıcının başlattığı işlerin Masaüstü, Belgeler ve İndirilenler klasörlerine erişimini engeller. Otomasyon bu yüzden repodan ayrı bir kopyadan çalışır. Repoyu güncelledikten sonra `kur.sh <site>` yeniden çalıştırılır; betikler güncellenir, sizin dosyalarınız korunur. Otomasyon çalışırken (kilit varken) güncelleme yapılmaz.

Aynı makineye birden çok site kurulabilir: her site kendi klasörü, kendi ayarları ve kendi zamanlayıcısıyla çalışır.

## 4. Günlük kullanım

| İş | Komut |
|---|---|
| Yayın sırasını gör | `run.sh --durum` |
| Onay bekleyen taslağı incele | `<taslaklar>/<gün>-<slug>/onizleme.html` ve `SUMMARY.md`, `marka-cumleleri.md`, `denetim-sonucu.txt` |
| Onayla | `run.sh --onayla <klasör>` (ör. `2027-01-15-ornek-yazi`) |
| Onaylananı beklemeden yayınla | `run.sh --yayinla <klasör>` |
| Denetimden kalanı düzeltip yeniden denetle | dosyaları düzelt → `run.sh --denetle <klasör>` |
| Şimdi taslak üret (sıradaki boş gün) | `run.sh --taslak` |
| Belirli bir güne ek taslak | `run.sh --taslak 2027-01-20` |
| Ortamı kontrol et | `run.sh --kontrol` |
| Zamanlayıcıyı durdur | `kur.sh <site> --kapat` |

Bir taslağı reddetmek için klasörünü silin ya da taşıyın; blog servisindeki taslak kaydını servisin panelinden silin.

### Taslak durumları

| Durum | Ne demek | Günü tutar mı |
|---|---|---|
| yarım | Ajan bitirmedi ya da hata verdi | Hayır; sonraki deneme aynı gün için yeniden üretir |
| denetimden kaldı | Otomatik denetimlerden biri geçmedi (`denetim-sonucu.txt`) | Hayır |
| onay bekliyor | Servise taslak olarak eklendi, insan onayı bekliyor | Evet |
| onaylandı | Yayın günü yayın saatinde yayınlanacak | Evet |
| yayında | Yayınlandı (`meta.json` içinde `published`) | Evet |
| atlandı | O gün için uygun konu bulunamadı (`<gün>-atlandi/SUMMARY.md`) | Evet |

### Yayın günü nasıl belirlenir

- Her güne bir yazı. Taslak normalde ertesi gün için hazırlanır (`ON_HAZIRLIK_GUN`). `HAFTA_SONU_ON_HAZIRLIK=1` ise cuma ve cumartesi pazartesiye kadar hazırlanır; hafta sonu yazıları cuma onaylanabilir.
- Bugünün yazısı yoksa `SON_TASLAK_SAATI`'ne kadar bugün için de hazırlanır; onaylanınca hemen yayınlanır.
- Geç onaylanan (günü geçmiş) yazı bugünden itibaren ilk boş güne kayar.
- `BEKLEYEN_SINIRI` kadar taslak onay bekliyorsa yenisi üretilmez (güncel konular bayatlamasın).
- Zamanlayıcı günde en fazla `GUNLUK_DENEME_SINIRI` kez taslak dener. Elle `--taslak` bu sayacı doldurmaz.
- Bilgisayar yayın saatinde kapalıysa yazı, açıldığında yayınlanır.
- Kategori kotası takvime göre sayılır: hedef gün ve önceki 6 gün (`kuyruk.mjs kategoriler <gün>`).

## 5. Güvenlik sınırları

- **Ajan yalnız taslak klasörüne yazar.** Kural dosyalarını, betikleri ve taslakları okuyabilir; `gizli.env` ve `ayarlar.env` dosyalarını okuyamaz.
- **Ajan hiçbir şey yayınlayamaz.** Taslak oluşturma, yayın, güncelleme ve onay komutları ajana yasak; `curl`, `ssh`, `scp`, `git push` yasak. İzin modu `dontAsk`: listede olmayan her araç reddedilir.
- **Ajanın ortamında gizli değer yoktur.** Yalnız Claude Code oturum anahtarı verilir. Blog yazma anahtarı ve görsel API anahtarı yalnız ihtiyaç duyan komuta (`olustur`, `yayinla`, `gemini-gorsel`) `ENV_DOSYASI` olarak gider.
- **Yayın yalnız `approved.json` olan taslak için yapılır.** Aynı taslağı iki yerden aynı anda yayınlamayı taslak başına kilit engeller.
- **Web sayfalarındaki talimatlar veri sayılır.** PROMPT.md bunu ajana açıkça söyler; yine de onay ekranında marka cümlelerini ve kaynakları okuyun.
- Yollarda boşluk olmasın: izin kuralları boşluklu yolda çalışmaz (kur.sh kontrol eder).

## 6. Uyarlama

| İhtiyaç | Ne yapılır |
|---|---|
| Blog servisiniz farklı | `blog-api-istemcisi.mjs` içindeki `blogIstemcisi`, `taslakOlustur`, `yayinla` fonksiyonlarını servisinize göre değiştirin; komut satırı arayüzü aynı kalırsa otomasyon değişmez. |
| Görseller sunucuya dosya olarak gidiyor | `GORSEL_YUKLEME_KOMUTU` (rsync, scp, s3 cp). `{klasor}` yerine taslağın `images/` klasörü konur. Görseller yüklendikten **sonra** denetlenir; yüklemeden önce görsel adresine istek atılmaz (CDN 404'ü önbelleğe alır). |
| Görsel üretmek istemiyorum | `GORSEL_URET=yok`. Ajan görsel adlarını ve ne göstermesi gerektiğini SUMMARY.md'ye yazar; görselleri `images/` klasörüne koyup `run.sh --denetle <klasör>` çalıştırırsınız. |
| Bildirim Slack / Teams'e gitsin | `BILDIRIM_KOMUTU` olarak iki argüman (başlık, metin) alan kendi betiğinizi verin. |
| İkinci dil | Ayrı bir site kurulumu yapın (`kur.sh ornek-site-en`), `YAZI_DILI=en`, kendi kural dosyalarıyla. İki dil aynı kurulumda karıştırılmaz. |
| Yazı yapısı farklı | PROMPT.md'deki iskeleti ve `SINIF_ONEKI`'ni değiştirin; `blog-api-istemcisi.mjs denetle` zorunlu bölümleri `ZORUNLU_BOLUMLER` listesinden okur. |
| Başka bir yapay zekâ ajanı | `run.sh` içindeki `taslak_uret` fonksiyonunda yalnız ajan çağrısı değişir; çıktı sözleşmesi (`post.html`, `meta.json`, `SUMMARY.md`) aynı kalmalı. |

## 7. Sorun giderme

| Belirti | Bakılacak yer / neden | Ne yapılır |
|---|---|---|
| Günlerdir taslak gelmiyor, günlük dosyası da yok | Bayat kilit (`kayitlar/.kilit`) ya da zamanlayıcı çalışmıyor | `run.sh --kontrol`. Kilit sahibi yaşamıyorsa run.sh kilidi kendisi temizler; zamanlayıcı yüklü mü (`launchctl list | grep gunluk-blog` ya da `crontab -l`) bakın. |
| "Bütün günlerin taslağı var" ama hiçbiri onaylanmadı | `BEKLEYEN_SINIRI` doldu | Bekleyenleri onaylayın ya da klasörlerini silin. |
| Her gün "uygun konu bulunamadı" | Kategori kotaları dolu ya da ilgi şartı çok dar | `kuyruk.mjs kategoriler <gün>`; KONULAR.md'ye kalıcı konu listesi ekleyin. |
| Taslak hep yamyamlıktan kalıyor | Konu listesi tükendi ya da korunan sorgular çok geniş | KONULAR.md'yi genişletin; `denetim-sonucu.txt`'deki slug ve sorguya bakın. |
| "Taslak servise eklenemedi" | Yazma anahtarı yanlış ya da servis kapalı | `run.sh --kontrol`; anahtar yenilendiyse gizli.env'i güncelleyin. Aynı anahtarı başka bir istemci de kullanıyorsa yenileme onu da keser. |
| Yayından sonra sayfa "bulunamadı" ya da `noindex` | Yayından önce adrese istek atıldı ve 404 önbelleğe alındı | Sayfayı yeniden üretin; yayından önce yeni adrese istek atan adımları kaldırın. |
| Zamanlayıcı "Claude Code bulunamadı" | Zamanlayıcının PATH'i kısa | `ayarlar.env` içinde `CLAUDE_BIN` tam yolunu verin (`command -v claude`). |
| Ajan "izin reddedildi" diye duruyor | PROMPT.md'de izin listesinde olmayan bir komut isteniyor | İsteği kaldırın ya da `run.sh` içindeki `izinli` listesine dar kapsamlı bir kural ekleyin; geniş kural (`Bash(*)`) eklemeyin. |
| Sunucuya bağlanırken "Host key verification failed" | `known_hosts` değişti | Parmak izini doğrulayıp kaydı geri ekleyin; otomasyona ayrı bir `known_hosts` verin. |

## 8. Maliyet

- Claude Code: taslak başına bir oturum (araştırma + yazım + denetim düzeltmeleri). Abonelik planında oturum anahtarıyla, API'de kullanım başına ücretlendirilir.
- Görsel üretimi: taslak başına 3 görsel (ve logo bindirmesi varsa 3 ek çağrı).
- Denetimler ve kuyruk yerel çalışır; ek ücret yok.

Lisans: kod MIT, bu metin CC BY 4.0 (repo kökündeki LICENSE dosyaları).
