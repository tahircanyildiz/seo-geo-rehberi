#!/usr/bin/env bash
# Günlük blog otomasyonunu bir site için kurar ya da günceller.
#
#   bash otomasyon/gunluk-blog/kur.sh <site>                    dosyaları ~/.gunluk-blog/<site>/ altına kur / güncelle
#   bash otomasyon/gunluk-blog/kur.sh <site> --zamanlayici-kur  ayrıca zamanlayıcıyı başlat (macOS launchd; Linux'ta
#                                                              eklenecek cron satırını yazar)
#   bash otomasyon/gunluk-blog/kur.sh <site> --kapat            zamanlayıcıyı durdur (dosyalara dokunmaz)
#
# <site>: kısa ad, yalnız küçük harf, rakam ve tire (ör. ornek-site). Aynı makinede birden çok site kurulabilir.
#
# Var olan ayarlar.env, gizli.env, kurallar/ dosyaları ve PROMPT.md'nin ÜZERİNE YAZILMAZ; yalnız betikler
# (run.sh, kuyruk.mjs, betikler/*.mjs) güncellenir. Otomasyon çalışırken güncelleme yapılmaz.
#
# Neden ~/.gunluk-blog? macOS, zamanlayıcının başlattığı işlerin Masaüstü, Belgeler ve İndirilenler klasörlerine
# erişimini engeller. Bu yüzden otomasyon, repodan ayrı bir kopyadan çalışır.
#
# Lisans: MIT
set -euo pipefail

site=${1:-}
islem=${2:-}
[[ $site =~ ^[a-z0-9]+(-[a-z0-9]+)*$ ]] || { echo "Kullanım: kur.sh <site> [--zamanlayici-kur | --kapat]" >&2; exit 2; }

kaynak=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
repo=$(cd "$kaynak/../.." && pwd)
hedef="$HOME/.gunluk-blog/$site"
etiket="com.gunluk-blog.$site"
plist="$HOME/Library/LaunchAgents/$etiket.plist"

if [[ $islem == --kapat ]]; then
  if [[ $(uname) == Darwin ]]; then
    launchctl bootout "gui/$(id -u)/$etiket" 2>/dev/null || launchctl unload "$plist" 2>/dev/null || true
    rm -f "$plist"
    echo "Zamanlayıcı durduruldu: $etiket"
  else
    echo "crontab -e ile '$hedef/otomasyon/run.sh' satırını silin."
  fi
  exit 0
fi

case $hedef in *" "*) echo "Ev klasörü yolunda boşluk var; izin kuralları çalışmaz: $hedef" >&2; exit 1 ;; esac
if [[ -d $hedef/kayitlar/.kilit ]]; then
  echo "Otomasyon şu an çalışıyor ($hedef/kayitlar/.kilit). Bitince yeniden deneyin." >&2
  exit 1
fi

mkdir -p "$hedef"/{otomasyon,betikler,kurallar,taslaklar,kayitlar}

# Betikler: her kurulumda güncellenir
cp "$kaynak/run.sh" "$kaynak/kuyruk.mjs" "$hedef/otomasyon/"
chmod +x "$hedef/otomasyon/run.sh"
cp "$repo"/betikler/*.mjs "$hedef/betikler/"

# Kullanıcının düzenlediği dosyalar: yalnız yoksa kopyalanır
kopyala_yoksa() { [[ -e $2 ]] && echo "korundu : $2" || { cp "$1" "$2"; echo "eklendi : $2"; }; }
kopyala_yoksa "$kaynak/PROMPT.md" "$hedef/otomasyon/PROMPT.md"
kopyala_yoksa "$repo/sablonlar/IDDIALAR-sablonu.md" "$hedef/kurallar/IDDIALAR.md"
kopyala_yoksa "$repo/sablonlar/KONULAR-sablonu.md" "$hedef/kurallar/KONULAR.md"
kopyala_yoksa "$repo/sablonlar/SAYFALAR-sablonu.md" "$hedef/kurallar/SAYFALAR.md"

if [[ ! -e $hedef/ayarlar.env ]]; then
  sed -e "s#/Users/<KULLANICI>/.gunluk-blog/<site>#$hedef#g" "$kaynak/ayarlar.ornek.env" > "$hedef/ayarlar.env"
  echo "eklendi : $hedef/ayarlar.env"
else
  echo "korundu : $hedef/ayarlar.env"
fi
if [[ ! -e $hedef/gizli.env ]]; then
  (umask 077; cp "$kaynak/gizli.ornek.env" "$hedef/gizli.env")
  echo "eklendi : $hedef/gizli.env (izin 600)"
else
  chmod 600 "$hedef/gizli.env"
  echo "korundu : $hedef/gizli.env"
fi

# Görsel üretimi için sharp (isteğe bağlı)
if grep -qE '^GORSEL_URET=gemini' "$hedef/ayarlar.env" && [[ ! -d $hedef/betikler/node_modules/sharp ]]; then
  echo "Görsel üretimi için: (cd $hedef/betikler && npm i sharp)"
fi

if [[ $islem == --zamanlayici-kur ]]; then
  saat=$(grep -E '^YAYIN_SAATI=' "$hedef/ayarlar.env" | tail -1 | cut -d= -f2 | tr -dc '0-9')
  saat=${saat:-10}
  if [[ $(uname) == Darwin ]]; then
    mkdir -p "$HOME/Library/LaunchAgents"
    sed -e "s#__ETIKET__#$etiket#g" -e "s#__RUN__#$hedef/otomasyon/run.sh#g" \
        -e "s#__KAYITLAR__#$hedef/kayitlar#g" -e "s#__SAAT__#$((10#$saat))#g" \
        "$kaynak/launchd/gunluk-blog.plist.ornek" > "$plist"
    launchctl bootout "gui/$(id -u)/$etiket" 2>/dev/null || true
    launchctl bootstrap "gui/$(id -u)" "$plist"
    echo "Zamanlayıcı başladı: $etiket (her 30 dakikada bir ve her gün $saat:00'da)"
  else
    echo "Şu satırı crontab -e ile ekleyin:"
    echo "*/30 * * * * /usr/bin/env bash $hedef/otomasyon/run.sh --zamanlayici >> $hedef/kayitlar/cron.log 2>&1"
  fi
fi

cat <<METIN

Kurulum klasörü: $hedef
Sıradaki adımlar:
  1. $hedef/ayarlar.env dosyasını doldurun (site, blog servisi, saat, kategoriler).
  2. $hedef/gizli.env dosyasına anahtarları yazın (dosyayı kimseyle paylaşmayın).
  3. $hedef/kurallar/ altındaki IDDIALAR.md, KONULAR.md, SAYFALAR.md dosyalarını sitenize göre doldurun.
  4. $hedef/otomasyon/PROMPT.md içindeki "Site ve okur" bölümünü doldurun.
  5. Kontrol: bash $hedef/otomasyon/run.sh --kontrol
  6. İlk taslağı elle üretin: bash $hedef/otomasyon/run.sh --taslak
  7. Sonuç iyiyse zamanlayıcıyı başlatın: bash $kaynak/kur.sh $site --zamanlayici-kur
METIN
