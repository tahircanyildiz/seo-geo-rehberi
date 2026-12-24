#!/usr/bin/env node
// Günlük blog otomasyonunun yayın sırası. Her güne (slot) bir yazı; taslak bir güne atanır, onaylanırsa o gün
// YAYIN_SAATI'nde yayınlanır. Durum, taslak klasöründeki dosyalardan okunur (veritabanı yok):
//
//   <TASLAKLAR>/<YYYY-MM-DD>-<slug>/
//     meta.json                → taslak hazırlanıyor (yarım)
//     denetim-sonucu.txt       → otomatik denetimden kaldı (draft-result.json yoksa)
//     draft-result.json        → blog servisinde taslak var, onay bekliyor
//     approved.json            → onaylandı, slot gününün yayın saatinde yayınlanacak
//     meta.json "published"    → yayında
//   <TASLAKLAR>/<YYYY-MM-DD>-atlandi/SUMMARY.md → o gün için uygun konu bulunamadı
//
// Gereksinim: Node.js 18+. Ağ erişimi yok.
//
// Ortam değişkenleri (run.sh ayarlar.env'den verir):
//   TASLAKLAR                taslak klasörlerinin kökü (zorunlu)
//   YAYIN_SAATI              yayın saati, 0-23 (varsayılan 10)
//   SON_TASLAK_SAATI         bu saatten sonra bugünün yazısı artık hazırlanmaz (varsayılan 18)
//   SAAT_DILIMI              ör. Europe/Istanbul (varsayılan: sistemin saat dilimi)
//   BEKLEYEN_SINIRI          bu kadar taslak onay bekliyorsa yenisi üretilmez (varsayılan 3)
//   ON_HAZIRLIK_GUN          en fazla kaç gün sonrası için taslak hazırlanır (varsayılan 1)
//   HAFTA_SONU_ON_HAZIRLIK   1 ise cuma ve cumartesi pazartesiye kadar hazırlanır (varsayılan 1)
//   KATEGORI_KOTALARI        son 7 takvim günü için kategori kotası, ör. "rehber:2,mevzuat:1,sektor:2"
//
// Kullanım:
//   node kuyruk.mjs siradaki [--zorla]       taslak üretilmesi gereken gün; gerek yoksa çıkış 1 ve nedeni
//   node kuyruk.mjs bekleyen                 onay bekleyen ilk taslağın klasörü
//   node kuyruk.mjs bul <klasör | slug>      taslak klasörünün tam yolu
//   node kuyruk.mjs onayla <klasör | slug>   onaylar; "simdi" (hemen yayınla) ya da yayın gününü yazar
//   node kuyruk.mjs zamani-gelen             saati gelmiş, onaylı ve yayınlanmamış ilk taslağın klasörü
//   node kuyruk.mjs kategoriler <YYYY-MM-DD> o gün için kategori kotalarının durumu (son 7 takvim günü)
//   node kuyruk.mjs durum                    son 7 gün ve ilerisi için özet
//
// Lisans: MIT
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

const TASLAKLAR = process.env.TASLAKLAR;
if (!TASLAKLAR) {
  console.error('TASLAKLAR ortam değişkeni gerekli (ayarlar.env).');
  process.exit(2);
}
const sayi = (ad, varsayilan) => {
  const v = Number(process.env[ad]);
  return Number.isFinite(v) && process.env[ad] !== '' && process.env[ad] !== undefined ? v : varsayilan;
};
const YAYIN_SAATI = sayi('YAYIN_SAATI', 10);
const SON_TASLAK_SAATI = sayi('SON_TASLAK_SAATI', 18);
const BEKLEYEN_SINIRI = sayi('BEKLEYEN_SINIRI', 3);
const ON_HAZIRLIK_GUN = sayi('ON_HAZIRLIK_GUN', 1);
const HAFTA_SONU = process.env.HAFTA_SONU_ON_HAZIRLIK !== '0';
const SAAT_DILIMI = process.env.SAAT_DILIMI || Intl.DateTimeFormat().resolvedOptions().timeZone;

