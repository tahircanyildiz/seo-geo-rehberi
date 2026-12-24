#!/usr/bin/env node
// indexnow-gonder.mjs: Değişen adresleri IndexNow ile Bing ve Yandex'e bildirir.
//
// Google IndexNow kullanmaz; Google için site haritası ve Search Console geçerlidir.
// Gereken: Node 18+. Sitenin kökünde https://ornek.com/<INDEXNOW_ANAHTARI>.txt dosyası yayında olmalı
// (içeriği yalnız anahtar). Anahtar üretmek için: openssl rand -hex 16
//
// Ortam değişkeni:
//   INDEXNOW_KEY   <INDEXNOW_ANAHTARI>. Gizli değildir (herkese açık dosyada durur) ama koda gömmeyin.
//
// Kullanım örnekleri:
//   export INDEXNOW_KEY=<INDEXNOW_ANAHTARI>
//
//   # Dosyadaki adresler (satır başına bir adres; '#' ve boş satırlar atlanır)
//   node indexnow-gonder.mjs --alan ornek.com degisen-adresler.txt
//
//   # Site haritasındaki bütün adresler (adres ya da yerel dosya; site haritası dizini de olur)
//   node indexnow-gonder.mjs --alan ornek.com --site-haritasi https://ornek.com/sitemap.xml
//   node indexnow-gonder.mjs --alan ornek.com --site-haritasi ./sitemap.xml
//
//   # Göndermeden ne gideceğini gör
//   node indexnow-gonder.mjs --alan ornek.com degisen-adresler.txt --kuru
//
// Seçenekler:
//   --alan ALAN          Zorunlu. 'www' olmadan alan adı. Yalnız bu alan adındaki adresler gönderilir.
//   --site-haritasi X    Adres listesi yerine site haritası (http(s) adresi ya da dosya yolu).
//   --anahtar-yeri URL   Anahtar dosyasının adresi (varsayılan https://<alan>/<anahtar>.txt).
//   --uc URL             IndexNow ucu (varsayılan https://api.indexnow.org/indexnow; bildirim katılımcı
//                        motorlara paylaşılır).
//   --kuru               İstek atma; adres sayısını ve ilk adresleri yaz.
//   --anahtar-kontrolu-yok  Göndermeden önce anahtar dosyasını kontrol etme.
//
// HTTP cevapları: 200 alındı · 202 alındı, anahtar doğrulaması bekliyor · 400 geçersiz istek ·
//   403 anahtar geçersiz / dosya okunamadı · 422 adresler bu alan adına ait değil ya da anahtar uyuşmuyor ·
//   429 çok sık gönderim.
//
// Tuzak: Site Cloudflare gibi bir bot korumasının arkasındaysa, site haritasını betikle dışarıdan okumak
//   bot doğrulama sayfası döndürebilir ("0 adres"). O durumda site haritasını tarayıcıdan kaydedip dosya
//   olarak verin ya da betiği sunucunun kendisinde çalıştırın.

import { readFileSync } from 'node:fs';

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
const s = { alan: null, haritasi: null, anahtarYeri: null, uc: 'https://api.indexnow.org/indexnow', kuru: false, kontrol: true, dosya: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--alan') s.alan = argv[++i];
  else if (a === '--site-haritasi') s.haritasi = argv[++i];
  else if (a === '--anahtar-yeri') s.anahtarYeri = argv[++i];
  else if (a === '--uc') s.uc = argv[++i];
  else if (a === '--kuru') s.kuru = true;
  else if (a === '--anahtar-kontrolu-yok') s.kontrol = false;
  else if (a === '-h' || a === '--yardim') {
    console.error('Kullanım: node indexnow-gonder.mjs --alan <alan-adi> (adresler.txt | --site-haritasi URL|dosya) [--kuru]');
    process.exit(0);
  } else if (!s.dosya) s.dosya = a;
  else hata(`Bilinmeyen argüman: ${a}`);
}

