#!/usr/bin/env bash
# Günlük blog otomasyonu: her gün bir taslak üretir, denetler, insan onayını bekler, onaylananı yayınlar.
#
#   run.sh --zamanlayici            zamanlayıcı modu (cron / launchd her 30 dakikada çağırır): saati gelen onaylı
#                                   yazıyı yayınla; sıradaki gün için taslak gerekiyorsa üret
#   run.sh --taslak [YYYY-MM-DD]    şimdi bir taslak üret (gün verilmezse sıradaki boş gün). Günlük deneme
#                                   sayacını DOLDURMAZ.
#   run.sh --denetle <klasör>       elle düzeltilmiş taslağı yeniden denetle ve blog servisine taslak olarak ekle
#   run.sh --onayla <klasör>        taslağı onayla (yayın gününün yayın saatinde yayınlanır; gün geçtiyse hemen)
#   run.sh --yayinla <klasör>       onaylanmış taslağı hemen yayınla
#   run.sh --durum                  yayın sırasını göster
#   run.sh --kontrol                ortamı kontrol et (anahtar değerlerini göstermez)
#   <klasör>: taslak klasörünün adı (ör. 2027-01-15-ornek-yazi) ya da tam yolu; yalnız slug da olur.
#
# Ayarlar: ayarlar.env (gizli olmayan) ve gizli.env (anahtarlar, izin 600). Varsayılan yer bu klasörün bir üstü;
# başka yer için GUNLUK_BLOG_AYARLAR=/yol/ayarlar.env. Ayrıntı: README.md.
#
# Güvenlik sınırları:
#   - Yapay zekâ ajanı yalnız taslak klasörüne yazar; gizli.env'i okuyamaz, yayın ve onay komutlarını çalıştıramaz,
#     ağda yalnız WebSearch/WebFetch ve okuma yapan denetim betiklerini kullanır.
#   - Ajanın ortamına gizli değer verilmez (yalnız Claude Code oturum anahtarı).
#   - Onaysız yayın yoktur: yayın yalnız approved.json olan taslak için yapılır.
#
# Gereksinim: bash 3.2+, Node.js 20.12+, Claude Code (claude), curl. Lisans: MIT
set -uo pipefail

burasi=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
AYARLAR=${GUNLUK_BLOG_AYARLAR:-$(dirname "$burasi")/ayarlar.env}
GIZLI=${GUNLUK_BLOG_GIZLI:-$(dirname "$AYARLAR")/gizli.env}

