#!/usr/bin/env node
// gsc-url-denetimi.mjs: Google Search Console URL Inspection API ile adreslerin dizin durumunu toplu ölçer.
//
// SALT OKUMA. Hiçbir şeyi değiştirmez, "Dizine eklenmesini iste" göndermez (bu API'de yok) ve
// Search Console arayüzündeki günlük istek kotasını harcamaz.
//
// Gereken:
//   - Node 18 veya üstü (yerleşik fetch ve crypto; npm paketi gerekmez).
//   - Google servis hesabı JSON anahtarı. Search Console'da bu servis hesabı mülke en az "Sınırlı"
//     kullanıcı olarak eklenmiş olmalı. Google Cloud projesinde "Google Search Console API" etkin olmalı.
//
// Ortam değişkenleri:
//   GOOGLE_APPLICATION_CREDENTIALS  Servis hesabı JSON dosyasının yolu (önerilen).
//   GOOGLE_SA_JSON                  (İsteğe bağlı) Dosya yerine JSON'un kendisi ya da base64 hali.
//   GSC_MULKU                       Mülk: alan adı mülkü için 'sc-domain:ornek.com',
//                                   URL öneki mülkü için 'https://ornek.com/'.
//
// Kullanım:
//   export GOOGLE_APPLICATION_CREDENTIALS=<SERVIS_HESABI_JSON_YOLU>
//   export GSC_MULKU='sc-domain:ornek.com'
//   node gsc-url-denetimi.mjs adresler.txt > sonuc.tsv
//   node gsc-url-denetimi.mjs adresler.txt --paralel 4 > sonuc.tsv
//   # Yarıda kaldıysa: önceki sonuçtaki adresleri atla, başlıksız ekle
//   node gsc-url-denetimi.mjs adresler.txt --paralel 4 --atla sonuc.tsv --baslik-yok >> sonuc.tsv
//
// Girdi: satır başına bir adres. Boş satırlar ve '#' ile başlayan satırlar atlanır. Yinelenenler bir kez sorulur.
//   Girdi yerine '-' verilirse standart girdiden okunur.
//
// Seçenekler:
//   --paralel N        Aynı anda kaç istek (1-8, varsayılan 1). Sıralı çalışmada adres başına birkaç saniye sürer.
//   --dil KOD          Kapsam durumunun dili (varsayılan 'tr'; 'en-US' İngilizce verir).
//   --atla DOSYA       Bu TSV'nin ilk sütunundaki adresler sorulmaz (yarıda kalan taramayı tamamlamak için).
//   --baslik-yok       Başlık satırını yazma (>> ile eklerken).
//   --site-haritalari  Önce mülkteki site haritalarının özetini standart hataya (stderr) yaz.
//   --ozet             Sonda kapsam durumlarına göre sayımı standart hataya yaz.
//
// Çıktı (standart çıktı, TSV; paralelde satır sırası girdi sırasından farklı olabilir):
//   adres  http  karar  kapsam  son_tarama  getirme  dizin_izni  robots  kullanici_canonical
//   google_canonical  site_haritasi_sayisi  yonlendiren_sayisi
//   karar: PASS (dizinde), NEUTRAL, FAIL. kapsam: "Gönderildi ve dizine eklendi",
//   "URL Google tarafından bilinmiyor", "Keşfedildi - şu anda dizine eklenmiş değil",
//   "Tarandı - şu anda dizine eklenmiş değil" gibi (dil seçeneğine göre).
//   Hata olursa http sütununda HTTP kodu ya da 'HATA', kapsam sütununda mesaj olur.
//
// Notlar:
//   - Google'ın yayımladığı kota: mülk başına günde 2.000, dakikada 600 istek (güncel değeri belgeden kontrol edin).
//   - 429 ve 5xx cevaplarında artan beklemeyle 4 kez yeniden dener.
//   - Erişim jetonu 1 saat geçerlidir; betik süresi dolmadan yeniler (uzun listelerde yarıda kalmayı önlemek için).
//   - Anahtar ekrana ya da çıktıya yazılmaz.

