#!/usr/bin/env node
// gsc-performans.mjs: Google Search Console Search Analytics (performans) sorgusu; sonucu TSV yazar.
//
// SALT OKUMA. Gereken: Node 18+, servis hesabı JSON anahtarı (mülkte en az "Sınırlı" kullanıcı),
// Google Cloud projesinde "Google Search Console API" etkin.
//
// Ortam değişkenleri:
//   GOOGLE_APPLICATION_CREDENTIALS  Servis hesabı JSON dosyasının yolu (önerilen).
//   GOOGLE_SA_JSON                  (İsteğe bağlı) Dosya yerine JSON'un kendisi ya da base64 hali.
//   GSC_MULKU                       'sc-domain:ornek.com' ya da 'https://ornek.com/'.
//
// Kullanım örnekleri:
//   export GOOGLE_APPLICATION_CREDENTIALS=<SERVIS_HESABI_JSON_YOLU>
//   export GSC_MULKU='sc-domain:ornek.com'
//
//   # Servis hesabının gördüğü mülkler ve izin düzeyi (siteRestrictedUser = Sınırlı)
//   node gsc-performans.mjs --siteler
//
//   # Son 28 gün (varsayılan: bitiş = bugünden 2 gün önce), sorgu bazında ilk 1000 satır
//   node gsc-performans.mjs --boyut query > sorgular.tsv
//
//   # Marka dışı sorgular (marka yazımlarını düzenli ifadeyle dışla)
//   node gsc-performans.mjs --boyut query --filtre 'query:excludingRegex:(markam|marka adim)' --satir 5000
//
//   # Bir sayfanın sorguları, belirli tarih aralığı
//   node gsc-performans.mjs --baslangic 2027-01-01 --bitis 2027-01-28 --boyut query \
//       --filtre 'page:equals:https://ornek.com/fiyatlar'
//
//   # Bir sorgu kümesinde hangi sayfalar gösterim alıyor (yamyamlık kontrolü)
//   node gsc-performans.mjs --boyut query,page --filtre 'query:contains:muhasebe programı'
//
//   # Günlük seyir (önce/sonra okuması için)
//   node gsc-performans.mjs --boyut date --filtre 'page:contains:/blog/'
//
//   # Toplam (boyutsuz) tek satır
//   node gsc-performans.mjs --baslangic 2027-01-01 --bitis 2027-01-28
//
// Seçenekler:
//   --baslangic YYYY-AA-GG   Varsayılan: bitişten 27 gün önce (28 günlük pencere).
//   --bitis YYYY-AA-GG       Varsayılan: bugünden 2 gün önce (son günler kesinleşmemiş olabilir).
//   --boyut a,b              query, page, country, device, date, searchAppearance (virgülle).
//   --filtre B:OP:DEGER      Tekrarlanabilir; hepsi VE ile bağlanır. B: query, page, country, device, searchAppearance.
//                            OP: equals, notEquals, contains, notContains, includingRegex, excludingRegex.
//                            Ülke kodu üç harfli küçük harf (tur, usa); cihaz DESKTOP / MOBILE / TABLET.
//   --satir N                Toplam en fazla kaç satır (varsayılan 1000). 25.000'den fazlası sayfalanarak çekilir.
//   --tur web|image|video|news|discover|googleNews  Arama türü (varsayılan web).
//   --veri all|final         'all' son günlerin kesinleşmemiş verisini de getirir (varsayılan final).
//   --baslik-yok             Başlık satırını yazma.
//
// Çıktı sütunları: <boyutlar...>  tik  gosterim  to_yuzde  sira
//   to_yuzde = tıklanma oranı yüzde (1 ondalık), sira = ortalama sıra (1 ondalık).

