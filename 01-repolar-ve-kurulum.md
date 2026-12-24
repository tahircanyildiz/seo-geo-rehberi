# 01. Repolar ve kurulum

Bu bölüm, SEO/GEO çalışmasında kullanılan açık kaynak skill setlerini, bunları bir makineye nasıl kuracağınızı, nasıl güncelleyip kaldıracağınızı ve hangi API anahtarının neyi açtığını anlatır. Kurulum herhangi bir web sitesinde (SaaS ürünü, klinik sitesi, e-ticaret mağazası, kurumsal site) aynı şekilde çalışır. Aşağıdaki her komut kopyalanıp çalıştırılabilir; sitenize özel yerler yer tutucuyla yazıldı.

| Yer tutucu | Anlamı | Örnek |
|---|---|---|
| `<ALAN_ADI>` | Sitenizin alan adı, `https://` olmadan | `ornek.com` |
| `<SITE_ANAHTARI>` | Sitenin kısa adı; profil klasörü, çalışma klasörü ve (kullanıyorsanız) içerik/blog servisinizdeki site kimliğiyle aynı tutun | `ornek` |
| `<REPO>` | Sitenin kaynak kodu reposunun yerel yolu | `~/kod/ornek-site` |
| `<GA4_PROPERTY_ID>` | GA4 mülk numarası (yalnız rakam) | `123456789` |

Kural: Bu belgede hiçbir gerçek anahtar, şifre ya da hesap bilgisi yok. Siz de kendi kopyanıza yazmayın. Anahtarların nereye konduğu 7. bölümde.

---

## İçindekiler