import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const KAPSAM = 'https://www.googleapis.com/auth/webmasters.readonly';

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`);
  process.exit(1);
}

// ---------- Seçenekler ----------
const argv = process.argv.slice(2);
const secenek = { paralel: 1, dil: 'tr', atla: null, baslik: true, haritalar: false, ozet: false };
let girdi = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--paralel') secenek.paralel = Math.max(1, Math.min(8, Number(argv[++i]) || 1));
  else if (a === '--dil') secenek.dil = argv[++i];
  else if (a === '--atla') secenek.atla = argv[++i];
  else if (a === '--baslik-yok') secenek.baslik = false;
  else if (a === '--site-haritalari') secenek.haritalar = true;
  else if (a === '--ozet') secenek.ozet = true;
  else if (a === '-h' || a === '--yardim') {
    console.error('Kullanım: node gsc-url-denetimi.mjs adresler.txt [--paralel N] [--dil tr] [--atla eski.tsv] [--baslik-yok] [--site-haritalari] [--ozet]');
    process.exit(0);
  } else if (!girdi) girdi = a;
  else hata(`Bilinmeyen argüman: ${a}`);
}
if (!girdi) hata('Girdi dosyası verilmedi. Kullanım: node gsc-url-denetimi.mjs adresler.txt');

const MULK = (process.env.GSC_MULKU || '').trim();
if (!MULK) hata("GSC_MULKU ortam değişkeni yok. Örnek: export GSC_MULKU='sc-domain:ornek.com'");

// ---------- Servis hesabı ve jeton ----------
function servisHesabi() {
  let ham = '';
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      ham = readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8');
    } catch (e) {
      hata(`Servis hesabı dosyası okunamadı (GOOGLE_APPLICATION_CREDENTIALS): ${e.code || e.message}`);
    }
  } else if (process.env.GOOGLE_SA_JSON) {
    ham = process.env.GOOGLE_SA_JSON.trim();
    if (!ham.startsWith('{')) ham = Buffer.from(ham, 'base64').toString('utf8');
  } else {
    hata('GOOGLE_APPLICATION_CREDENTIALS (servis hesabı JSON yolu) ya da GOOGLE_SA_JSON verilmedi.');
  }
  let sa;
  try {
    sa = JSON.parse(ham);
  } catch {
    hata('Servis hesabı JSON olarak okunamadı.');
  }
  if (!sa.client_email || !sa.private_key) hata('Dosya bir servis hesabı anahtarı değil (client_email / private_key yok).');
  return sa;
}

const SA = servisHesabi();
let jeton = null;
let jetonBitis = 0;

async function erisimJetonu() {
  const simdi = Math.floor(Date.now() / 1000);
  if (jeton && simdi < jetonBitis - 300) return jeton;
  const b64 = (x) => Buffer.from(x).toString('base64url');
  const baslik = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const govde = b64(JSON.stringify({ iss: SA.client_email, scope: KAPSAM, aud: 'https://oauth2.googleapis.com/token', iat: simdi, exp: simdi + 3600 }));
  const imza = createSign('RSA-SHA256').update(`${baslik}.${govde}`).sign(SA.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${baslik}.${govde}.${imza}` }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) hata(`Erişim jetonu alınamadı (HTTP ${r.status}): ${j.error_description || j.error || 'bilinmeyen'}`);
  jeton = j.access_token;
  jetonBitis = simdi + (j.expires_in || 3600);
  return jeton;
}

// ---------- Girdi ----------
function satirlar(dosya) {
  const metin = dosya === '-' ? readFileSync(0, 'utf8') : readFileSync(dosya, 'utf8');
  return metin.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
}