const ANAHTAR = (process.env.INDEXNOW_KEY || '').trim();
if (!s.alan) hata('--alan verilmedi.');
if (!/^[a-zA-Z0-9-]{8,128}$/.test(ANAHTAR)) hata('INDEXNOW_KEY yok ya da geçersiz (8-128 karakter, harf, rakam, tire).');
if (!s.dosya && !s.haritasi) hata('Adres dosyası ya da --site-haritasi verin.');
const alan = s.alan.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
const anahtarYeri = s.anahtarYeri || `https://${alan}/${ANAHTAR}.txt`;

const TARAYICI = { 'user-agent': 'Mozilla/5.0 (compatible; indexnow-gonder/1.0)' };

async function metinAl(kaynak) {
  if (/^https?:\/\//.test(kaynak)) {
    const r = await fetch(kaynak, { headers: TARAYICI, signal: AbortSignal.timeout(30000) });
    if (!r.ok) hata(`${kaynak} okunamadı: HTTP ${r.status}`);
    return r.text();
  }
  return readFileSync(kaynak, 'utf8');
}

async function haritaAdresleri(kaynak, derinlik = 0) {
  const xml = await metinAl(kaynak);
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  if (/<sitemapindex[\s>]/.test(xml)) {
    if (derinlik > 1) return [];
    const hepsi = [];
    for (const alt of locs) hepsi.push(...(await haritaAdresleri(alt, derinlik + 1)));
    return hepsi;
  }
  return locs;
}

(async () => {
  let adresler = s.haritasi
    ? await haritaAdresleri(s.haritasi)
    : readFileSync(s.dosya, 'utf8').split(/\r?\n/).map((x) => x.trim().split('\t')[0]).filter((x) => x && !x.startsWith('#'));

  const once = adresler.length;
  adresler = [...new Set(adresler)].filter((u) => {
    try {
      return new URL(u).hostname === alan;
    } catch {
      return false;
    }
  });
  if (once !== adresler.length) console.error(`${once - adresler.length} adres yinelenen ya da başka alan adına ait olduğu için çıkarıldı.`);
  if (!adresler.length) hata('Gönderilecek adres yok (site haritası bot doğrulama sayfası döndürmüş olabilir).');

  if (s.kuru) {
    console.log(`${adresler.length} adres gönderilecekti (${alan}). İlk 10:`);
    for (const u of adresler.slice(0, 10)) console.log(`  ${u}`);
    return;
  }

  if (s.kontrol) {
    try {
      const r = await fetch(anahtarYeri, { headers: TARAYICI, signal: AbortSignal.timeout(15000) });
      const icerik = (await r.text()).trim();
      if (!r.ok || icerik !== ANAHTAR) console.error(`UYARI: anahtar dosyası beklenen gibi değil (${anahtarYeri}: HTTP ${r.status}). Motorlar 403 verebilir.`);
    } catch (e) {
      console.error(`UYARI: anahtar dosyası kontrol edilemedi: ${e.message}`);
    }
  }

  // IndexNow tek istekte en fazla 10.000 adres kabul eder.
  for (let i = 0; i < adresler.length; i += 10000) {
    const parti = adresler.slice(i, i + 10000);
    const r = await fetch(s.uc, {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: alan, key: ANAHTAR, keyLocation: anahtarYeri, urlList: parti }),
      signal: AbortSignal.timeout(30000),
    });
    const anlam = { 200: 'alındı', 202: 'alındı, anahtar doğrulaması bekliyor', 400: 'geçersiz istek', 403: 'anahtar geçersiz', 422: 'adres / alan adı uyuşmuyor', 429: 'çok sık gönderim' }[r.status] || '';
    console.log(`${parti.length} adres gönderildi: HTTP ${r.status} ${anlam}`);
    if (r.status >= 400) {
      const govde = await r.text().catch(() => '');
      if (govde) console.error(govde.slice(0, 400));
      process.exitCode = 1;
    }
  }
})().catch((e) => hata(e.message));