# Zamanlayıcıdan gelen çağrıda PATH kısadır: yaygın node ve claude yerlerini ekle.
nvm_node=$(ls -d "$HOME"/.nvm/versions/node/*/bin 2>/dev/null | sort -V | tail -1)
export PATH="${nvm_node:+$nvm_node:}$HOME/.local/bin:$HOME/.claude/local:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

# ---- ayarları yükle (KEY=DEĞER satırları; kod çalıştırmadan, tırnakları soyarak)
ortam_yukle() {
  local satir anahtar deger
  while IFS= read -r satir || [[ -n $satir ]]; do
    satir=${satir%$'\r'}
    [[ $satir =~ ^[[:space:]]*(#|$) ]] && continue
    [[ $satir =~ ^[[:space:]]*([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]] || continue
    anahtar=${BASH_REMATCH[1]}
    deger=${BASH_REMATCH[2]}
    if [[ $deger =~ ^\"(.*)\"$ ]] || [[ $deger =~ ^\'(.*)\'$ ]]; then deger=${BASH_REMATCH[1]}; fi
    export "$anahtar=$deger"
  done < "$1"
}
# gizli.env'den TEK bir değeri okur (dışa aktarmaz).
gizli_deger() {
  [[ -f $GIZLI ]] || return 0
  local satir
  satir=$(grep -E "^[[:space:]]*$1=" "$GIZLI" | tail -1) || return 0
  satir=${satir#*=}; satir=${satir%$'\r'}
  if [[ $satir =~ ^\"(.*)\"$ ]] || [[ $satir =~ ^\'(.*)\'$ ]]; then satir=${BASH_REMATCH[1]}; fi
  printf '%s' "$satir"
}

if [[ ! -f $AYARLAR ]]; then
  echo "Ayar dosyası yok: $AYARLAR (ayarlar.ornek.env dosyasını kopyalayıp doldurun)" >&2
  exit 2
fi
ortam_yukle "$AYARLAR"
: "${OTOMASYON:=$burasi}"
for gerekli in BETIKLER KURALLAR TASLAKLAR KAYITLAR SITE_ADRESI; do
  [[ -n ${!gerekli:-} ]] || { echo "ayarlar.env içinde $gerekli eksik" >&2; exit 2; }
done
export OTOMASYON TASLAKLAR
YAZI_DILI=${YAZI_DILI:-${VARSAYILAN_DIL:-tr}}
YAYIN_SAATI=${YAYIN_SAATI:-10}
EN_AZ_KELIME=${EN_AZ_KELIME:-1500}
EN_COK_KELIME=${EN_COK_KELIME:-2600}
GUNLUK_DENEME_SINIRI=${GUNLUK_DENEME_SINIRI:-3}
GORSEL_URET=${GORSEL_URET:-yok}
UPLOADS_YOLU=${UPLOADS_YOLU:-/uploads/}
SINIF_ONEKI=${SINIF_ONEKI:-post-}
export TZ=${SAAT_DILIMI:-${TZ:-}}
[[ -z $TZ ]] && unset TZ

mkdir -p "$TASLAKLAR" "$KAYITLAR"
bugun=$(date +%F)
saat=$((10#$(date +%H)))
gunluk="$KAYITLAR/$bugun.log"
kilit="$KAYITLAR/.kilit"
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'

kayit() { echo "$(date '+%F %T') $*" >> "$gunluk"; }
kuyruk() { node "$OTOMASYON/kuyruk.mjs" "$@"; }
meta_alan() { node -e 'try{const m=require(process.argv[1]);const v=m[process.argv[2]];console.log(v==null?"":v)}catch{console.log("")}' "$1/meta.json" "$2" 2>/dev/null; }
# Gizli değer gerektiren komutları yalnız bu sarmalayıcıyla çalıştır: gizli.env yalnız o sürece ENV_DOSYASI olarak gider.
gizli_ile() { ENV_DOSYASI=$GIZLI "$@"; }

bildir() {
  local baslik="Blog: $1" metin=$2
  kayit "BİLDİRİM $baslik | $metin"
  if [[ -n ${BILDIRIM_KOMUTU:-} ]]; then
    # shellcheck disable=SC2086  # komut ve sabit argümanları bilerek bölünür
    $BILDIRIM_KOMUTU "$baslik" "$metin" >/dev/null 2>&1 || true
  elif command -v osascript >/dev/null 2>&1; then
    osascript -e "display notification \"${metin//\"/\\\"}\" with title \"${baslik//\"/\\\"}\"" >/dev/null 2>&1 || true
  elif command -v notify-send >/dev/null 2>&1; then
    notify-send "$baslik" "$metin" >/dev/null 2>&1 || true
  fi
}

# ---- kilit: yarıda ölen çalıştırmanın kilidi sonrakileri sessizce durdurmasın
kilit_temizle() {
  [[ -d $kilit ]] || return 0
  local pid
  pid=$(cat "$kilit/pid" 2>/dev/null || true)
  if [[ -n $pid ]]; then
    if kill -0 "$pid" 2>/dev/null && ps -p "$pid" -o command= 2>/dev/null | grep -q 'run.sh'; then return 0; fi
  elif [[ -n $(find "$kilit" -maxdepth 0 -mmin -180 2>/dev/null) ]]; then
    return 0  # pid'siz ve 3 saatten yeni: hâlâ yazıyor olabilir
  fi
  rm -rf "$kilit"
  kayit "bayat kilit kaldırıldı (${pid:-pid yok})"
}
kilit_al() {
  kilit_temizle
  mkdir "$kilit" 2>/dev/null || return 1
  echo $$ > "$kilit/pid"
  trap 'rm -rf "$kilit"' EXIT
}
kilit_birak() { rm -rf "$kilit"; trap - EXIT; }

claude_bul() {
  if [[ -n ${CLAUDE_BIN:-} && -x $CLAUDE_BIN ]]; then echo "$CLAUDE_BIN"; return; fi
  command -v claude 2>/dev/null && return
  ls -d "$HOME"/.vscode/extensions/anthropic.claude-code-*/resources/native-binary/claude 2>/dev/null | sort -V | tail -1
}