// ---- tarih yardımcıları (hepsi SAAT_DILIMI'ne göre)
const simdi = new Date();
const parcalar = Object.fromEntries(
  new Intl.DateTimeFormat('en-CA', {
    timeZone: SAAT_DILIMI, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23',
  }).formatToParts(simdi).map((p) => [p.type, p.value]),
);
const bugun = `${parcalar.year}-${parcalar.month}-${parcalar.day}`;
const saat = Number(parcalar.hour);
const gunEkle = (iso, n) => new Date(Date.parse(`${iso}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const haftaGunu = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay(); // 0 pazar … 5 cuma, 6 cumartesi
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const insanGunu = (iso) => `${iso} ${GUNLER[haftaGunu(iso)]}`;

// ---- taslakları oku
function taslaklar() {
  if (!existsSync(TASLAKLAR)) return [];
  return readdirSync(TASLAKLAR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /^\d{4}-\d{2}-\d{2}-/.test(e.name))
    .map((e) => {
      const dir = join(TASLAKLAR, e.name);
      const metaYolu = join(dir, 'meta.json');
      let meta = {};
      try { if (existsSync(metaYolu)) meta = JSON.parse(readFileSync(metaYolu, 'utf8')); } catch { meta = {}; }
      const var_ = (f) => existsSync(join(dir, f));
      const durum = meta.published ? 'yayında'
        : e.name.endsWith('-atlandi') ? 'atlandı'
        : var_('approved.json') ? 'onaylandı'
        : var_('draft-result.json') ? 'onay bekliyor'
        : var_('denetim-sonucu.txt') ? 'denetimden kaldı'
        : 'yarım';
      return {
        dir, ad: e.name, slug: meta.slug ?? e.name.slice(11), slot: meta.slot ?? e.name.slice(0, 10),
        baslik: meta.title ?? '', kategori: meta.category ?? '', durum,
      };
    })
    .sort((a, b) => a.slot.localeCompare(b.slot) || a.ad.localeCompare(b.ad));
}

// Günü dolu sayılanlar: yayında, onaylı, onay bekleyen ya da atlanmış. Yarım ya da denetimden kalan taslak günü
// tutmaz; bir sonraki deneme aynı gün için yeniden üretir (günlük deneme sınırı run.sh'tadır).
const GUN_TUTAN = new Set(['yayında', 'onaylandı', 'onay bekliyor', 'atlandı']);
const doluGunler = (liste) => new Set(liste.filter((d) => GUN_TUTAN.has(d.durum)).map((d) => d.slot));
function bosGun(baslangic, liste) {
  const dolu = doluGunler(liste);
  let g = baslangic;
  while (dolu.has(g)) g = gunEkle(g, 1);
  return g;
}
// Önce tam yol ya da klasör adı (benzersiz); yalnız slug verilirse aynı slug'lı taslaklardan yayında olmayan en
// yenisi seçilir (aynı slug birden çok günde denenmiş olabilir).
function bul(hedef, liste) {
  if (!hedef) return null;
  const tam = resolve(hedef);
  const kesin = liste.find((d) => d.dir === tam || d.ad === hedef || d.ad === basename(tam));
  if (kesin) return kesin;
  const ayni = liste.filter((d) => d.slug === hedef);
  return ayni.filter((d) => d.durum !== 'yayında').pop() ?? ayni.pop() ?? null;
}

const [komut, arg] = process.argv.slice(2);
const liste = taslaklar();

if (komut === 'siradaki') {
  const zorla = arg === '--zorla';
  const bekleyen = liste.filter((d) => d.durum === 'onay bekliyor').length;
  if (bekleyen >= BEKLEYEN_SINIRI && !zorla) {
    console.log(`Onay bekleyen ${bekleyen} taslak var; yenisi üretilmiyor (önce bekleyenleri onaylayın ya da silin).`);
    process.exit(1);
  }
  const hg = haftaGunu(bugun);
  const ek = HAFTA_SONU && hg === 5 ? Math.max(3, ON_HAZIRLIK_GUN) : HAFTA_SONU && hg === 6 ? Math.max(2, ON_HAZIRLIK_GUN) : ON_HAZIRLIK_GUN;
  const ufuk = gunEkle(bugun, ek);
  const gun = bosGun(saat < SON_TASLAK_SAATI ? bugun : gunEkle(bugun, 1), liste);
  if (gun > ufuk && !zorla) {
    console.log(`${ufuk} gününe kadar bütün günlerin taslağı var.`);
    process.exit(1);
  }
  console.log(gun);
} else if (komut === 'bekleyen') {
  const d = liste.find((x) => x.durum === 'onay bekliyor');
  if (!d) process.exit(1);
  console.log(d.dir);
} else if (komut === 'bul') {
  const d = bul(arg, liste);
  if (!d) { console.error(`Taslak bulunamadı: ${arg}`); process.exit(1); }
  console.log(d.dir);
} else if (komut === 'onayla') {
  const d = bul(arg, liste);
  if (!d || d.durum !== 'onay bekliyor') {
    console.error(`Onay bekleyen bir taslak değil: ${arg} (${d?.durum ?? 'bulunamadı'})`);
    process.exit(1);
  }
  const metaYolu = join(d.dir, 'meta.json');
  const meta = JSON.parse(readFileSync(metaYolu, 'utf8'));
  // Günü geçmişse (geç onay) bugünden itibaren ilk boş güne kaydır.
  if (meta.slot < bugun) {
    meta.slot = bosGun(bugun, liste.filter((x) => x.dir !== d.dir));
    writeFileSync(metaYolu, JSON.stringify(meta, null, 2));
  }
  writeFileSync(join(d.dir, 'approved.json'), JSON.stringify({ at: simdi.toISOString(), slot: meta.slot }, null, 2));
  console.log(meta.slot === bugun && saat >= YAYIN_SAATI ? 'simdi' : meta.slot);
} else if (komut === 'zamani-gelen') {
  const d = liste.find((x) => x.durum === 'onaylandı' && (x.slot < bugun || (x.slot === bugun && saat >= YAYIN_SAATI)));
  if (!d) process.exit(1);
  console.log(d.dir);
} else if (komut === 'kategoriler') {
  // Takvime göre sayım: hedef günle birlikte önceki 6 gün. "Son 7 yazı" gibi adet bazlı sayım, aynı güne birden
  // çok yazı çıktığında kategorileri gereksiz yere kilitler.
  const hedef = /^\d{4}-\d{2}-\d{2}$/.test(arg ?? '') ? arg : bugun;
  const baslangic = gunEkle(hedef, -6);
  const kotalar = Object.fromEntries(
    (process.env.KATEGORI_KOTALARI ?? '').split(',').map((s) => s.trim()).filter(Boolean)
      .map((s) => { const [k, v] = s.split(':'); return [k.trim(), Number(v)]; }),
  );
  const sayim = {};
  for (const d of liste)
    if (d.kategori && d.durum !== 'atlandı' && GUN_TUTAN.has(d.durum) && d.slot >= baslangic && d.slot <= hedef)
      sayim[d.kategori] = (sayim[d.kategori] ?? 0) + 1;
  const adlar = [...new Set([...Object.keys(kotalar), ...Object.keys(sayim)])];
  if (!adlar.length) { console.log('KATEGORI_KOTALARI tanımlı değil; kategori sınırı yok.'); process.exit(0); }
  console.log(`Kategori kotaları (${baslangic} - ${hedef}, takvime göre):`);
  for (const k of adlar) {
    const kota = kotalar[k];
    const kul = sayim[k] ?? 0;
    const durum = kota === undefined ? 'kotasız' : kul >= kota ? 'DOLU' : 'açık';
    console.log(`  ${k.padEnd(20)} ${String(kul).padStart(2)} / ${kota ?? '-'}  ${durum}`);
  }
} else if (komut === 'durum') {
  const yakin = liste.filter((d) => d.slot >= gunEkle(bugun, -7));
  if (!yakin.length) console.log('Son 7 günde ve ileride taslak yok.');
  for (const d of yakin) console.log(`${insanGunu(d.slot).padEnd(24)} ${d.durum.padEnd(17)} ${d.baslik || d.ad}`);
} else {
  console.error('Kullanım: kuyruk.mjs siradaki [--zorla] | bekleyen | bul <slug> | onayla <slug> | zamani-gelen | kategoriler <gün> | durum');
  process.exit(2);
}