import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const KAPSAM = 'https://www.googleapis.com/auth/webmasters.readonly';
const API = 'https://searchconsole.googleapis.com/webmasters/v3';

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`);
  process.exit(1);
}

// ---------- Seçenekler ----------
const argv = process.argv.slice(2);
const s = { baslangic: null, bitis: null, boyutlar: [], filtreler: [], satir: 1000, tur: 'web', veri: 'final', baslik: true, siteler: false };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--baslangic') s.baslangic = argv[++i];
  else if (a === '--bitis') s.bitis = argv[++i];
  else if (a === '--boyut') s.boyutlar = argv[++i].split(',').map((x) => x.trim()).filter(Boolean);
  else if (a === '--filtre') s.filtreler.push(argv[++i]);
  else if (a === '--satir') s.satir = Math.max(1, Number(argv[++i]) || 1000);
  else if (a === '--tur') s.tur = argv[++i];
  else if (a === '--veri') s.veri = argv[++i];
  else if (a === '--baslik-yok') s.baslik = false;
  else if (a === '--siteler') s.siteler = true;
  else if (a === '-h' || a === '--yardim') {
    console.error('Kullanım: node gsc-performans.mjs [--siteler] [--baslangic YYYY-AA-GG] [--bitis YYYY-AA-GG] [--boyut query,page] [--filtre B:OP:DEGER] [--satir N] [--tur web] [--veri all|final]');
    process.exit(0);
  } else hata(`Bilinmeyen argüman: ${a}`);
}

const gun = (d) => d.toISOString().slice(0, 10);
const tarihMi = (x) => /^\d{4}-\d{2}-\d{2}$/.test(x);
if (!s.bitis) s.bitis = gun(new Date(Date.now() - 2 * 86400000));
if (!s.baslangic) s.baslangic = gun(new Date(new Date(`${s.bitis}T00:00:00Z`).getTime() - 27 * 86400000));
if (!tarihMi(s.baslangic) || !tarihMi(s.bitis)) hata('Tarihler YYYY-AA-GG biçiminde olmalı.');

const OPERATORLER = ['equals', 'notEquals', 'contains', 'notContains', 'includingRegex', 'excludingRegex'];
const filtreler = s.filtreler.map((f) => {
  const ilk = f.indexOf(':');
  const ikinci = f.indexOf(':', ilk + 1);
  if (ilk < 1 || ikinci < 0) hata(`Filtre biçimi B:OP:DEGER olmalı: ${f}`);
  const dimension = f.slice(0, ilk);
  const operator = f.slice(ilk + 1, ikinci);
  const expression = f.slice(ikinci + 1);
  if (!OPERATORLER.includes(operator)) hata(`Bilinmeyen operatör "${operator}". Geçerli: ${OPERATORLER.join(', ')}`);
  return { dimension, operator, expression };
});

// ---------- Servis hesabı ve jeton ----------
function servisHesabi() {
  let ham = '';
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      ham = readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8');
    } catch (e) {
      hata(`Servis hesabı dosyası okunamadı: ${e.code || e.message}`);
    }
  } else if (process.env.GOOGLE_SA_JSON) {
    ham = process.env.GOOGLE_SA_JSON.trim();
    if (!ham.startsWith('{')) ham = Buffer.from(ham, 'base64').toString('utf8');
  } else hata('GOOGLE_APPLICATION_CREDENTIALS (servis hesabı JSON yolu) ya da GOOGLE_SA_JSON verilmedi.');
  let sa;
  try {
    sa = JSON.parse(ham);
  } catch {
    hata('Servis hesabı JSON olarak okunamadı.');
  }
  if (!sa.client_email || !sa.private_key) hata('Dosya bir servis hesabı anahtarı değil.');
  return sa;
}

async function erisimJetonu() {
  const sa = servisHesabi();
  const simdi = Math.floor(Date.now() / 1000);
  const b64 = (x) => Buffer.from(x).toString('base64url');
  const baslik = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const govde = b64(JSON.stringify({ iss: sa.client_email, scope: KAPSAM, aud: 'https://oauth2.googleapis.com/token', iat: simdi, exp: simdi + 3600 }));
  const imza = createSign('RSA-SHA256').update(`${baslik}.${govde}`).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${baslik}.${govde}.${imza}` }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) hata(`Erişim jetonu alınamadı (HTTP ${r.status}): ${j.error_description || j.error || 'bilinmeyen'}`);
  return j.access_token;
}

// ---------- Çalıştır ----------
(async () => {
  const jeton = await erisimJetonu();
  const H = { Authorization: `Bearer ${jeton}`, 'content-type': 'application/json' };

  if (s.siteler) {
    const r = await fetch(`${API}/sites`, { headers: H });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) hata(`Mülkler okunamadı (HTTP ${r.status}): ${j.error?.message || ''}`);
    console.log('mulk\tizin');
    for (const x of j.siteEntry || []) console.log(`${x.siteUrl}\t${x.permissionLevel}`);
    if (!(j.siteEntry || []).length) console.error('Servis hesabı hiçbir mülkü görmüyor: Search Console > Ayarlar > Kullanıcılar ve izinler.');
    return;
  }

  const MULK = (process.env.GSC_MULKU || '').trim();
  if (!MULK) hata("GSC_MULKU ortam değişkeni yok. Örnek: export GSC_MULKU='sc-domain:ornek.com'");

  const satirlar = [];
  let baslangicSatiri = 0;
  while (satirlar.length < s.satir) {
    const istenen = Math.min(25000, s.satir - satirlar.length);
    const govde = {
      startDate: s.baslangic,
      endDate: s.bitis,
      dimensions: s.boyutlar,
      type: s.tur,
      dataState: s.veri,
      rowLimit: istenen,
      startRow: baslangicSatiri,
    };
    if (filtreler.length) govde.dimensionFilterGroups = [{ groupType: 'and', filters: filtreler }];
    const r = await fetch(`${API}/sites/${encodeURIComponent(MULK)}/searchAnalytics/query`, { method: 'POST', headers: H, body: JSON.stringify(govde) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) hata(`Sorgu başarısız (HTTP ${r.status}): ${j.error?.message || ''}`);
    const gelen = j.rows || [];
    satirlar.push(...gelen);
    if (gelen.length < istenen || !s.boyutlar.length) break;
    baslangicSatiri += gelen.length;
  }

  const temiz = (x) => String(x ?? '').replace(/[\t\r\n]+/g, ' ');
  if (s.baslik) console.log([...s.boyutlar, 'tik', 'gosterim', 'to_yuzde', 'sira'].join('\t'));
  for (const row of satirlar) {
    console.log([...(row.keys || []).map(temiz), row.clicks, row.impressions, (row.ctr * 100).toFixed(1), row.position.toFixed(1)].join('\t'));
  }
  console.error(`${satirlar.length} satır · ${MULK} · ${s.baslangic} → ${s.bitis} · veri=${s.veri}`);
})().catch((e) => hata(e.message));