taslak_bul() { kuyruk bul "$1" 2>/dev/null; }

# ---- önizleme: post.html'i yerel görsellerle tek sayfada göster
onizleme_yaz() {
  node -e '
    const fs = require("fs"), path = require("path");
    const [dir, site, uploads] = process.argv.slice(1);
    const meta = JSON.parse(fs.readFileSync(path.join(dir, "meta.json"), "utf8"));
    const govde = fs.readFileSync(path.join(dir, "post.html"), "utf8").split(`src="${site}${uploads}`).join(`src="images/`);
    const kac = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
    const kapak = meta.cover?.file ? `<img src="images/${kac(meta.cover.file)}" alt="${kac(meta.cover.alt)}">` : "";
    fs.writeFileSync(path.join(dir, "onizleme.html"), `<!doctype html><html lang="${kac(meta.locale)}"><meta charset="utf-8">
<title>${kac(meta.title)}</title><style>body{max-width:760px;margin:2rem auto;font:17px/1.6 system-ui,sans-serif;padding:0 1rem}
img{max-width:100%;height:auto}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:.4rem}
aside,.meta{background:#f4f4f4;padding:.6rem 1rem;border-radius:6px}</style>
<div class="meta"><b>metaTitle:</b> ${kac(meta.metaTitle)}<br><b>metaDescription:</b> ${kac(meta.metaDescription)}<br>
<b>slug:</b> ${kac(meta.slug)} · <b>yayın günü:</b> ${kac(meta.slot)} · <b>kategori:</b> ${kac(meta.category)}</div>
<h1>${kac(meta.title)}</h1>${kapak}${govde}</html>`);
  ' "$1" "${SITE_ADRESI%/}" "$UPLOADS_YOLU" 2>>"$gunluk"
}

# ---- görseller: ajanın yazdığı gorsel-plani.json'dan üret
gorselleri_uret() {
  local dir=$1 plan="$1/gorsel-plani.json"
  [[ $GORSEL_URET == gemini && -f $plan ]] || return 0
  local args=(--plan "$plan" --cikti-kok "$dir/.gorsel")
  [[ -n ${GEMINI_GORSEL_MODELI:-} ]] && args+=(--model "$GEMINI_GORSEL_MODELI")
  [[ -n ${GORSEL_ORTAMI:-} ]] && args+=(--ortam "$GORSEL_ORTAMI")
  [[ -n ${GORSEL_LOGO:-} && -f ${GORSEL_LOGO:-} ]] && args+=(--logo-dosyasi "$GORSEL_LOGO")
  [[ -n ${GORSEL_LOGO_TARIFI:-} ]] && args+=(--logo-tarifi "$GORSEL_LOGO_TARIFI")
  kayit "görseller üretiliyor: ${dir##*/}"
  if ! gizli_ile node "$BETIKLER/gemini-gorsel.mjs" "${args[@]}" >> "$gunluk" 2>&1; then
    kayit "görsel üretimi başarısız"
    return 1
  fi
  mkdir -p "$dir/images"
  find "$dir/.gorsel" -path '*/images/*.webp' -exec cp {} "$dir/images/" \; 2>/dev/null
  return 0
}