1. [Özet: hangi repo, ne işe yarar, öneri](#1-özet-hangi-repo-ne-işe-yarar-öneri)
2. [Ön koşullar: gereken araçlar](#2-ön-koşullar-gereken-araçlar)
3. [Önerilen klasör düzeni](#3-önerilen-klasör-düzeni)
4. [İki yol: minimum kurulum ve tam kurulum](#4-iki-yol-minimum-kurulum-ve-tam-kurulum)
5. [Repo repo kurulum, güncelleme, kaldırma](#5-repo-repo-kurulum-güncelleme-kaldırma)
6. [Kurulum sırası ve çakışmalar](#6-kurulum-sırası-ve-çakışmalar)
7. [API anahtarları: ne açar, nereye konur](#7-api-anahtarları-ne-açar-nereye-konur)
8. [Anahtar yoksa ne çalışır, ne çalışmaz](#8-anahtar-yoksa-ne-çalışır-ne-çalışmaz)
9. [Claude in Chrome: panellerde tarayıcı işleri](#9-claude-in-chrome-panellerde-tarayıcı-işleri)
10. [Birden çok site düzeni](#10-birden-çok-site-düzeni)
11. [Kurulum sonrası doğrulama listesi](#11-kurulum-sonrası-doğrulama-listesi)
12. [Sürüm sabitleme ve güncelleme takvimi](#12-sürüm-sabitleme-ve-güncelleme-takvimi)
13. [Her şeyi kaldırma](#13-her-şeyi-kaldırma)
14. [Sık karşılaşılan sorunlar](#14-sık-karşılaşılan-sorunlar)
15. [Ek A: tek seferlik kurulum betikleri](#ek-a-tek-seferlik-kurulum-betikleri)
16. [Ek B: kendi ortamınızda kontrol edilecekler](#ek-b-kendi-ortamınızda-kontrol-edilecekler)

---

## 1. Özet: hangi repo, ne işe yarar, öneri

Sürümler bu rehberin yazıldığı tarihteki durumu yansıtır. Kurmadan önce GitHub'daki güncel sürümü kontrol edin (komutlar 12. bölümde).

| Repo | GitHub adresi | Ne işe yarar | Yazım tarihindeki son sürüm | Lisans | Öneri |
|---|---|---|---|---|---|
| claude-seo | https://github.com/AgriciDaniel/claude-seo | Asıl araç seti. Site geneli ve tek sayfa denetimi, teknik SEO, içerik/E-E-A-T, şema, site haritası, GEO, kümeleme, SXO, karşılaştırma sayfası, programatik SEO, drift izleme, Google API'leri, PDF/HTML/XLSX rapor. 60'tan fazla Python betiği, paralel alt ajanlar. | v3.0.0 (2.x sürümlerinden kırıcı değişiklikler var, aşağıda) | MIT | Kurun. Herkes için temel. |
| aaron-marketing-skills | https://github.com/aaron-he-zhu/aaron-marketing-skills | 120 pazarlama skill'i; bu rehber yalnız 16 SEO/GEO skill'ini kapsar. En iyi karar çerçeveleri burada: anahtar kelime öncelik formülü, niyet sınıflandırması, CORE-EEAT (80 madde içerik kapısı), CITE (40 madde alan adı güveni), karşılaştırma ve programatik sayfa kuralları, iç bağlantı eşikleri, ölçüm ritmi. Anahtarsız yardımcı betikler (Google Autocomplete, tarama, iç bağlantı grafiği, PSI, Wikidata). | v20.2.0 | Apache-2.0 | Kurun (yalnız 16 SEO/GEO skill'i). Yöntem kaynağı. |
| geo-seo-claude | https://github.com/zubair-trabzada/geo-seo-claude | GEO odaklı hızlı kontroller: alıntılanabilirlik puanı, AI tarayıcı erişimi, llms.txt doğrulama/üretme, marka anılma taraması, platform bazlı puan cetvelleri, JSON-LD şablonları. Ajans CRM ve teklif araçları da içerir. | Sürüm etiketi yok (yalnız `main` dalı) | MIT | Tam kurulumda kurun. Puanları Türkçe sayfalarda düzeltmeyle okuyun (bkz. 02). |
| SEO-GEO-AEO-Skill | https://github.com/SNLabat/SEO-GEO-AEO-Skill | Tek dosyalık SEO/GEO/AEO denetim skill'i (`seo-geo-aeo`), Word/PDF rapor üretmeye çalışır. | Etiket yok; README'de 1.0.0 | Lisans dosyası yok | Kurmanız gerekmez. AEO kontrol listesi 02'de özetlendi; rapor kısmı Claude Code'da çalışmıyor. |
| seo-geo-claude-skills | https://github.com/aaron-he-zhu/seo-geo-claude-skills | Yalnız yönlendirme reposu. Skill'ler aaron-marketing-skills'e taşındı; eski hat `v9.9.12` etiketinde donduruldu. | v9.9.12 (dondurulmuş) | Apache-2.0 | Kurmayın. Aramada karşınıza çıkarsa aaron-marketing-skills'e gidin. |

**Lisans notu (ticari kullanım):** MIT ve Apache-2.0 lisanslı repolar ticari işte (kendi siteniz ya da müşteri işi) kullanılabilir; lisans metnini ve telif notunu korumanız yeterlidir, Apache-2.0'da ayrıca değişiklik yaptığınız dosyalarda bunu belirtmeniz gerekir. **Lisans dosyası olmayan bir repo** (tablodaki SEO-GEO-AEO-Skill gibi) varsayılan olarak "tüm hakları saklı" sayılır: okuyabilirsiniz, ama kopyalayıp ticari işte kullanmadan ya da dağıtmadan önce sahibinden yazılı izin alın. Bu rehberin kendi kodu MIT, metinleri CC BY 4.0'dır (kökteki LICENSE dosyaları). Bu bilgi hukuki tavsiye değildir; lisanslar değişebilir, kurmadan önce repodaki güncel lisans dosyasına bakın.

Aynı aileden iki isteğe bağlı repo (yalnız bilgi): `AgriciDaniel/claude-blog` (claude-seo'nun `/seo cluster execute` komutu kuruluysa yazıları bununla yazar) ve `AgriciDaniel/banana-claude` (claude-seo'nun görsel üretim eklentisi). Blog yazılarını ayrı bir üretim hattıyla üretiyorsanız ([06-blog-uretim-hatti.md](06-blog-uretim-hatti.md)) bu ikisine gerek yoktur.

### Hangi sürümü kurmalı?

- **claude-seo:** Yazım tarihindeki son sürüm v3.0.0. 2.x sürümlerinden geçerken bilmeniz gereken kırıcı değişiklikler:
  - Ahrefs, SE Ranking ve Profound eklentileri (`/seo ahrefs`, `/seo seranking`, `/seo profound`) kaldırıldı.
  - Moz ve Keywords Everywhere backlink istemcileri kaldırıldı. Ücretli veri sağlayıcı olarak yalnız DataForSEO kaldı.
  - Denetim verisi doğrulama kapısı (`validate_audit_data.py`) ölçülmüş hacim kaynağı olarak artık yalnız GSC, Google Ads Keyword Planner, Bing Webmaster, GA4 ve DataForSEO'yu kabul ediyor. Semrush etiketli hacimler v3.0.0'da `audit-data.json` içine giremez. Semrush rakamlarını kendi plan belgelerinizde tutun.
  - Elle kurulumda artık bir manifest dosyası tutuluyor; kaldırma betiği yalnız claude-seo'nun kurduğu skill'leri siliyor (2.x sürümlerinde `~/.claude/skills/seo-*` ile başlayan her klasörü siliyordu, başka setlerin skill'leri dahil).
  - Yeni `/seo publish` komutu (`seo-publish` skill'i) geldi.
  - **Öneri:** Yeni kurulumlarda v3.0.0. Ahrefs, SE Ranking, Profound, Moz ya da Keywords Everywhere anahtarı kullanmıyorsanız çalışma şekliniz değişmez. Bu servislere bağlı bir akışınız varsa bir süre 2.x'te kalabilirsiniz: `CLAUDE_SEO_TAG=v2.7.1` ile kurun (5.1). Yeni sürümü ekibe açmadan önce bir makinede deneyin (12. bölüm).
- **aaron-marketing-skills:** Yazım tarihindeki son etiket v20.2.0. Kurarken en son etiketi kontrol edin ve ekipte herkesin aynı etiketi kurmasını sağlayın.
- **geo-seo-claude:** Sürüm etiketi yok. Kurup test ettiğiniz commit'e sabitleyin (`<GEO_COMMIT>`; 5.3).

---

## 2. Ön koşullar: gereken araçlar

| Araç | Gerekli sürüm | Ne için | Zorunlu mu |
|---|---|---|---|
| Claude Code | claude-seo için 1.0.33 ve üstü; isteğe bağlı `seo-cockpit` eklentisi için 2.1.287 ve üstü | Skill'leri ve ajanları çalıştıran ortam | Evet |
| Git | Herhangi güncel sürüm | Repoları indirmek | Evet |
| Python | claude-seo: 3.11-3.14. geo-seo-claude: 3.10 ve üstü. aaron betikleri: 3.9 ve üstü (yalnız standart kütüphane) | Betikler. Her set kendi sanal ortamını (`.venv`) kurar, sistem Python'una dokunmaz. | Evet |
| Node.js | claude-seo kancaları için herhangi güncel sürüm; MCP kullanan eklentiler (DataForSEO, Firecrawl) ve Unlighthouse için 22 ve üstü | claude-seo'nun güvenlik ve bütçe kancaları `node` ile başlar; Node yoksa kancalar çalışmaz ve araç çağrıları korumasız geçer. | Evet |
| gh (GitHub CLI) | Güncel | Repo bilgisini okumak, PR açmak | Önerilir |
| Google Chrome + Claude in Chrome eklentisi | Güncel | Search Console, GA4, Semrush, Bing Webmaster gibi panellerde tarayıcı işleri | Önerilir (anahtarsız çalışmanın ana yolu) |
| uv | İsteğe bağlı | geo-seo-claude kurulumunu hızlandırır; yoksa standart `venv` + `pip` kullanılır | Hayır |
| pandoc | İsteğe bağlı | Yalnız `geo-report-pdf` için | Hayır |

macOS'ta sistemle gelen Python (3.9) yetmez; Homebrew ile yeni sürüm kurun.

### macOS (Homebrew)

```bash
# Homebrew yoksa: https://brew.sh adresindeki tek satırlık komutla kurun.
brew install git python@3.12 node@22 gh
brew install pandoc        # isteğe bağlı, yalnız geo-report-pdf için
gh auth login              # GitHub hesabınızla giriş (isteğe bağlı)
```

### Linux (Debian/Ubuntu)

```bash
sudo apt update
sudo apt install -y git python3 python3-venv python3-pip curl
# Node 22+: dağıtımınızın paketi eskiyse nvm kullanın (https://github.com/nvm-sh/nvm).
# nvm'in kurulum betiğini indirip okuyun, sonra çalıştırın; ardından:
nvm install 22 && node --version
# gh için: https://github.com/cli/cli/blob/trunk/docs/install_linux.md
```

### Claude Code

```bash
npm install -g @anthropic-ai/claude-code   # ya da Anthropic'in resmî kurulum sayfasındaki yerel kurulum
claude --version
```

### Kontrol komutu (hepsini tek seferde)

```bash
for c in claude git python3 node gh; do printf '%-8s ' "$c"; command -v "$c" >/dev/null && "$c" --version 2>&1 | head -1 || echo "YOK"; done
python3 -c 'import sys; assert sys.version_info >= (3,11), "Python 3.11+ gerekli"; print("Python sürümü uygun")'
```

### Windows

- claude-seo: PowerShell'de `install.ps1` (5.1).
- geo-seo-claude: yalnız Git Bash içinde `install-win.sh` (PowerShell ya da CMD değil).
- aaron betikleri: Python yüklüyse aynı şekilde çalışır. Ek A'daki kurulum betiği bash gerektirir; Git Bash ya da WSL kullanın.
- Windows kurulumlarını ekibe açmadan önce bir makinede baştan sona deneyin (Ek B).

---

## 3. Önerilen klasör düzeni

```text
~/seo-araclari/                      # repoların klonları (iCloud/Dropbox DIŞINDA tutun)
  claude-seo/
  aaron-marketing-skills/            # 16 skill buradaki betiklere ve referanslara bağlanır, SİLMEYİN
  geo-seo-claude/
~/.claude/skills/                    # Claude Code'un okuduğu kullanıcı skill'leri
  seo/  seo-*/                       # claude-seo (elle kurulumda)
  geo/  geo-*/                       # geo-seo-claude (+ aaron'un geo-content-optimizer'ı)
  keyword-research/ ...              # aaron'un 16 skill'i
~/.claude/agents/                    # alt ajan tanımları (seo-*.md, geo-*.md)
~/.config/claude-seo/                # claude-seo anahtar dosyaları (0600), git'e asla girmez
  profiles/<SITE_ANAHTARI>/          # site başına ayrı Google hesabı/mülkü (10. bölüm)
~/.cache/claude-seo/drift/           # seo-drift taban çizgileri (SQLite)
~/.geo-prospects/                    # geo-seo-claude CRM verisi (kullanırsanız)
~/seo-calisma/<SITE_ANAHTARI>/       # denetim çıktıları burada üretilsin
```

Neden böyle:

- **Klonları bulut eşitlemesi dışında tutun.** Masaüstü/Belgeler klasörü iCloud'a (ya da benzer bir servise) eşitleniyorsa dosyalar "yalnız bulutta" kalabilir ve git kilitlenir. Bu sık yapılan bir hatadır.
- **aaron klonunu silmeyin.** Ek A'daki kurulum, 16 skill'in içindeki bağlantıları ve betik yollarını bu klasöre bağlar.
- **Denetimleri ayrı bir çalışma klasöründe başlatın.** claude-seo çıktıyı çalıştığınız klasöre yazar (`<ALAN_ADI>-audit/`, `cluster-plan.md` gibi), aaron skill'leri `memory/` klasörü açar, geo-seo-claude `GEO-*.md` dosyaları yazar. Bunlar site reposuna girmesin. Site reposunda çalışmanız gerekirse:

```bash
cd <REPO>
printf '%s\n' '*-audit/' 'memory/' 'GEO-*.md' 'cluster-*' 'FULL-AUDIT-REPORT.md' 'ACTION-PLAN.md' >> .git/info/exclude
```

`.git/info/exclude` yereldir; `.gitignore` gibi repoya işlenmez.

---

## 4. İki yol: minimum kurulum ve tam kurulum

| | Minimum kurulum | Tam kurulum |
|---|---|---|
| Kimin için | Pazarlamacılar, ilk deneme, tek site | Geliştiriciler, SEO sorumlusu, birden çok site |
| Kurulanlar | Araçlar (2. bölüm), claude-seo (eklenti yolu), aaron'un 16 SEO/GEO skill'i, Claude in Chrome | Minimumdakiler + geo-seo-claude (+ Playwright), Google API (anahtar + servis hesabı/OAuth + GA4), Bing Webmaster + IndexNow, isteğe bağlı DataForSEO / Firecrawl / Unlighthouse, pandoc, site başına profil |
| API anahtarı | Yok | Google (ücretsiz), Bing (ücretsiz); DataForSEO ve Firecrawl ücretli/kredili |
| Süre (tahmin) | 15-20 dakika | 1-2 saat (Google Cloud kurulumu dahil) |
| Neler açılır | Site geneli ve tek sayfa denetimi, şema, GEO kontrolleri (WebSearch vekili), kümeleme, SXO, karşılaştırma ve programatik sayfa planı, anahtar kelime yöntemi (hacim GSC ve Autocomplete'ten), Chrome ile GSC/GA4/Semrush okuma | Bunlara ek: gerçek Core Web Vitals saha verisi (CrUX), GSC sorgu ve URL denetimi API ile, GA4 organik trafik, Bing verisi ve IndexNow gönderimi, ücretli SERP/hacim verisi (DataForSEO), JS ağır sitelerde tam tarama (Firecrawl), çok sayfalı Lighthouse |
| Önerilen başlangıç | Çoğu ekip için yeterli bir başlangıç: claude-seo + aaron (+ isterseniz geo-seo-claude), hiçbir API anahtarı olmadan. GSC, GA4, Bing ve Semrush'ı Chrome'dan okursunuz. | Veriyi otomatikleştirmek, düzenli rapor üretmek ya da birden çok siteyi yönetmek isteyen ekipler için. Anahtarlar sonradan da eklenebilir. |

Komutlar: minimum için Ek A.1, tam için Ek A.2.

---

## 5. Repo repo kurulum, güncelleme, kaldırma

### 5.1 claude-seo (AgriciDaniel)

**Ne kurar:** 2.7.x sürümünde 29 çekirdek skill (`seo` yönlendiricisi + `seo-*`) ve eklentilerle gelen 6 skill (toplam 35 `seo*` klasörü), 21 alt ajan tanımı (`~/.claude/agents/seo-*.md`, hepsi Sonnet modelinde), Python betikleri, şema şablonları, kancalar. v3.0.0'da çekirdeğe `seo-publish` girdi; Ahrefs, SE Ranking ve Profound skill'leri çıktı.

#### Yol A: Claude Code eklentisi olarak (önerilen)

Claude Code içinde:

```text
/plugin marketplace add AgriciDaniel/claude-seo
/plugin install claude-seo@agricidaniel-claude-seo
/seo setup
```

Aynısı kabuktan:

```bash
claude plugin marketplace add AgriciDaniel/claude-seo
claude plugin install claude-seo@agricidaniel-claude-seo
# sonra Claude Code içinde: /seo setup
```

- `/seo setup` kendi Python ortamını ve başsız Chromium'u Claude'un eklenti veri klasörüne kurar; sistemin geri kalanına dokunmaz. Eklenti kurulumu kendisi paket yöneticisi çalıştırmaz, bu adım zorunlu.
- `/seo doctor` hiçbir şeyi değiştirmeden ortamı kontrol eder.
- **Eklenti yolunun farkı:** Kancalar (anahtar dosyalarına erişimi engelleyen güvenlik koruması, DataForSEO harcama/bütçe koruması, PostHog salt okuma koruması) yalnız eklenti kurulumunda devreye girer. Elle kurulumda kanca dosyaları kopyalanır ama çalışmaz.

#### Yol B: Elle kurulum

```bash
mkdir -p ~/seo-araclari && cd ~/seo-araclari
git clone --depth 1 https://github.com/AgriciDaniel/claude-seo.git
less claude-seo/install.sh            # çalıştırmadan önce okuyun
bash claude-seo/install.sh            # betiğin içine sabitlenmiş sürümü indirip kurar
```

- Betik klondan değil, içine sabitlenmiş sürüm etiketinden kurar (ör. 3.0.0 klonunda `v3.0.0`). Klon, betiği okuyabilmeniz için var.
- Belirli bir sürüm için: `CLAUDE_SEO_TAG=v3.0.0 bash claude-seo/install.sh` (eski bir sürüm gerekiyorsa ör. `v2.7.1`).
- Betiğin yaptığı: `~/.claude/skills/seo/` (ana skill, betikler, şemalar, veri, kancalar, eklenti referansları), `~/.claude/skills/seo-*/` (alt skill'ler), `~/.claude/agents/seo-*.md` (ajanlar). Markdown içindeki `${CLAUDE_PLUGIN_ROOT}` yollarını mutlak yola çevirir. Sonunda yalıtılmış Python ortamını kurar (`~/.claude/skills/seo/.venv/`) ve Chromium'u indirir.
- Chromium kurulamazsa kurulum "eksik ama kullanılabilir" biter; yalnız JS ile çizilen sayfaların görüntülenmesi ve ekran görüntüsü çalışmaz.

Kurulumu kontrol:

```bash
ls ~/.claude/skills/seo/SKILL.md
~/.claude/skills/seo/scripts/claude-seo doctor
```

Windows (PowerShell):

```powershell
git clone --depth 1 https://github.com/AgriciDaniel/claude-seo.git
powershell -ExecutionPolicy Bypass -File claude-seo\install.ps1
```

#### İlk kullanım

```bash
mkdir -p ~/seo-calisma/<SITE_ANAHTARI> && cd ~/seo-calisma/<SITE_ANAHTARI>
claude
```

```text
/seo page https://<ALAN_ADI>/fiyatlandirma
/seo audit https://<ALAN_ADI>
```

Skill değişiklikleri yeni açılan Claude Code oturumunda etkin olur. Kurulumdan sonra oturumu yeniden başlatın.

#### Güncelleme

- Eklenti: `claude plugin update claude-seo@agricidaniel-claude-seo` (ya da Claude Code içinde `/plugin` menüsünden). Sonra `/seo setup` ile ortamı tazeleyin.
- Elle kurulum (resmî yol: önce kaldır, sonra kur):

```bash
cd ~/seo-araclari && rm -rf claude-seo
git clone --depth 1 --branch v3.0.0 https://github.com/AgriciDaniel/claude-seo.git
less claude-seo/uninstall.sh claude-seo/install.sh
bash claude-seo/uninstall.sh
bash claude-seo/install.sh
```

**Dikkat (2.x sürümleri, 2.7.1 dahil):** `uninstall.sh`, `~/.claude/skills/seo-*` ile başlayan her klasörü siler. SNLabat'ın `seo-geo-aeo` skill'ini kurduysanız o da gider. v3.0.0'ın kaldırma betiği yalnız kendi manifest'indeki öğeleri siler; manifest'siz eski bir kurulumu kaldırırken yalnız o sürümlerin bilinen adlarını siler.

#### Kaldırma

```bash
# Eklenti kurulumu
claude plugin uninstall claude-seo@agricidaniel-claude-seo
claude plugin marketplace remove agricidaniel-claude-seo

# Elle kurulum
git clone --depth 1 https://github.com/AgriciDaniel/claude-seo.git /tmp/claude-seo-kaldir
bash /tmp/claude-seo-kaldir/uninstall.sh && rm -rf /tmp/claude-seo-kaldir
```

Kaldırma; `~/.config/claude-seo/` içindeki anahtarları, DataForSEO harcama kayıtlarını ve `~/.claude.json` içindeki MCP sunucu kayıtlarını silmez. Bunları kendiniz silin (13. bölüm).

#### Eklentiler (extensions)

Eklentiler canlı veri getirir; hiçbiri zorunlu değil. Kurulum betikleri claude-seo klonunun içinden çalıştırılır ve anahtarı etkileşimli sorar (ekrana yazdırmaz).

| Eklenti | Kurulum | Ne gerekir | Anahtar nereye yazılır | v3.0.0'da |
|---|---|---|---|---|
| DataForSEO | `./extensions/dataforseo/install.sh` | Node 22+, DataForSEO hesabı (ücretli, kullanım başına) | `~/.claude.json` içinde `dataforseo` MCP sunucusunun ortam değişkenleri (`DATAFORSEO_USERNAME`, `DATAFORSEO_PASSWORD`) | Var (tek ücretli sağlayıcı) |
| Firecrawl | `./extensions/firecrawl/install.sh` | Node 22+, Firecrawl anahtarı (eklenti belgesine göre ücretsiz katmanda aylık kredi var; güncel fiyatı servisin sitesinden kontrol edin) | `~/.claude.json` içinde MCP ortamı (`FIRECRAWL_API_KEY`) | Var |
| Bing Webmaster + IndexNow | `./extensions/bing-webmaster/install.sh` | Bing Webmaster API anahtarı; IndexNow anahtarı (32+ karakter) ve anahtar dosyasının adresi | `~/.config/claude-seo/bing-webmaster.json` (0600) | Var |
| Unlighthouse | `./extensions/unlighthouse/install.sh` | Node 22+; anahtar yok | Yok | Var |
| Banana (görsel üretimi) | `./extensions/banana/install.sh` | Gemini API anahtarı (`GOOGLE_AI_API_KEY`), nanobanana MCP | MCP kaydı | Var |
| PostHog | `./extensions/posthog/install.sh` (aslında `claude mcp add --transport http posthog https://mcp.posthog.com/mcp`) | PostHog hesabı | Yerelde anahtar tutulmaz | Var |
| Matomo | `./extensions/matomo/install.sh` | Matomo adresi, token, site no | `matomo.json` (profil klasöründe) ya da `MATOMO_URL`, `MATOMO_API_TOKEN`, `MATOMO_SITE_ID` | Var |
| Shopify | `./extensions/shopify/install.sh` | Yönettiğiniz bir Shopify mağazası | Proje klasöründe `.shopify-env` | Var |
| Ahrefs | `./extensions/ahrefs/install.sh` | Ahrefs API | MCP kaydı | **Kaldırıldı** |
| SE Ranking | `./extensions/seranking/install.sh` | SE Ranking API | `~/.config/claude-seo/seranking.json` | **Kaldırıldı** |
| Profound | `./extensions/profound/install.sh` | Profound API | `~/.config/claude-seo/profound.json` | **Kaldırıldı** |

Örnek:

```bash
cd ~/seo-araclari/claude-seo
./extensions/bing-webmaster/install.sh     # anahtarları sorar, dosyayı 0600 izniyle yazar
claude mcp list                            # MCP eklentilerini kontrol
```

Eklenti kaldırma: `bash ~/seo-araclari/claude-seo/extensions/<ad>/uninstall.sh` ya da MCP için `claude mcp remove <ad>`.

DataForSEO harcama sınırı (yalnız eklenti kurulumunda kanca ile zorlanır; elle kurulumda skill yine maliyeti sorar ama kanca koruması yok):

```text
/seo dataforseo costs config --mode threshold --threshold 0.50
```

#### İsteğe bağlı: seo-cockpit

claude-seo pazar yerinde ikinci bir eklenti: ücretli SEO API çağrılarını bütçeye karşı tutan harcama koruması ve token harcamayan `/seo-spend`, `/seo-doctor` komutları. Claude Code 2.1.287+ ister. Ücretli API kullanmıyorsanız gerekmez.

```text
/plugin install seo-cockpit@agricidaniel-claude-seo
```

---

### 5.2 aaron-marketing-skills (aaron-he-zhu): yalnız 16 SEO/GEO skill'i

**Ne kurar:** Repo 120 skill içerir (anlatı, SEO/GEO, sosyal, e-posta, reklam, influencer, lansman, protokol). SEO/GEO için gereken 16'sı `seo-geo/` altında dört aşamada:

| Aşama | Skill'ler |
|---|---|
| survey (araştır) | keyword-research, competitor-analysis, serp-analysis, content-gap-analysis |
| implement (uygula) | content-writer, geo-content-optimizer, serp-markup-builder, page-play-builder |
| tune (iyileştir) | content-quality-auditor, technical-seo-checker, on-page-seo-checker, site-structure-optimizer |
| evaluate (ölç) | domain-authority-auditor, rank-tracker, performance-monitor, offsite-signal-analyzer |

Skill'ler düz Markdown; ortak referanslar (`references/`), ortak kurallar (`CONNECTORS.md`) ve anahtarsız yardımcı betikler (`scripts/connectors/`) repo kökünde. Bu yüzden skill'leri tek başına kopyalamak yetmez, içlerindeki göreli bağlantıların klona işaret etmesi gerekir.

#### Yol A: 16 skill'i elle kopyala (önerilen)

```bash
mkdir -p ~/seo-araclari && cd ~/seo-araclari
git clone https://github.com/aaron-he-zhu/aaron-marketing-skills.git
git -C aaron-marketing-skills tag --sort=-v:refname | head -3   # en son etiketleri görün
git -C aaron-marketing-skills checkout v20.2.0                  # yazım tarihindeki son etiket; güncelini kullanın
bash ~/seo-araclari/aaron-kur.sh      # Ek A.3'teki betik
```

Ek A.3'teki betik:

1. `seo-geo/*/*/` altındaki 16 skill klasörünü `~/.claude/skills/<skill>/` altına kopyalar.
2. Markdown içindeki göreli bağlantıları (ör. `../../../CONNECTORS.md`) klondaki mutlak yola çevirir.
3. `${CLAUDE_PLUGIN_ROOT}` yollarını klon yoluna çevirir. Böylece `suggest.py` gibi yardımcı betikler elle kurulumda da çalışır.

Sık yapılan hata: yalnız 1. ve 2. adımı yapmak. Bu durumda `${CLAUDE_PLUGIN_ROOT}` yolları çözülmeden kalır, skill'ler yardımcı betikleri bulamaz ve betikleri elle klon yolundan çalıştırmanız gerekir. Ek A.3'teki betik bu eksikliği kapatır.

Yardımcı betikleri doğrudan da kullanabilirsiniz (hepsi JSON yazar, `--help` destekler):

```bash
cd ~/seo-araclari/aaron-marketing-skills
python3 scripts/connectors/suggest.py "<tohum kelime>" --expand                  # Google Autocomplete fikirleri (resmî olmayan uç)
python3 scripts/connectors/crawl.py https://<ALAN_ADI> --max-pages 200 > /tmp/tarama.json
python3 scripts/connectors/linkgraph.py /tmp/tarama.json                          # yetim sayfa, tık derinliği, iç PageRank
python3 scripts/connectors/robots.py https://<ALAN_ADI> --check-ai-bots
python3 scripts/connectors/schema_lint.py https://<ALAN_ADI>/fiyatlandirma
python3 scripts/connectors/psi.py https://<ALAN_ADI>                              # anahtarsız PSI; kota düşük
```

`linkgraph.py` girdiyi dosyadan ya da `-` ile standart girdiden okur (`crawl.py ... | linkgraph.py -`).

#### Yol B: Claude Code eklentisi (120 skill'in hepsi)

```text
/plugin marketplace add aaron-he-zhu/aaron-marketing-skills
/plugin install aaron-marketing@aaron
```

- Artısı: `${CLAUDE_PLUGIN_ROOT}` otomatik çözülür, `/aaron-marketing:seo-geo` gibi komutlar gelir, güncelleme tek komut.
- Eksisi: 120 skill'in açıklaması her oturumun bağlamına girer. Eklentinin kancaları (SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, Stop) SEO dışı oturumlarda da çalışır. Kurmadan önce maliyetini görün:

```bash
claude plugin details aaron-marketing@aaron     # bileşen listesi ve tahmini token maliyeti
```

#### Yol C: Tek skill (diğer ajan ortamları için)

```bash
npx skills add aaron-he-zhu/aaron-marketing-skills -s keyword-research
```

Bu yolda skill'in hangi klasöre yazıldığını kurulumdan sonra kontrol edin (Ek B).

#### Güncelleme (Yol A)

```bash
cd ~/seo-araclari/aaron-marketing-skills
git fetch --tags && git checkout <yeni_etiket>
bash ~/seo-araclari/aaron-kur.sh      # kopyaları ve yolları yeniden yazar
```

#### Kaldırma (Yol A)

```bash
for s in keyword-research competitor-analysis serp-analysis content-gap-analysis \
         content-writer geo-content-optimizer serp-markup-builder page-play-builder \
         content-quality-auditor technical-seo-checker on-page-seo-checker site-structure-optimizer \
         domain-authority-auditor rank-tracker performance-monitor offsite-signal-analyzer; do
  rm -rf "$HOME/.claude/skills/$s"
done
# klonu da silmek isterseniz: rm -rf ~/seo-araclari/aaron-marketing-skills
```

Eklenti için: `claude plugin uninstall aaron-marketing@aaron` ve `claude plugin marketplace remove aaron`.

#### Bilmeniz gerekenler

- Skill'ler çıktıyı çalışma klasöründe `memory/` altına yazmak ister. Denetimi site reposunda değil, `~/seo-calisma/<SITE_ANAHTARI>/` içinde başlatın.
- Her metriği "Ölçüldü / Tahmin / Bilinmiyor" diye etiketler; karar girdisi bilinmiyorsa puan vermez (`NOT_SCORED`). Bu bilinçli bir dürüstlük kuralı.
- `firecrawl.py` ve `tavily.py` adresleri ve sorguları üçüncü taraf bir servise gönderir; `suggest.py` sorguyu Google'a gönderir. Yalnız herkese açık adresler ve genel anahtar kelimelerle kullanın; müşteri verisi, iç adres ya da kişisel veri göndermeyin.
- `indexpush.py` (IndexNow) ve `resend.py` dış dünyada değişiklik yapar; varsayılanları "kuru çalıştırma"dır, `--live` ile gönderir. Canlı gönderim onay ister.

---

### 5.3 geo-seo-claude (zubair-trabzada)

**Ne kurar:** `~/.claude/skills/geo/` (ana skill, betikler, JSON-LD şablonları, PDF şablonları, `.venv`), 15 alt skill (`~/.claude/skills/geo-*`), 5 ajan (`~/.claude/agents/geo-*.md`).

#### Kurulum

```bash
cd ~/seo-araclari
git clone https://github.com/zubair-trabzada/geo-seo-claude.git
git -C geo-seo-claude log -1 --format='%h %ci'     # kurduğunuz commit'i not edin: <GEO_COMMIT>
# ekipte herkes aynı commit'i kursun:
# git -C geo-seo-claude checkout <GEO_COMMIT>
less geo-seo-claude/install.sh
cd geo-seo-claude && ./install.sh
```

- Yerel klondan çalıştırınca dosyaları klondan kopyalar (sabitlediğiniz commit kurulur).
- Python 3.10+ arar (macOS'taki 3.9'u atlar), `~/.claude/skills/geo/.venv/` içine `requests`, `beautifulsoup4`, `lxml`, `playwright`, `Pillow`, `validators`, `flask`, `rich` kurar. `uv` varsa onu kullanır.
- Betiklerin ilk satırını venv Python'una sabitler ve `~/.claude/skills/geo-*/SKILL.md` ile `~/.claude/agents/geo-*.md` içindeki `python3 -c` / `python3 -m` çağrılarını venv yoluna çevirir.
- Etkileşimli çalışırsa "Playwright tarayıcılarını kurayım mı?" diye sorar. Sonradan kurmak için:

```bash
~/.claude/skills/geo/.venv/bin/python3 -m playwright install chromium
```

- `curl ... | bash` ile tek satırlık kurulum da var; okumadan çalıştırmak önerilmez.
- Windows: Git Bash içinde `./install-win.sh`.

#### Kontrol

```bash
ls ~/.claude/skills/geo/SKILL.md ~/.claude/skills/geo/scripts/
~/.claude/skills/geo/.venv/bin/python3 -c "import requests, bs4, lxml; print('geo venv tamam')"
```

#### Güncelleme

Önerilen (kontrollü):

```bash
cd ~/seo-araclari/geo-seo-claude
git fetch && git log --oneline HEAD..origin/main     # ne değişmiş, önce bakın
git checkout <yeni_commit> && ./install.sh
```

Repoda `geo-update` skill'i de var: upstream'i klonlayıp dosyaların üstüne yazar. Yerel değişiklikleri ezer ve sürümü sabitlemez; önerilmez.

#### Kaldırma

```bash
cd ~/seo-araclari/geo-seo-claude && ./uninstall.sh
```

**Dikkat:** `uninstall.sh`, `~/.claude/skills/geo-*` ile başlayan her klasörü ve `~/.claude/agents/geo-*.md` dosyalarını siler. aaron'un `geo-content-optimizer` skill'i de bu kalıba uyar ve silinir. Kaldırdıktan sonra aaron betiğini (Ek A.3) yeniden çalıştırın. `~/.geo-prospects/` (CRM verisi) silinmez.

#### Bilmeniz gerekenler

- Puanlama İngilizce kalıplara göre yazılmış. Aynı içerikli Türkçe sayfalar İngilizce sürümlerinden belirgin biçimde düşük puan alabilir. Mutlak puana değil, aynı sayfanın önce/sonra farkına bakın (ayrıntı 02'de).
- 5 ajanın tanımında `model:` alanı yok, yani Claude Code'un varsayılan alt ajan modeliyle (genelde ana oturumun modeli) çalışırlar. Ana oturum pahalı bir modeldeyse `/geo audit` da pahalılaşır. Ajan tanımları araçları `allowed-tools` alanıyla kısıtlamaya çalışıyor; bu alan ajan dosyalarında tanınmadığı için ajanlar tüm araçlarla listelenebilir (Claude Code içinde `/agents` ile kontrol edin).

---

### 5.4 SEO-GEO-AEO-Skill (SNLabat)

**Ne kurar:** Tek bir `SKILL.md` (`seo-geo-aeo`), betik yok.

Kurmanız gerekmez. Bunun yerine 02'deki AEO kontrol listesini kullanın. Yine de denemek isterseniz:

```bash
cd ~/seo-araclari
git clone https://github.com/SNLabat/SEO-GEO-AEO-Skill.git
mkdir -p ~/.claude/skills/seo-geo-aeo
cp SEO-GEO-AEO-Skill/SKILL.md ~/.claude/skills/seo-geo-aeo/SKILL.md
```

Neden önerilmez:

- Her çalıştırmada önce "Hızlı mı, tam mı?" diye sorar. Tam denetim sınırsız sayfa çeker.
- Rapor üretimi `npm install -g docx` ister ve sabit bir `/sessions/...` yoluna yazar (Claude masaüstü uygulamasının Cowork ortamı); Claude Code'da çalışmaz.
- FAQ, HowTo ve Speakable şeması önerir. claude-seo'ya göre HowTo zengin sonucu kaldırıldı, FAQ zengin sonucu Mayıs 2026'da kaldırıldı. Bu konuda claude-seo'yu esas almanız önerilir.
- Resmî kurulum yolu Claude masaüstü uygulamasında ZIP yüklemek (Customize > Skills > +).
- claude-seo 2.x sürümlerinin kaldırma betiği `seo-*` kalıbıyla bu skill'i de siler.
- Repoda lisans dosyası yok; ticari işte kullanmadan önce sahibinden izin alın (bölüm 1'deki lisans notu).

Kaldırma: `rm -rf ~/.claude/skills/seo-geo-aeo`

---

### 5.5 seo-geo-claude-skills (aaron-he-zhu): kurmayın

Bu repo artık yalnız bir yönlendirme. README'si skill'lerin aaron-marketing-skills içinde geliştirildiğini, eski 20 skill'lik hattın `v9.9.12` etiketinde donduğunu söylüyor. Eski adlar birleştirildi (ör. `meta-tags-optimizer` ve `schema-markup-generator` artık `serp-markup-builder` içinde, `backlink-analyzer` artık `offsite-signal-analyzer` içinde). Eski bir rehberde bu repoyu görürseniz aaron-marketing-skills'e geçin.

---

## 6. Kurulum sırası ve çakışmalar

Önerilen sıra:

1. claude-seo
2. geo-seo-claude
3. aaron (en son)

Neden aaron en son: geo-seo-claude'un kurulum betiği `~/.claude/skills/geo-*/SKILL.md` kalıbına uyan her dosyayı yeniden yazar; aaron'un `geo-content-optimizer` dosyası da bu kalıba girer. Yazım tarihindeki sürümde bu dosyada değiştirilecek bir satır yok, ama sıra böyle olursa risk sıfırlanır.

| Durum | Ne olur | Ne yapmalı |
|---|---|---|
| claude-seo 2.x `uninstall.sh` çalıştırıldı | `seo-geo-aeo` (SNLabat) da silinir | Gerekirse yeniden kopyalayın ya da v3.0.0 kaldırma betiğini kullanın |
| geo-seo-claude `uninstall.sh` çalıştırıldı | aaron'un `geo-content-optimizer`'ı silinir | Ek A.3 betiğini yeniden çalıştırın |
| `geo-update` çalıştırıldı | geo dosyaları sabitlenmemiş en son sürümle ezilir | Kullanmayın; 5.3'teki kontrollü güncellemeyi yapın |
| claude-seo hem eklenti hem elle kuruldu | Aynı adlı skill'ler iki yerden gelir, hangisinin çalıştığı belirsizleşir | Tek yol seçin; diğerini kaldırın |
| aaron hem eklenti hem elle kuruldu | Aynı 16 skill iki kez | Tek yol seçin |

Ad çakışması olmayan ama karıştırılan adlar: `geo-content`, `geo-schema`, `geo-technical` hem skill hem ajan adı (geo-seo-claude'da ikisi ayrı şeyler). `seo-geo` (claude-seo) ile `seo-geo-aeo` (SNLabat) farklı skill'ler.

---

## 7. API anahtarları: ne açar, nereye konur

### 7.1 Genel kurallar

- **Anahtarlar repoya asla girmez.** Ne site reposuna ne bu rehberin kopyasına. Commit mesajına, PR açıklamasına, iş takip aracındaki kartlara da yazılmaz.
- claude-seo anahtar dosyalarını `~/.config/claude-seo/` altında `0600` izniyle tutar (kendi kurulum betikleri bu izni verir). Elle oluşturursanız `chmod 600` yapın.
- Ortam değişkenleri dosyanın önüne geçer. Anahtarı `~/.claude/settings.json` içindeki `env` bloğuna yazmayın; claude-seo da yeni sürümlerinde eski anahtarlarını bilerek oradan taşır.
- Site başına ayrı hesap gerekiyorsa `CLAUDE_SEO_PROFILE_DIR` kullanın (10. bölüm). Profil klasörü bir git reposunun içinde olmamalı; betikler bu durumda uyarı verir.
- Anahtar dosyalarını Claude'a okutmayın; doğrulama için yalnız `--check` komutlarını kullanın. Eklenti kurulumunda claude-seo'nun kancası bu dosyaların okunmasını zaten engeller.

### 7.2 Anahtar tablosu

| Anahtar | Ne açar | Nereye konur | Nasıl alınır | Ücret | Yoksa |
|---|---|---|---|---|---|
| Google API anahtarı | PageSpeed Insights, CrUX (saha CWV verisi), CrUX History (25 hafta), Knowledge Graph | `~/.config/claude-seo/google-api.json` içinde `api_key` ya da `GOOGLE_API_KEY`. aaron `psi.py` için `PAGESPEED_API_KEY` ya da `--key` | Google Cloud > APIs & Services > Credentials > API key; yalnız PSI, CrUX, Knowledge Graph API'lerine kısıtlayın | Ücretsiz (PSI günde 25.000 istek) | CWV yalnız laboratuvar tahmini; anahtarsız PSI kotası çabuk dolar |
| Google servis hesabı | Search Console (sorgu analizi, URL denetimi, site haritaları), Indexing API, GA4 | JSON dosyası `~/.config/claude-seo/service_account.json`; yolu `google-api.json` içinde `service_account_path` ya da `GOOGLE_APPLICATION_CREDENTIALS` | Google Cloud > IAM > Service Accounts > Keys > JSON. `client_email` adresini GSC'ye (Ayarlar > Kullanıcılar) ve GA4'e (Görüntüleyici) ekleyin | Ücretsiz | `/seo google gsc`, `inspect`, `sitemaps`, `index`, `ga4` çalışmaz; GSC'yi Chrome'dan okursunuz |
| Google OAuth (servis hesabı yerine) | Aynı GSC ve GA4 okuma | `google_auth.py --auth --creds <client_secret.json>`; jeton profil klasöründe `oauth-token.json` | Google Cloud > OAuth istemcisi (masaüstü) | Ücretsiz | Aynı |
| GA4 mülk numarası | GA4 organik trafik raporları | `google-api.json` içinde `ga4_property_id: "properties/<GA4_PROPERTY_ID>"` ya da `GA4_PROPERTY_ID` | GA4 > Yönetici > Mülk ayrıntıları | Ücretsiz | `ga4`, `ga4-pages` çalışmaz |
| Google Ads geliştirici jetonu + müşteri no | Keyword Planner hacmi (`/seo google keywords`, `volume`) | `google-api.json` içinde `ads_developer_token`, `ads_customer_id` | Google Ads API erişimi başvurusu | Reklam hesabı gerekir | Hacim yok; Autocomplete + GSC + Semrush ile çalışın (8. bölüm) |
| Bing Webmaster API anahtarı | Bing dizin/bağlantı verisi, `seo-bing`, backlink kaynağı | `~/.config/claude-seo/bing-webmaster.json` (eklenti betiği yazar) ya da `BING_WEBMASTER_API_KEY` | Bing Webmaster'da API anahtarı sayfası (kurulum betiği adres olarak https://www.bing.com/webmasters/api gösteriyor) | Ücretsiz | Bing'i Chrome'dan okursunuz |
| IndexNow anahtarı | Bing/Yandex vb. arama motorlarına adres bildirimi | `bing-webmaster.json` içinde `INDEXNOW_KEY` ve `INDEXNOW_KEY_LOCATION`, ya da `INDEXNOW_KEY` (aaron `indexpush.py`) | Kendiniz üretirsiniz (32+ karakter); `https://<ALAN_ADI>/<anahtar>.txt` olarak yayınlanmalı | Ücretsiz | Bildirim yok. Anahtar dosyasını yayınlamak canlı site değişikliğidir, onay ister. |
| DataForSEO kullanıcı/şifre | Canlı SERP, hacim, KD, niyet, trend, backlink, AI görünürlüğü, LLM anılma takibi, harita verisi | `~/.claude.json` içinde MCP ortamı; kurulum betiği sorar | DataForSEO hesabı | Ücretli, istek başına | Hacim ve KD `null` kalır; `seo-dataforseo`, `seo-maps` (1. katman ve üstü) çalışmaz |
| Firecrawl anahtarı | Tam site tarama, JS ile çizilen sayfaların Markdown'u, site haritası çıkarma | claude-seo: MCP ortamı (`FIRECRAWL_API_KEY`); aaron `firecrawl.py`: `FIRECRAWL_API_KEY` (anahtarsız ücretsiz katman da var) | firecrawl.dev | Ücretsiz katman + ücretli planlar | claude-seo kendi tarayıcısıyla (en çok 500 sayfa) tarar |
| Gemini API anahtarı | `seo-image-gen` ile OG/hero görseli | `GOOGLE_AI_API_KEY`, nanobanana MCP | Google AI Studio | Kullanım başına | Görsel üretimi yok |
| Matomo adresi + token | Matomo raporları | `matomo.json` ya da `MATOMO_URL`, `MATOMO_API_TOKEN`, `MATOMO_SITE_ID` | Matomo panelinden kişisel API token'ı | Kendi sunucunuz | `seo-matomo` çalışmaz |
| PostHog | PostHog'dan organik trafik | MCP: `claude mcp add --transport http posthog https://mcp.posthog.com/mcp` | PostHog hesabı | PostHog planınız | `seo-posthog` çalışmaz |
| Moz, Keywords Everywhere (yalnız 2.x) | Backlink metrikleri, anahtar kelime metrikleri | `~/.config/claude-seo/backlinks-api.json` (`moz_api_key`, `keywordseverywhere_api_key`) ya da `MOZ_API_KEY`, `KEYWORDSEVERYWHERE_API_KEY` | İlgili servis | Ücretli/ücretsiz katman | v3.0.0'da yok sayılır |
| Ahrefs, SE Ranking, Profound (yalnız 2.x) | Backlink/AI görünürlük verisi | MCP ya da `seranking.json`, `profound.json` | İlgili servis | Ücretli | v3.0.0'da kaldırıldı |
| aaron yardımcıları | `openpagerank.py` (`OPENPAGERANK_API_KEY`), `youtube.py` (`YOUTUBE_API_KEY`), `tavily.py` (`TAVILY_API_KEY`, anahtarsız da çalışır) | Ortam değişkeni ya da `--key` | İlgili servis | Ücretsiz anahtar | İlgili betik çalışmaz ya da anahtarsız kotada çalışır |

Semrush için API anahtarı şart değil. Semrush'ı (deneme ya da Pro) Chrome'da açıp tablolarını Claude in Chrome ile okuyabilirsiniz (9. bölüm).

### 7.3 Google API kurulumu adım adım

1. Google Cloud'da yeni proje açın (ör. "SEO Araçları").
2. APIs & Services > Library'den etkinleştirin: Google Search Console API, PageSpeed Insights API, Chrome UX Report API, Web Search Indexing API, Google Analytics Data API, (isteğe bağlı) Knowledge Graph Search API.
3. API anahtarı oluşturun ve PSI, CrUX, Knowledge Graph ile kısıtlayın.
4. Servis hesabı oluşturun, JSON anahtarını indirin:

```bash
mkdir -p ~/.config/claude-seo && chmod 700 ~/.config/claude-seo
mv ~/Downloads/<indirilen-dosya>.json ~/.config/claude-seo/service_account.json
chmod 600 ~/.config/claude-seo/service_account.json
```

5. Search Console > Ayarlar > Kullanıcılar ve izinler > Kullanıcı ekle: servis hesabının `client_email` adresi.
   - Salt okuma (sorgu analizi, URL denetimi, site haritası okuma) için "Tam" yetki yeter.
   - Indexing API için "Sahip" gerekir.
   - "Kısıtlı" yetkiyle eklenen servis hesabı okuma ve URL denetimi yapabilir ama site haritası gönderemez.
6. GA4 > Yönetici > Mülk erişim yönetimi: aynı adresi "Görüntüleyici" olarak ekleyin; mülk numarasını not edin.
7. Yapılandırma dosyasını yazın (değerleri kendi bilgilerinizle değiştirin):

```bash
cat > ~/.config/claude-seo/google-api.json <<'EOF'
{
  "service_account_path": "~/.config/claude-seo/service_account.json",
  "api_key": "<GOOGLE_API_KEY>",
  "default_property": "sc-domain:<ALAN_ADI>",
  "ga4_property_id": "properties/<GA4_PROPERTY_ID>"
}
EOF
chmod 600 ~/.config/claude-seo/google-api.json
```

8. Doğrulayın:

```bash
# Elle kurulum
~/.claude/skills/seo/scripts/claude-seo run google_auth.py --check
```

```text
# Eklenti kurulumu: Claude Code içinde
/seo google setup
```

Beklenen çıktı "Credential Tier: 2 -- Full" ve her API için `[OK]`.

Katmanlar:

| Katman | Gerekenler | Açılan komutlar |
|---|---|---|
| 0 | `api_key` | `pagespeed`, `crux`, `crux-history`, `youtube`, `nlp` |
| 1 | + servis hesabı ya da OAuth | + `gsc`, `inspect`, `sitemaps`, `index` |
| 2 | + `ga4_property_id` | + `ga4`, `ga4-pages` |
| 3 | + `ads_developer_token`, `ads_customer_id` | + `keywords`, `volume` |

OAuth tercih ederseniz (salt okuma kapsamı varsayılan; Indexing kapsamı yalnız `--indexing` ile istenir):

```bash
~/.claude/skills/seo/scripts/claude-seo run google_auth.py --auth --creds ~/.config/claude-seo/client_secret.json
```

claude-seo 2.4.2'den beri kendi gcloud hesabınızla giriş seçeneği de var; `/seo google setup` anlatıyor. Bu yolu ekibe önermeden önce kendi ortamınızda deneyin.

Anahtarı kişisel makinelere dağıtmak istemiyorsanız iki alternatif var: (1) GSC ve GA4'ü Chrome'da panelden okumak (9. bölüm); (2) salt okuma yetkili servis hesabını sitenizin sunucusunda tutup orada küçük bir sorgu betiği çalıştırmak. İkinci düzende anahtar sunucudan hiç çıkmaz; ayrıntı [03-olcum-altyapisi.md](03-olcum-altyapisi.md)'de.

### 7.4 Diğer anahtarların doğrulanması

```bash
~/.claude/skills/seo/scripts/claude-seo run backlinks_auth.py --check     # Bing (2.x'te Moz/KE de)
~/.claude/skills/seo/scripts/claude-seo run matomo_auth.py --check
claude mcp list                                                          # dataforseo, firecrawl, posthog
```

---

## 8. Anahtar yoksa ne çalışır, ne çalışmaz

| Alan | Anahtarsız çalışır | Anahtarsız kısmi | Anahtar olmadan çalışmaz |
|---|---|---|---|
| Site geneli denetim (`/seo audit`) | Tarama (100 sayfa varsayılan, 500 tavan), teknik, içerik, şema, site haritası, görsel (Playwright), GEO (WebSearch vekili), ajan hazırlığı, kümeleme ve SXO (WebSearch ile), Fix Kit | Performans: CWV laboratuvar tahmini. Backlink: yalnız Common Crawl alan düzeyi; v3.0.0'da çoğu zaman "yetersiz veri" | GSC dizin durumu, GA4 trafik, saha CWV |
| Tek sayfa (`/seo page`) | Hepsi | Performans tahmini | - |
| Anahtar kelime | Siteden ifade çıkarma (`keyword_discover.py`, çevrimdışı), Google Autocomplete (`suggest.py`; claude-seo'da `--autocomplete` onayla), SERP örtüşmesi (WebSearch) | Hacim: GSC gösterimi ya da "Bilinmiyor". Doğrulama kapısı ölçülmemiş hacmi rapora sokmaz | Gerçek hacim ve KD (DataForSEO, Keyword Planner ya da Semrush gerekir) |
| GEO | Tarayıcı erişimi, llms.txt, pasaj alıntılanabilirliği, marka varlığı (Wikipedia/Wikidata), 5-6 sorguluk WebSearch vekil kontrolü, `tavily.py --answer` | Platform puanları ölçüm aracı yoksa verilmez (bilinçli) | Zaman serisi AI görünürlük takibi (DataForSEO LLM anılma; 2.x'te SE Ranking/Profound) |
| aaron skill'leri | Hepsi 1. katmanda (yapıştırdığınız veriyle) çalışır | Hacim/KD isteyen formüller `NOT_SCORED` döner | - |
| geo-seo-claude | Hepsi (anahtar istemez) | `geo-report-pdf` pandoc ister | - |
| Google verisi | Chrome ile panel okuma | Anahtarsız PSI (düşük kota) | `seo-google` komutlarının çoğu |
| Bing | Chrome ile panel okuma | - | `seo-bing`, API ile IndexNow |
| Ücretli veri | - | - | `seo-dataforseo`, `seo-firecrawl`, `seo-maps` (1. katman+), `seo-image-gen`, `seo-matomo`, `seo-posthog` |

### Ücretli API olmadan arama hacmi: üç yol

1. **Google Search Console gösterimleri.** En güvenilir "Ölçüldü" kaynağı, ama yalnız zaten göründüğünüz sorgular için. Chrome'da panelden (sorgu tablosu sayfada 1.000 satıra kadar gelir) ya da API ile.
2. **Google Autocomplete.** Talebin var olduğunu gösterir, hacim vermez. `python3 ~/seo-araclari/aaron-marketing-skills/scripts/connectors/suggest.py "<tohum>" --expand`. Resmî olmayan bir uç; yavaş ve az sorguyla kullanın. Yalnız genel anahtar kelime gönderin.
3. **Semrush (deneme ya da Pro).** Chrome'da açıp Keyword Overview, Keyword Gap, Position Tracking ve Site Audit tablolarını okuyun. Semrush rakamlarını kendi plan belgenizde "Semrush, tarih" etiketiyle tutun. claude-seo v3.0.0 Semrush etiketli hacmi `audit-data.json` içine kabul etmez.

Ek uyarı: Claude Code'un WebSearch aracı sonuçları çoğunlukla ABD dizininden döndürür; Türkiye (ya da başka bir yerel pazar) SERP'ini yansıtmayabilir. Yerel oyuncular ve kendi siteniz bu sonuçlarda hiç görünmeyebilir. Kendi ortamınızda birkaç sorguyla kontrol edin ve yerel SERP kararlarını GSC verisiyle ve hedef ülkeden gizli pencerede (Chrome) elle kontrolle doğrulayın.

---

## 9. Claude in Chrome: panellerde tarayıcı işleri

Anahtarsız çalışmanın ana aracı. Claude, sizin Chrome'unuzda sizin oturumlarınızla Search Console, GA4, Semrush ve Bing Webmaster sayfalarını açıp okuyabilir ve tıklayabilir.

### Kurulum

1. Google Chrome'u kurun.
2. Chrome Web Mağazası'ndan Claude eklentisini (Claude in Chrome) kurun ve Claude Code'da kullandığınız Claude hesabıyla giriş yapın.
3. Claude Code'u Chrome desteğiyle başlatın:

```bash
claude --chrome
```

(`--no-chrome` kapatır.)

4. Chrome'da kullanacağınız panellere (GSC, GA4, Semrush, Bing Webmaster) önceden kendiniz giriş yapın. Claude sizin yetkinizle çalışır; yalnız yetkili olduğunuz mülklerde kullanın.

### Tipik işler

| Panel | İş |
|---|---|
| Search Console | Performans tablolarını okuma (sorgu, sayfa, tarih kırılımı), URL denetimi, dizine ekleme isteği, site haritası gönderme |
| Semrush | Site Audit, Position Tracking kurulumu ve okuma, Keyword Overview, Keyword Gap tabloları (sayfa metninden ayrıştırmak işe yarar) |
| GA4 | Etkinlikleri "önemli etkinlik" yapma, GSC bağlantısı, kanal raporları |
| Bing Webmaster | Dizin durumu, site haritası, URL incelemesi |
| Yapay zekâ motorları | Düzenli görünürlük ölçümü: her motor için ayrı sekmede ayrı bir ajan aynı soru listesini sorar (yöntem [08-geo-yapay-zeka-gorunurlugu.md](08-geo-yapay-zeka-gorunurlugu.md)'de) |

### Çalışma kuralları

- **Her iş yeni sekmede.** Kullanıcının açık sekmesine sayfa yüklemeyin.
- **Diyalog açtırmayın.** JavaScript `alert/confirm` açılırsa sekme kilitlenir. Silme düğmesi gibi onay penceresi açanlara basmadan önce kullanıcıya sorun.
- **Paneldeki her yazma işlemi ayrı onay ister.** Dizine ekleme isteği, site haritası gönderme, GA4 ayarı, Semrush projesi açma/silme. Okuma serbest, yazma onaylı.
- **GSC dizine ekleme isteği kotası düşük.** Google resmî bir sayı açıklamıyor; pratikte günde on civarı adresten sonra "Kota aşıldı" uyarısı görülebilir. 24 saat bekleyin. Kotayı önce ticari ve "keşfedildi ama dizinde değil" sayfalara harcayın.
- **GSC URL denetimi derin bağlantısı 404 verebilir.** Üstteki arama kutusuna adresi yazıp Enter'a basın.
- **Semrush'ta "Set up" düğmeleri farklı davranabilir.** Projeler kartındaki sihirbazsız varsayılan ülkeyle kurabilir; Position Tracking listesindeki sihirbazı açar. Yanlış proje açılırsa silmek de onay ister.
- **Chrome'dan `127.0.0.1` adresine istek atmayın.** Yerel ağ izni istediği için takılabilir.
- **Bot korumalı siteler.** Araştırma ajanı bir profili bot korumasına takılıp "yok" sanabilir. "Erişemedim" ile "yok"u karıştırmayın; gerçek tarayıcıda kontrol edin.
- **Sohbet arayüzlerinde adres çubuğu parametreleri.** ChatGPT ve Copilot'ta adres çubuğundaki `?q=` soruyu göndermeyebilir; gönder düğmesine basmak gerekebilir. Copilot'ta günlük soru sınırı var. Arayüzler sık değiştiği için akışı kendi ortamınızda deneyin.

---

## 10. Birden çok site düzeni

Birden çok sitede çalışırken her site için ayrı Google hesabı ve mülkü gerekebilir. claude-seo bunu profil klasörüyle çözer:

```bash
mkdir -p ~/.config/claude-seo/profiles/<SITE_ANAHTARI> && chmod 700 ~/.config/claude-seo/profiles/<SITE_ANAHTARI>
# google-api.json, oauth-token.json, backlinks-api.json, matomo.json bu klasöre konur
```

Site reposunda (ya da çalışma klasöründe) `.claude/settings.local.json`:

```json
{ "env": { "CLAUDE_SEO_PROFILE_DIR": "~/.config/claude-seo/profiles/<SITE_ANAHTARI>" } }
```

- Profil ayarlanınca betikler yalnız o klasörü okur; `~/.config/claude-seo/` içine geri düşmez. Ortak API anahtarını kopyalayın ya da `GOOGLE_API_KEY` ile verin.
- Yol mutlak olmalı ya da `~/` ile başlamalı; `/` ya da ev klasörü olamaz.
- `.claude/settings.local.json` dosyasının git'e girmediğini kontrol edin (`git check-ignore -v .claude/settings.local.json`).
- gcloud girişi profilin dışında durur; site başına ayrı gcloud hesabı için aynı `env` bloğuna `CLOUDSDK_CONFIG` ekleyin.

Tek `google-api.json` ile birden çok siteyi eşlemek de mümkün (`sites` alanı):

```json
{
  "service_account_path": "~/.config/claude-seo/service_account.json",
  "api_key": "<GOOGLE_API_KEY>",
  "sites": {
    "<ALAN_ADI>":   { "gsc_property": "sc-domain:<ALAN_ADI>",   "ga4_property_id": "properties/<GA4_PROPERTY_ID>" },
    "<ALAN_ADI_2>": { "gsc_property": "sc-domain:<ALAN_ADI_2>", "ga4_property_id": "properties/<GA4_PROPERTY_ID_2>" }
  }
}
```

`sites` tanımlıysa GSC ve GA4 sorgu betikleri (`gsc_query.py`, `ga4_report.py`) `--domain` ya da `--property` verilmeden çalışmaz; başka sitenin verisini yanlışlıkla sorgulamazsınız.

Ekip olarak birden çok sitede çalışırken öneriler:

- Bu belgedeki sürüm tablosunu (12. bölüm) ve Ek A betiklerini ortak bir ekip reposunda tutun; herkes aynı sürümü kursun.
- Site anahtarı (`<SITE_ANAHTARI>`) her yerde aynı olsun: profil klasörü, çalışma klasörü ve içerik/blog platformunuzdaki site kimliği aynı adla eşleşsin.
- Anahtarlar ekip reposuna değil, her kullanıcının kendi `~/.config/claude-seo/` klasörüne ya da sunucu tarafında bir gizli bilgi yöneticisine konur.
- Çok siteli bir platform kurmayı düşünüyorsanız mimari [11-cok-siteli-seo-platformu-mimarisi.md](11-cok-siteli-seo-platformu-mimarisi.md)'de.

---

## 11. Kurulum sonrası doğrulama listesi

```bash
# 1. Skill ve ajan sayıları
ls -d ~/.claude/skills/seo ~/.claude/skills/seo-* 2>/dev/null | wc -l       # claude-seo: 30'dan fazla (tam sayı sürüme göre değişir; seo-geo-aeo hariç)
ls -d ~/.claude/skills/geo ~/.claude/skills/geo-* 2>/dev/null | wc -l       # geo-seo-claude 16 + aaron geo-content-optimizer = 17
ls ~/.claude/agents/seo-*.md ~/.claude/agents/geo-*.md 2>/dev/null | wc -l  # yaklaşık 25-26 (claude-seo 20-21 + geo 5)
for s in keyword-research page-play-builder content-quality-auditor site-structure-optimizer; do test -f ~/.claude/skills/$s/SKILL.md && echo "tamam: $s"; done

# 2. aaron kopyalarında çözülmemiş yol kalmadı mı
grep -l 'CLAUDE_PLUGIN_ROOT' ~/.claude/skills/{keyword-research,geo-content-optimizer,content-quality-auditor}/SKILL.md || echo "aaron yolları çözülmüş"

# 3. Çalışma ortamları
~/.claude/skills/seo/scripts/claude-seo doctor            # elle kurulum
~/.claude/skills/geo/.venv/bin/python3 --version

# 4. Anahtarlar (kurduysanız)
~/.claude/skills/seo/scripts/claude-seo run google_auth.py --check
claude mcp list
```

Claude Code içinde:

```text
/seo
/seo page https://<ALAN_ADI>
/geo quick https://<ALAN_ADI>
```

aaron skill'ini doğal dille deneyin: "keyword-research skill'iyle `<konu>` için Türkiye pazarında anahtar kelime öncelik tablosu çıkar."

---

## 12. Sürüm sabitleme ve güncelleme takvimi

| Repo | Sabitlenecek sürüm | Sabitleme komutu | Ne sıklıkla bakılmalı |
|---|---|---|---|
| claude-seo | v3.0.0 (yazım tarihindeki son sürüm) | `CLAUDE_SEO_TAG=v3.0.0 bash claude-seo/install.sh` | Ayda bir; sürüm notlarındaki "Removed" ve "After updating, check these" bölümlerini okuyun |
| aaron-marketing-skills | v20.2.0 (yazım tarihindeki son etiket) | `git -C ~/seo-araclari/aaron-marketing-skills checkout <ETIKET> && bash ~/seo-araclari/aaron-kur.sh` | Üç ayda bir |
| geo-seo-claude | Test ettiğiniz commit (`<GEO_COMMIT>`) | `git -C ~/seo-araclari/geo-seo-claude checkout <GEO_COMMIT> && (cd ~/seo-araclari/geo-seo-claude && ./install.sh)` | Üç ayda bir |
| SNLabat SEO-GEO-AEO-Skill | Kurulması gerekmez | - | - |

Yeni sürümü ekibe açmadan önce bir makinede deneyin: aynı siteye `/seo page` çalıştırıp eski raporla karşılaştırın. claude-seo 2.x'ten v3.0.0'a geçerken drift taban çizgilerini yeniden alın (`/seo drift baseline https://<ALAN_ADI>`): göreli canonical kaydeden eski taban çizgileri ilk karşılaştırmada bir kez yanlış `canonical_changed` uyarısı verir.

Sürümün nereden okunacağı:

```bash
cat ~/.claude/skills/seo/runtime-plugin.json | grep '"version"'                # claude-seo (elle kurulum)
grep -m1 'version' ~/.claude/skills/keyword-research/SKILL.md                     # aaron
git -C ~/seo-araclari/geo-seo-claude log -1 --format='%h %ci'                     # geo-seo-claude
gh api repos/AgriciDaniel/claude-seo/releases/latest --jq '.tag_name'             # GitHub'daki son claude-seo sürümü
git -C ~/seo-araclari/aaron-marketing-skills ls-remote --tags --refs --sort=-v:refname origin | head -3   # GitHub'daki son aaron etiketleri
```

---

## 13. Her şeyi kaldırma

```bash
# claude-seo (elle kurulum; eklentiyse 5.1'deki eklenti komutları)
git clone --depth 1 https://github.com/AgriciDaniel/claude-seo.git /tmp/cs && bash /tmp/cs/uninstall.sh && rm -rf /tmp/cs

# geo-seo-claude
(cd ~/seo-araclari/geo-seo-claude && ./uninstall.sh)

# aaron (5.2'deki döngü)
# SNLabat
rm -rf ~/.claude/skills/seo-geo-aeo

# Kalan veriler (BİLEREK silin: anahtarlar ve kayıtlar burada)
rm -rf ~/.config/claude-seo        # anahtar dosyaları, DataForSEO harcama kayıtları, profiller
rm -rf ~/.cache/claude-seo         # drift taban çizgileri, Common Crawl önbelleği
rm -rf ~/.geo-prospects            # geo CRM verisi
claude mcp remove dataforseo; claude mcp remove firecrawl; claude mcp remove posthog   # kurduysanız
rm -rf ~/seo-araclari              # klonlar
```

Google Cloud'daki servis hesabı anahtarını ve GSC/GA4'teki kullanıcı yetkisini de geri alın.

---

## 14. Sık karşılaşılan sorunlar

| Belirti | Neden | Çözüm |
|---|---|---|
| `/seo` komutu yok | Skill yüklenmemiş ya da oturum eski | `ls ~/.claude/skills/seo/SKILL.md`; Claude Code'u yeniden başlatın |
| Python bağımlılık hatası | claude-seo ortamı eksik | `~/.claude/skills/seo/scripts/claude-seo setup` (eklentide `/seo setup`) |
| JS ile çizilen sayfa boş görünüyor | Chromium kurulmamış | `claude-seo setup` sonra `doctor`; geo için `playwright install chromium` |
| Sonuçta `sandbox: false` uyarısı | Chromium kum havuzu bu sistemde açılamıyor (Ubuntu 23.10+, konteyner, root) | Bilgi amaçlı; `docs/TROUBLESHOOTING.md`'deki adımlar. `CLAUDE_SEO_CHROMIUM_REQUIRE_SANDBOX=1` ile hata vermesini sağlayabilirsiniz |
| `CRAWL BLOCKED:` | robots.txt okunamadı (ağ hatası, zaman aşımı, 5xx); 2.7.1'den beri "tam engel" sayılıyor | robots.txt'nin 200 ya da 4xx döndüğünü kontrol edin |
| GSC 403 | Servis hesabı mülke eklenmemiş ya da yetki düşük | 7.3 adım 5 |
| GSC 404 | Mülk biçimi yanlış | `sc-domain:<ALAN_ADI>` kullanın |
| CrUX 404 | Sitede yeterli Chrome trafiği yok; anahtar sorunu değil | PSI laboratuvar verisine dönün |
| 429 | Kota | Bekleyin; PSI için API anahtarı kullanın |
| aaron skill'i `suggest.py`'yi bulamıyor | `${CLAUDE_PLUGIN_ROOT}` çözülmemiş | Ek A.3 betiğini çalıştırın |
| aaron skill'i repoda `memory/` açtı | Çalışma klasörü site reposu | `~/seo-calisma/<SITE_ANAHTARI>/` içinde başlatın; açılanı `.git/info/exclude`'a ekleyin |
| `geo-content-optimizer` kayboldu | geo-seo-claude kaldırıldı | Ek A.3'ü yeniden çalıştırın |
| `seo-geo-aeo` kayboldu | claude-seo 2.x kaldırma betiği | Yeniden kopyalayın |
| Canlı sayfa yayından hemen sonra "Sayfa bulunamadı" + noindex | Yayından önce adrese istek atılmış, boş sonuç önbelleğe girmiş | Sitenizin önbellek yenileme süresi (ör. Next.js `revalidate`, CDN TTL) kadar bekleyip başlık ve robots etiketini yeniden kontrol edin; süre dolunca kendiliğinden düzelir |
| Blog bağlantı denetimi deploy'dan hemen sonra çok hata veriyor | Önbellek boş | Bir dakika sonra tekrar çalıştırın |

---

## Ek A: tek seferlik kurulum betikleri

Betikleri okumadan çalıştırmayın. Hepsi yalnız `~/seo-araclari`, `~/.claude/skills`, `~/.claude/agents` ve ilgili setin kendi klasörlerine yazar; hiçbir anahtar istemez. Sürümler ortam değişkeniyle verilebilir; varsayılanlar yazım tarihindeki son sürümlerdir, güncelini 12. bölümdeki komutlarla kontrol edin.

### A.1 Minimum kurulum

```bash
#!/usr/bin/env bash
set -euo pipefail
AARON_TAG="${AARON_TAG:-v20.2.0}"     # yazım tarihindeki son etiket
mkdir -p ~/seo-araclari ~/seo-calisma

# 1) claude-seo: eklenti yolu
claude plugin marketplace add AgriciDaniel/claude-seo
claude plugin install claude-seo@agricidaniel-claude-seo
echo "Claude Code'u açıp bir kez '/seo setup' çalıştırın."

# 2) aaron: 16 SEO/GEO skill'i
cd ~/seo-araclari
[ -d aaron-marketing-skills ] || git clone https://github.com/aaron-he-zhu/aaron-marketing-skills.git
git -C aaron-marketing-skills fetch --tags -q && git -C aaron-marketing-skills checkout -q "$AARON_TAG"
bash ~/seo-araclari/aaron-kur.sh      # A.3'teki betiği önce bu adla kaydedin

echo "Chrome'a Claude eklentisini kurun ve 'claude --chrome' ile başlatın."
```

### A.2 Tam kurulum (minimuma ek)

```bash
#!/usr/bin/env bash
set -euo pipefail
CLAUDE_SEO_TAG="${CLAUDE_SEO_TAG:-v3.0.0}"   # yazım tarihindeki son sürüm
GEO_COMMIT="${GEO_COMMIT:-}"                 # boşsa main dalının son hali kurulur; ekipte sabit bir commit verin
cd ~/seo-araclari

# geo-seo-claude (aaron'dan ÖNCE kurulmalı; aaron zaten kuruluysa sonunda aaron-kur.sh'yi yeniden çalıştırın)
[ -d geo-seo-claude ] || git clone https://github.com/zubair-trabzada/geo-seo-claude.git
if [ -n "$GEO_COMMIT" ]; then git -C geo-seo-claude checkout -q "$GEO_COMMIT"; fi
git -C geo-seo-claude log -1 --format='geo-seo-claude commit: %h %ci'
(cd geo-seo-claude && ./install.sh)
~/.claude/skills/geo/.venv/bin/python3 -m playwright install chromium || echo "Playwright kurulamadı; ekran görüntüsü olmadan devam"

bash ~/seo-araclari/aaron-kur.sh      # sıralamayı korumak için yeniden

# claude-seo eklentileri (anahtar sorarlar; istemediğinizi atlayın)
[ -d claude-seo ] || git clone --depth 1 --branch "$CLAUDE_SEO_TAG" https://github.com/AgriciDaniel/claude-seo.git
# (cd claude-seo && ./extensions/bing-webmaster/install.sh)
# (cd claude-seo && ./extensions/unlighthouse/install.sh)
# (cd claude-seo && ./extensions/dataforseo/install.sh)   # ücretli
# (cd claude-seo && ./extensions/firecrawl/install.sh)    # kredili

# Google API: 7.3'teki adımlar (Google Cloud konsolunda elle)
command -v pandoc >/dev/null || echo "geo-report-pdf için: brew install pandoc"
```

### A.3 aaron-kur.sh (16 SEO/GEO skill'ini kopyalar, yolları çözer)

Bu betiği `~/seo-araclari/aaron-kur.sh` olarak kaydedin. Klon başka yerdeyse `AARON_DIR`, hedef başka yerdeyse `SKILLS_DIR` ile verin.

```bash
#!/usr/bin/env bash
# aaron-marketing-skills: yalnız 16 SEO/GEO skill'ini ~/.claude/skills altına kopyalar,
# göreli bağlantıları ve ${CLAUDE_PLUGIN_ROOT} yolunu klonun mutlak yoluna çevirir.
set -euo pipefail
KAYNAK="${AARON_DIR:-$HOME/seo-araclari/aaron-marketing-skills}"
HEDEF="${SKILLS_DIR:-$HOME/.claude/skills}"
[ -d "$KAYNAK/seo-geo" ] || { echo "Klon bulunamadı: $KAYNAK"; exit 1; }
mkdir -p "$HEDEF"
for d in "$KAYNAK"/seo-geo/*/*/; do
  ad=$(basename "$d")
  [ -f "$d/SKILL.md" ] || continue
  rm -rf "${HEDEF:?}/$ad"
  cp -R "$d" "$HEDEF/$ad"
  echo "kopyalandı: $ad"
done
python3 -I - "$KAYNAK" "$HEDEF" <<'PY'
import os, re, sys
kaynak, hedef = map(os.path.abspath, sys.argv[1:3])
link = re.compile(r'\]\((?!https?:|mailto:|#|/)([^)\s#]+)(#[^)]*)?\)')
for faz in sorted(os.listdir(os.path.join(kaynak, "seo-geo"))):
    fdir = os.path.join(kaynak, "seo-geo", faz)
    if not os.path.isdir(fdir):
        continue
    for ad in sorted(os.listdir(fdir)):
        src_root = os.path.join(fdir, ad)
        dst_root = os.path.join(hedef, ad)
        if not os.path.isfile(os.path.join(src_root, "SKILL.md")):
            continue
        for kok, _, dosyalar in os.walk(dst_root):
            for f in dosyalar:
                if not f.endswith(".md"):
                    continue
                dst = os.path.join(kok, f)
                src_dir = os.path.join(src_root, os.path.relpath(kok, dst_root))
                metin = open(dst, encoding="utf-8").read()
                def cevir(m):
                    hedef_yol = os.path.normpath(os.path.join(src_dir, m.group(1)))
                    if os.path.exists(hedef_yol):
                        return "](" + hedef_yol + (m.group(2) or "") + ")"
                    return m.group(0)
                yeni = re.sub(r"\$\{CLAUDE_PLUGIN_ROOT(:-[^}]*)?\}", lambda _m: kaynak, link.sub(cevir, metin))
                if yeni != metin:
                    open(dst, "w", encoding="utf-8").write(yeni)
print("bağlantılar ve betik yolları düzeltildi")
PY
```

Betiği ilk kez gerçek skill klasörünüze yazmadan önce geçici bir hedefte deneyin:

```bash
DENEME=$(mktemp -d)
SKILLS_DIR="$DENEME" bash ~/seo-araclari/aaron-kur.sh
ls "$DENEME" | wc -l                                        # 16 beklenir
grep -rl 'CLAUDE_PLUGIN_ROOT' "$DENEME" || echo "çözülmemiş CLAUDE_PLUGIN_ROOT yok"
grep -rnE '\]\(\.\./' "$DENEME"/*/SKILL.md || echo "SKILL.md dosyalarında çözülmemiş göreli bağlantı yok"
rm -rf "$DENEME"
```

Betik, klonda karşılığı olmayan bağlantılara dokunmaz; bu yüzden ikinci `grep` bazı alt dosyalarda zararsız satırlar gösterebilir.

---

## Ek B: kendi ortamınızda kontrol edilecekler

Aşağıdaki noktalar işletim sistemine, Claude Code sürümüne ya da araçların yeni sürümlerine göre değişebilir. Ekibe açmadan önce bir makinede deneyin.

- **claude-seo v3.0.0 ve sonraki sürümler:** Skill sayısı, ajan sayısı ve eklenti listesi sürümden sürüme değişir. Sürüm notlarını okuyun ve 11. bölümdeki doğrulama komutlarını çalıştırın.
- **Windows kurulumları:** claude-seo `install.ps1` ve geo-seo-claude `install-win.sh` adımlarını bir Windows makinede baştan sona deneyin.
- **aaron Yol B (eklenti) ve Yol C (`npx skills add`):** Skill'lerin hangi klasöre yazıldığını ve hangi adla (ön ekli ya da ön eksiz) listelendiğini kurulumdan sonra kontrol edin.
- **claude-seo eklenti (plugin) kurulumu:** Skill'ler Claude Code'da `claude-seo:` ön ekiyle görünebilir; README'ye göre `/seo` komutları aynı çalışır. `/` menüsünden kontrol edin.
- **claude-seo eklentileri (DataForSEO, Firecrawl, Bing, Unlighthouse, Banana, Matomo, PostHog):** Kurulum adımları eklenti belgelerine ve betiklerine dayanır. Kredi ve fiyat bilgilerini servislerin güncel sayfalarından kontrol edin.
- **Google API kurulumu** (servis hesabı, OAuth, gcloud girişi): Adımlar claude-seo'nun `skills/seo-google/references/auth-setup.md` dosyasına dayanır; Google Cloud arayüzü değişebilir.
- **Claude in Chrome:** Eklentinin Chrome Web Mağazası'ndaki adı ve Claude Code'daki açma bayrağı (`claude --chrome`) sürüme göre değişebilir; `claude --help` çıktısına bakın.
- **GSC dizine ekleme kotası:** Google'ın açıkladığı bir sayı yok; kendi mülkünüzde ne zaman "Kota aşıldı" uyarısı aldığınızı not edin.
- **geo-seo-claude ajanlarının model ve araç davranışı:** `model` alanı olmayan ajanın hangi modelle çalışacağı Claude Code'un varsayılan alt ajan ayarına bağlıdır. `/agents` ile ajanların hangi araçlarla listelendiğine bakın.