let adresler = [...new Set(satirlar(girdi).map((s) => s.split('\t')[0]).filter((s) => /^https?:\/\//.test(s)))];
if (secenek.atla) {
  const atlanacak = new Set(satirlar(secenek.atla).map((s) => s.split('\t')[0]));
  const once = adresler.length;
  adresler = adresler.filter((u) => !atlanacak.has(u));
  console.error(`${once - adresler.length} adres önceki sonuçta var, atlanıyor.`);
}
if (!adresler.length) {
  console.error('Sorulacak adres yok.');
  process.exit(0);
}

// ---------- İstekler ----------
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const temiz = (x) => String(x ?? '').replace(/[\t\r\n]+/g, ' ');

async function siteHaritalari() {
  const t = await erisimJetonu();
  const r = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(MULK)}/sitemaps`, {
    headers: { Authorization: `Bearer ${t}` },
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    console.error(`Site haritaları okunamadı (HTTP ${r.status}): ${j.error?.message || ''}`);
    return;
  }
  for (const s of j.sitemap || []) {
    const icerik = (s.contents || []).map((c) => `${c.type}:${c.submitted}`).join(',');
    console.error(`SITE_HARITASI\t${s.path}\tgonderim=${s.lastSubmitted || '-'}\tokuma=${s.lastDownloaded || '-'}\t${icerik}\thata=${s.errors || 0}\tuyari=${s.warnings || 0}`);
  }
}

async function denetle(adres) {
  for (let deneme = 0; deneme < 5; deneme++) {
    let r;
    let j = {};
    try {
      const t = await erisimJetonu();
      r = await fetch('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}`, 'content-type': 'application/json' },
        body: JSON.stringify({ inspectionUrl: adres, siteUrl: MULK, languageCode: secenek.dil }),
      });
      j = await r.json().catch(() => ({}));
    } catch (e) {
      if (deneme < 4) {
        await bekle(3000 * (deneme + 1));
        continue;
      }
      return [adres, 'HATA', '', temiz(e.message)];
    }
    if ((r.status === 429 || r.status >= 500) && deneme < 4) {
      await bekle(3000 * (deneme + 1));
      continue;
    }
    if (!r.ok) return [adres, r.status, '', temiz(j.error?.message || 'bilinmeyen hata')];
    const i = j.inspectionResult?.indexStatusResult || {};
    return [
      adres,
      r.status,
      i.verdict || '',
      temiz(i.coverageState || ''),
      i.lastCrawlTime || '',
      i.pageFetchState || '',
      i.indexingState || '',
      i.robotsTxtState || '',
      i.userCanonical || '',
      i.googleCanonical || '',
      (i.sitemap || []).length,
      (i.referringUrls || []).length,
    ];
  }
  return [adres, 'YENIDEN_DENEME_BASARISIZ'];
}

const BASLIK = ['adres', 'http', 'karar', 'kapsam', 'son_tarama', 'getirme', 'dizin_izni', 'robots', 'kullanici_canonical', 'google_canonical', 'site_haritasi_sayisi', 'yonlendiren_sayisi'];

(async () => {
  if (secenek.haritalar) await siteHaritalari();
  if (secenek.baslik) console.log(BASLIK.join('\t'));

  const kuyruk = [...adresler];
  const toplam = kuyruk.length;
  let biten = 0;
  const sayim = new Map();
  const baslangic = Date.now();

  await Promise.all(
    Array.from({ length: secenek.paralel }, async () => {
      while (kuyruk.length) {
        const adres = kuyruk.shift();
        const satir = await denetle(adres);
        console.log(satir.join('\t'));
        biten++;
        const anahtar = satir[3] || String(satir[1]);
        sayim.set(anahtar, (sayim.get(anahtar) || 0) + 1);
        if (biten % 10 === 0 || biten === toplam) {
          const sn = Math.round((Date.now() - baslangic) / 1000);
          console.error(`${biten}/${toplam} adres (${sn} sn)`);
        }
      }
    }),
  );

  if (secenek.ozet) {
    console.error('\nKapsam durumlarına göre:');
    for (const [k, v] of [...sayim.entries()].sort((a, b) => b[1] - a[1])) console.error(`${String(v).padStart(5)}  ${k}`);
  }
})().catch((e) => hata(e.message));