# ---- denetimler + blog servisine taslak olarak ekleme
tamamla() {
  local dir=$1 ad=${1##*/} sonuc="$1/denetim-sonucu.txt" kalan=0
  : > "$sonuc"
  gorselleri_uret "$dir" || printf '## görseller\nKALDI: görsel üretimi başarısız; ayrıntı %s\n\n' "$gunluk" >> "$sonuc"
  denetim() {
    local ad=$1; shift
    echo "## $ad" >> "$sonuc"
    if "$@" >> "$sonuc" 2>&1; then echo "GEÇTİ" >> "$sonuc"; else echo "KALDI" >> "$sonuc"; kalan=1; fi
    echo >> "$sonuc"
  }
  local cakisma=(--kurallar "$KURALLAR/KONULAR.md" --sayfalar "$KURALLAR/SAYFALAR.md" --dil "$YAZI_DILI")
  [[ -f $KURALLAR/blog-redirects.json ]] && cakisma+=(--yonlendirmeler "$KURALLAR/blog-redirects.json")
  [[ -f $KURALLAR/kutular.json ]] && cakisma+=(--kutular "$KURALLAR/kutular.json")
  denetim "yapı ve meta" node "$BETIKLER/blog-api-istemcisi.mjs" denetle "$dir" --en-az "$EN_AZ_KELIME" --en-cok "$EN_COK_KELIME"
  denetim "iddia" node "$BETIKLER/check-claims.mjs" "$dir" --kurallar "$KURALLAR/IDDIALAR.md"
  denetim "yamyamlık" node "$BETIKLER/check-overlap.mjs" "$dir" "${cakisma[@]}"
  denetim "bağlantılar" node "$BETIKLER/canli-dogrulama.mjs" --yerel "$dir" --kisa
  onizleme_yaz "$dir"
  if (( kalan )); then
    kayit "denetimden kaldı: ${dir##*/}"
    bildir "Taslak denetimden kaldı" "$(meta_alan "$dir" title) | düzeltip: run.sh --denetle $ad | ayrıntı: $sonuc"
    return 1
  fi
  echo "## blog servisine taslak olarak ekleme" >> "$sonuc"
  if gizli_ile node "$BETIKLER/blog-api-istemcisi.mjs" olustur "$dir" --en-az "$EN_AZ_KELIME" --en-cok "$EN_COK_KELIME" >> "$sonuc" 2>&1; then
    echo "GEÇTİ" >> "$sonuc"
  elif [[ -f $dir/draft-result.json ]]; then
    echo "UYARILI (taslak eklendi; uyarıları onaydan önce okuyun)" >> "$sonuc"
  else
    echo "KALDI" >> "$sonuc"
    kayit "blog servisine eklenemedi: ${dir##*/}"
    bildir "Taslak servise eklenemedi" "$(meta_alan "$dir" title) | tekrar: run.sh --denetle $ad | ayrıntı: $sonuc"
    return 1
  fi
  kayit "onay bekliyor: ${dir##*/}"
  bildir "Taslak onay bekliyor" "$(meta_alan "$dir" title) ($(meta_alan "$dir" slot)) | önizleme: $dir/onizleme.html | onay: run.sh --onayla $ad"
  return 0
}

# ---- yayın: yalnız onaylı taslak
yayinla() {
  local dir=$1 slug baslik url f kod
  [[ -f $dir/approved.json ]] || { echo "Onaylanmamış taslak yayınlanmaz: ${dir##*/}" >&2; return 1; }
  if grep -q '"published"' "$dir/meta.json" 2>/dev/null; then echo "Zaten yayında: ${dir##*/}"; return 0; fi
  # Aynı taslağı iki yerden (zamanlayıcı + elle) aynı anda yayınlamayı engelle. Yarıda ölen yayının
  # kilidi 60 dakika sonra bayat sayılır.
  find "$dir/.yayinlaniyor" -maxdepth 0 -mmin +60 -exec rmdir {} \; 2>/dev/null
  mkdir "$dir/.yayinlaniyor" 2>/dev/null || { echo "Bu taslak şu an yayınlanıyor: ${dir##*/}"; return 0; }
  slug=$(meta_alan "$dir" slug); baslik=$(meta_alan "$dir" title)
  kayit "yayın başladı: ${dir##*/}"

  if [[ -n ${GORSEL_YUKLEME_KOMUTU:-} ]]; then
    local komut=${GORSEL_YUKLEME_KOMUTU//\{klasor\}/$dir/images}
    if ! bash -c "$komut" >> "$gunluk" 2>&1; then
      rmdir "$dir/.yayinlaniyor"; bildir "Yayınlanamadı" "$baslik | görsel yükleme başarısız"; return 1
    fi
    # Görselleri YÜKLEDİKTEN sonra denetle (yüklemeden önce istek atmak CDN'de 404'ü önbelleğe alır).
    for f in "$dir"/images/*.webp; do
      [[ -f $f ]] || continue
      kod=$(curl -s -o /dev/null -A "$UA" -w '%{http_code}' "${SITE_ADRESI%/}$UPLOADS_YOLU${f##*/}")
      if [[ $kod != 200 ]]; then
        rmdir "$dir/.yayinlaniyor"; bildir "Yayınlanamadı" "$baslik | görsel erişilemiyor: ${f##*/} ($kod)"; return 1
      fi
    done
  else
    kayit "GORSEL_YUKLEME_KOMUTU boş: görsellerin sitede olduğu varsayıldı (yayından önce istek atılmadı)"
  fi

  if ! gizli_ile node "$BETIKLER/blog-api-istemcisi.mjs" yayinla "$dir" >> "$gunluk" 2>&1; then
    rmdir "$dir/.yayinlaniyor"; bildir "Yayınlanamadı" "$baslik | ayrıntı: $gunluk"; return 1
  fi
  rmdir "$dir/.yayinlaniyor"
  url=$(node -e 'try{console.log(require(process.argv[1]).published?.url??"")}catch{console.log("")}' "$dir/meta.json")
  if [[ -n ${DIZIN_KUYRUGU:-} && -n $url ]]; then
    touch "$DIZIN_KUYRUGU"
    grep -qxF "$url" "$DIZIN_KUYRUGU" || echo "$url" >> "$DIZIN_KUYRUGU"
  fi
  kayit "yayında: $url"
  # Yayından hemen sonra sayfa birkaç dakika eski ya da noindex dönebilir: 5 dakika sonra doğrula.
  if node "$BETIKLER/canli-dogrulama.mjs" --klasor "$dir" --bekle "${CANLI_DOGRULAMA_BEKLE:-300}" >> "$gunluk" 2>&1; then
    bildir "Yayınlandı" "$baslik | $url"
  else
    bildir "Yayınlandı, doğrulamada sorun var" "$baslik | $url | ayrıntı: $gunluk"
  fi
}

# ---- taslak üretimi (yapay zekâ ajanı)
taslak_uret() {
  local gun=$1 claude ajan_anahtari damga sonuc kod dir gorsel_talimati
  claude=$(claude_bul)
  if [[ -z $claude ]]; then bildir "Çalışmadı" "Claude Code bulunamadı (CLAUDE_BIN)"; return 1; fi
  if [[ ! -s $OTOMASYON/PROMPT.md ]]; then bildir "Çalışmadı" "PROMPT.md yok ya da boş: $OTOMASYON/PROMPT.md"; return 1; fi
  kilit_al || { kayit "başka bir çalıştırma sürüyor, çıkılıyor"; return 0; }
  kayit "=== taslak üretimi: $gun ($claude)"
  damga="$KAYITLAR/.baslangic.$$"
  touch "$damga"

  if [[ $GORSEL_URET == gemini ]]; then
    gorsel_talimati="\`<taslak>/gorsel-plani.json\` dosyasını yaz (yapı: \`{\"gorseller\": [{\"slug\", \"ad\", \"kisiler\", \"istem\", \"logo\"}]}\`). Üç görsel: kapak (\`ad\`: \`<slug>-kapak\`) ve gövde için \`<slug>-1\`, \`<slug>-2\`. \`slug\` alanı meta.json'daki slug ile aynı; post.html'deki src'ler ve meta.cover.file bu adların \`.webp\` hâli. \`istem\` İngilizce, yazının konusuna uygun gerçekçi bir sahne; okunur yazı, tanınır marka logosu ve çocuk yok. \`kisiler\` boş dizi olabilir. Logo istenmiyorsa \`logo\`: null. Görselleri sen üretmeyeceksin; run.sh üretir."
  else
    gorsel_talimati="Görsel üretme. post.html'de ve meta.json'da \`<slug>-kapak.webp\`, \`<slug>-1.webp\`, \`<slug>-2.webp\` adlarını kullan. SUMMARY.md'ye her görselin ne göstermesi gerektiğini birer cümleyle yaz; görselleri bir insan \`<taslak>/images/\` klasörüne koyacak."
  fi

  local istem
  istem=$(<"$OTOMASYON/PROMPT.md")
  istem=${istem//\{\{BUGUN\}\}/$bugun}
  istem=${istem//\{\{YAYIN_GUNU\}\}/$gun}
  istem=${istem//\{\{DIL\}\}/$YAZI_DILI}
  istem=${istem//\{\{TASLAKLAR\}\}/$TASLAKLAR}
  istem=${istem//\{\{KURALLAR\}\}/$KURALLAR}
  istem=${istem//\{\{BETIKLER\}\}/$BETIKLER}
  istem=${istem//\{\{OTOMASYON\}\}/$OTOMASYON}
  istem=${istem//\{\{SITE_ADRESI\}\}/${SITE_ADRESI%/}}
  istem=${istem//\{\{UPLOADS_YOLU\}\}/$UPLOADS_YOLU}
  istem=${istem//\{\{SINIF_ONEKI\}\}/$SINIF_ONEKI}
  istem=${istem//\{\{EN_AZ_KELIME\}\}/$EN_AZ_KELIME}
  istem=${istem//\{\{EN_COK_KELIME\}\}/$EN_COK_KELIME}
  istem=${istem//\{\{GORSEL_TALIMATI\}\}/$gorsel_talimati}

  # İzin kurallarında mutlak yol "//" ile başlar (Claude Code kuralı): "//$TASLAKLAR/**" → //Users/.../taslaklar/**
  local izinli=(
    "WebSearch" "WebFetch" "Glob" "Grep" "TodoWrite"
    "Read(/$KURALLAR/**)" "Read(/$TASLAKLAR/**)" "Read(/$BETIKLER/**)"
    "Edit(/$TASLAKLAR/**)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs liste:*)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs denetle:*)"
    "Bash(node $BETIKLER/check-claims.mjs:*)"
    "Bash(node $BETIKLER/check-overlap.mjs:*)"
    "Bash(node $BETIKLER/canli-dogrulama.mjs --yerel:*)"
    "Bash(node $OTOMASYON/kuyruk.mjs durum:*)"
    "Bash(node $OTOMASYON/kuyruk.mjs kategoriler:*)"
    "Bash(date:*)" "Bash(ls:*)"
  )
  local yasak=(
    "Read(/$GIZLI)" "Read(/$AYARLAR)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs olustur:*)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs yayinla:*)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs yama:*)"
    "Bash(node $BETIKLER/blog-api-istemcisi.mjs duzelt:*)"
    "Bash(node $OTOMASYON/kuyruk.mjs onayla:*)"
    "Bash(curl:*)" "Bash(wget:*)" "Bash(ssh:*)" "Bash(scp:*)" "Bash(git push:*)"
  )
  local ek=()
  [[ -n ${CLAUDE_MODEL:-} ]] && ek+=(--model "$CLAUDE_MODEL")

  # Ajanın ortamına yalnız Claude Code oturum anahtarı gider; diğer gizli değerler gitmez.
  local tok api
  tok=$(gizli_deger CLAUDE_CODE_OAUTH_TOKEN); api=$(gizli_deger ANTHROPIC_API_KEY)
  (
    cd "$TASLAKLAR" || exit 1
    [[ -n $tok ]] && export CLAUDE_CODE_OAUTH_TOKEN=$tok
    [[ -n $api ]] && export ANTHROPIC_API_KEY=$api
    "$claude" -p "$istem" ${ek[@]+"${ek[@]}"} \
      --permission-mode dontAsk \
      --no-session-persistence \
      --allowedTools "${izinli[@]}" \
      --disallowedTools "${yasak[@]}"
  ) >> "$gunluk" 2>&1
  kod=$?
  tok=''; api=''
  kayit "=== ajan bitti (çıkış kodu $kod)"
  kilit_birak

  # Bu çalıştırmada oluşan taslak (aynı güne birden çok taslak olabilir: başlangıçtan yeni olanı al)
  sonuc=$(find "$TASLAKLAR" -mindepth 2 -maxdepth 2 -name meta.json -newer "$damga" -path "*/$gun-*" ! -path '*-atlandi/*' 2>/dev/null | sort | tail -1)
  dir=${sonuc%/meta.json}
  if [[ -n $sonuc && -f $dir/post.html ]]; then
    tamamla "$dir"
  elif [[ -f $TASLAKLAR/$gun-atlandi/SUMMARY.md && $TASLAKLAR/$gun-atlandi/SUMMARY.md -nt $damga ]]; then
    bildir "$gun için yazı yok" "Uygun konu bulunamadı | ayrıntı: $TASLAKLAR/$gun-atlandi/SUMMARY.md"
  else
    bildir "Taslak oluşturulamadı" "ayrıntı: $gunluk"
  fi
  rm -f "$damga"
  return 0
}

kontrol() {
  local v claude tok
  echo "kontrol: $(date)"
  echo "ayarlar: $AYARLAR"
  v=$(node -e 'const [a,b]=process.versions.node.split(".").map(Number);console.log(process.versions.node+(a>20||(a===20&&b>=12)?"":" (20.12+ gerekli)"))' 2>/dev/null)
  echo "node: ${v:-YOK}"
  claude=$(claude_bul); echo "claude: ${claude:-YOK}"
  echo "curl: $(command -v curl || echo YOK)"
  for f in "$OTOMASYON/PROMPT.md" "$OTOMASYON/kuyruk.mjs" "$KURALLAR/IDDIALAR.md" "$KURALLAR/KONULAR.md" "$KURALLAR/SAYFALAR.md" \
           "$BETIKLER/blog-api-istemcisi.mjs" "$BETIKLER/check-claims.mjs" "$BETIKLER/check-overlap.mjs" "$BETIKLER/canli-dogrulama.mjs"; do
    [[ -f $f ]] && echo "var : $f" || echo "YOK : $f"
  done
  grep -q 'BURAYI DOLDURUN' "$OTOMASYON/PROMPT.md" 2>/dev/null && echo "UYARI: PROMPT.md içindeki 'Site ve okur' bölümü doldurulmamış"
  if [[ -f $GIZLI ]]; then
    local izin
    if [[ $(uname) == Darwin ]]; then izin=$(stat -f %Lp "$GIZLI"); else izin=$(stat -c %a "$GIZLI"); fi
    echo "gizli.env: var (izin $izin$([[ $izin == 600 ]] || echo ', 600 olmalı'))"
    for k in BLOG_API_KEY GEMINI_API_KEY INDEXNOW_ANAHTARI CLAUDE_CODE_OAUTH_TOKEN ANTHROPIC_API_KEY; do
      [[ -n $(gizli_deger "$k") ]] && echo "  $k: tanımlı" || echo "  $k: boş"
    done
  else
    echo "gizli.env: YOK ($GIZLI)"
  fi
  if [[ $GORSEL_URET == gemini ]]; then
    node -e 'require.resolve("sharp")' 2>/dev/null || (cd "$BETIKLER" && node -e 'require.resolve("sharp")' 2>/dev/null) \
      && echo "sharp: var" || echo "sharp: YOK (cd $BETIKLER && npm i sharp)"
  fi
  echo "blog servisi: $(node "$BETIKLER/blog-api-istemcisi.mjs" liste --locale "$YAZI_DILI" 2>&1 >/dev/null | tail -1)"
  [[ -d $kilit ]] && echo "kilit: VAR (pid $(cat "$kilit/pid" 2>/dev/null || echo yok))" || echo "kilit: yok"
  echo "bugünkü zamanlayıcı denemesi: $(cat "$KAYITLAR/$bugun.deneme" 2>/dev/null || echo 0) / $GUNLUK_DENEME_SINIRI"
  echo "sıra:"; kuyruk durum | sed 's/^/  /'
}

# ---- komutlar
komut=${1:-}
case $komut in
  --zamanlayici)
    # 1) Saati gelen onaylı yazı: üretim kilidinden bağımsız (taslak üretimi sürerken de yayın yapılır)
    if due=$(kuyruk zamani-gelen 2>/dev/null) && [[ -n $due ]]; then
      yayinla "$due" >> "$gunluk" 2>&1
    fi
    # 2) Taslak üretimi: yayın saatinden sonra, gerekiyorsa, günlük deneme sınırı içinde
    (( saat >= YAYIN_SAATI )) || exit 0
    kilit_temizle
    [[ -d $kilit ]] && exit 0
    gun=$(kuyruk siradaki 2>/dev/null) || exit 0
    deneme=$(cat "$KAYITLAR/$bugun.deneme" 2>/dev/null || echo 0)
    (( deneme < GUNLUK_DENEME_SINIRI )) || exit 0
    echo $((deneme + 1)) > "$KAYITLAR/$bugun.deneme"
    taslak_uret "$gun"
    ;;
  --taslak)
    if [[ ${2:-} =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
      [[ $2 < $bugun ]] && { echo "Geçmiş bir güne taslak üretilmez: $2" >&2; exit 1; }
      gun=$2
    else
      gun=$(kuyruk siradaki --zorla) || { echo "Şu an taslak gerekmiyor."; exit 0; }
    fi
    echo "$gun günü için taslak üretiliyor; günlük: $gunluk"
    taslak_uret "$gun"
    kuyruk durum
    ;;
  --denetle)
    dir=$(taslak_bul "${2:-}") || { echo "Taslak bulunamadı: ${2:-}" >&2; exit 1; }
    tamamla "$dir" && echo "Onay bekliyor: $dir" || { echo "Sorunlar: $dir/denetim-sonucu.txt"; exit 1; }
    ;;
  --onayla)
    dir=$(taslak_bul "${2:-}") || { echo "Taslak bulunamadı: ${2:-}" >&2; exit 1; }
    sonuc=$(kuyruk onayla "$dir") || exit 1
    kayit "onaylandı: ${dir##*/} → $sonuc"
    if [[ $sonuc == simdi ]]; then
      echo "Onaylandı; yayın saati geçtiği için şimdi yayınlanıyor."
      yayinla "$dir" 2>&1 | tee -a "$gunluk"
    else
      echo "Onaylandı; $sonuc günü saat $YAYIN_SAATI:00'da yayınlanacak."
    fi
    ;;
  --yayinla)
    dir=$(taslak_bul "${2:-}") || { echo "Taslak bulunamadı: ${2:-}" >&2; exit 1; }
    yayinla "$dir" 2>&1 | tee -a "$gunluk"
    ;;
  --durum) kuyruk durum ;;
  --kontrol) kontrol ;;
  *)
    sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
    ;;
esac
