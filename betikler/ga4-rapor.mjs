#!/usr/bin/env node
// ga4-rapor.mjs: GA4 Data API (runReport) ile rapor çeker; sonucu TSV yazar.
//
// SALT OKUMA. Gereken: Node 18+, servis hesabı JSON anahtarı. Servis hesabı GA4 mülküne
// "Görüntüleyici" olarak eklenmiş olmalı (Yönetici > Mülk erişim yönetimi). Google Cloud projesinde
// "Google Analytics Data API" etkin olmalı.
//
// Ortam değişkenleri:
//   GOOGLE_APPLICATION_CREDENTIALS  Servis hesabı JSON dosyasının yolu (önerilen).
//   GOOGLE_SA_JSON                  (İsteğe bağlı) Dosya yerine JSON'un kendisi ya da base64 hali.
//   GA4_MULK_KIMLIGI                GA4 mülkünün SAYISAL kimliği (<GA4_MULK_KIMLIGI>). Sayfaya gömülen
//                                   'G-...' ölçüm kimliği DEĞİL. Yönetici > Mülk ayrıntıları'nda yazar.
//
// Kullanım örnekleri:
//   export GOOGLE_APPLICATION_CREDENTIALS=<SERVIS_HESABI_JSON_YOLU>
//   export GA4_MULK_KIMLIGI=<GA4_MULK_KIMLIGI>
//
//   # Kanal başına oturum ve önemli etkinlik, son 28 gün
//   node ga4-rapor.mjs --boyut sessionDefaultChannelGroup --metrik sessions,keyEvents
//
//   # Olay sayıları
//   node ga4-rapor.mjs --boyut eventName --metrik eventCount --satir 50
//
//   # "Atanmamış" kanal nereden geliyor (olay parametresine source/medium adı verilmiş mi?)
//   node ga4-rapor.mjs --boyut sessionSource,sessionMedium --metrik sessions \
//       --filtre 'sessionDefaultChannelGroup:EXACT:Unassigned'
//
//   # Organik açılış sayfaları ve önemli etkinlik
//   node ga4-rapor.mjs --boyut landingPage --metrik sessions,keyEvents \
//       --filtre 'sessionDefaultChannelGroup:EXACT:Organic Search' --satir 100
//
//   # Bir önemli etkinliğin kaynağı (ör. sign_up)
//   node ga4-rapor.mjs --boyut sessionSource --metrik eventCount --filtre 'eventName:EXACT:sign_up'
//
//   # Özel olay parametresine göre (parametre GA4'te özel boyut olarak tanımlanmış olmalı)
//   node ga4-rapor.mjs --boyut customEvent:channel --metrik keyEvents
//
//   # Tek JSON nesnesiyle sorgu (sık kullanılan sorguları dosyada saklayıp yeniden çalıştırmak için)
//   node ga4-rapor.mjs --sorgu '{"startDate":"28daysAgo","endDate":"yesterday","dimensions":["sessionDefaultChannelGroup"],"metrics":["sessions"],"filters":[{"dimension":"eventName","value":"sign_up","match":"EXACT"}],"limit":100}'
//
// Seçenekler:
//   --baslangic X   'YYYY-AA-GG', 'today', 'yesterday', 'NdaysAgo' (varsayılan 28daysAgo)
//   --bitis X       Aynı biçim (varsayılan yesterday)
//   --boyut a,b     GA4 API boyut adları (virgülle). Boş bırakılabilir (toplam).
//   --metrik a,b    GA4 API metrik adları (en az bir tane; varsayılan sessions).
//   --filtre B:ESLESME:DEGER  Tekrarlanabilir, VE ile bağlanır. ESLESME: EXACT, BEGINS_WITH, ENDS_WITH,
//                   CONTAINS, FULL_REGEXP, PARTIAL_REGEXP. Başına '!' konursa (ör. '!eventName:EXACT:x') DEĞİL.
//   --siralama M    Sıralanacak metrik; başına '-' azalan (varsayılan: ilk metrik azalan).
//   --satir N       En fazla satır (varsayılan 100, üst sınır 250000).
//   --baslik-yok    Başlık satırını yazma.
//
// Çıktı: <boyutlar...>  <metrikler...>  (TSV). Satır sayısı ve örnekleme uyarısı standart hataya yazılır.

import { readFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const KAPSAM = 'https://www.googleapis.com/auth/analytics.readonly';

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`);
  process.exit(1);
}

// ---------- Seçenekler ----------
const argv = process.argv.slice(2);
let q = { startDate: '28daysAgo', endDate: 'yesterday', dimensions: [], metrics: ['sessions'], filters: [], orderBy: null, limit: 100 };
let baslik = true;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--baslangic') q.startDate = argv[++i];
  else if (a === '--bitis') q.endDate = argv[++i];
  else if (a === '--boyut') q.dimensions = argv[++i].split(',').map((x) => x.trim()).filter(Boolean);
  else if (a === '--metrik') q.metrics = argv[++i].split(',').map((x) => x.trim()).filter(Boolean);
  else if (a === '--filtre') {
    const f = argv[++i];
    const ters = f.startsWith('!');
    const g = ters ? f.slice(1) : f;
    const ilk = g.indexOf(':');
    const ikinci = g.indexOf(':', ilk + 1);
    if (ilk < 1 || ikinci < 0) hata(`Filtre biçimi B:ESLESME:DEGER olmalı: ${f}`);
    q.filters.push({ dimension: g.slice(0, ilk), match: g.slice(ilk + 1, ikinci), value: g.slice(ikinci + 1), not: ters });
  } else if (a === '--siralama') q.orderBy = argv[++i];
  else if (a === '--satir') q.limit = Math.min(250000, Math.max(1, Number(argv[++i]) || 100));
  else if (a === '--baslik-yok') baslik = false;
  else if (a === '--sorgu') {
    const j = JSON.parse(argv[++i]);
    q = {
      startDate: j.startDate || q.startDate,
      endDate: j.endDate || q.endDate,
      dimensions: j.dimensions || [],
      metrics: j.metrics || ['sessions'],
      filters: (j.filters || (j.filter ? [j.filter] : [])).map((x) => ({ dimension: x.dimension, match: x.match || 'EXACT', value: x.value, not: false })),
      orderBy: null,
      limit: j.limit || 100,
    };
  } else if (a === '-h' || a === '--yardim') {
    console.error('Kullanım: node ga4-rapor.mjs [--baslangic 28daysAgo] [--bitis yesterday] [--boyut a,b] [--metrik a,b] [--filtre B:ESLESME:DEGER] [--siralama -metrik] [--satir N]');
    process.exit(0);
  } else hata(`Bilinmeyen argüman: ${a}`);
}
if (!q.metrics.length) hata('En az bir metrik gerekli (--metrik).');

const MULK = (process.env.GA4_MULK_KIMLIGI || '').trim();
if (!/^\d+$/.test(MULK)) hata('GA4_MULK_KIMLIGI sayısal mülk kimliği olmalı (G-... ölçüm kimliği değil).');

const ESLESMELER = ['EXACT', 'BEGINS_WITH', 'ENDS_WITH', 'CONTAINS', 'FULL_REGEXP', 'PARTIAL_REGEXP'];
for (const f of q.filters) if (!ESLESMELER.includes(f.match)) hata(`Bilinmeyen eşleşme "${f.match}". Geçerli: ${ESLESMELER.join(', ')}`);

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
  const baslikJwt = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const govde = b64(JSON.stringify({ iss: sa.client_email, scope: KAPSAM, aud: 'https://oauth2.googleapis.com/token', iat: simdi, exp: simdi + 3600 }));
  const imza = createSign('RSA-SHA256').update(`${baslikJwt}.${govde}`).sign(sa.private_key).toString('base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${baslikJwt}.${govde}.${imza}` }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) hata(`Erişim jetonu alınamadı (HTTP ${r.status}): ${j.error_description || j.error || 'bilinmeyen'}`);
  return j.access_token;
}

// ---------- Çalıştır ----------
(async () => {
  const jeton = await erisimJetonu();
  const siralama = q.orderBy || `-${q.metrics[0]}`;
  const govde = {
    dateRanges: [{ startDate: q.startDate, endDate: q.endDate }],
    dimensions: q.dimensions.map((name) => ({ name })),
    metrics: q.metrics.map((name) => ({ name })),
    limit: q.limit,
    orderBys: [{ metric: { metricName: siralama.replace(/^-/, '') }, desc: siralama.startsWith('-') }],
  };
  const ifade = (f) => {
    const e = { filter: { fieldName: f.dimension, stringFilter: { value: f.value, matchType: f.match } } };
    return f.not ? { notExpression: e } : e;
  };
  if (q.filters.length === 1) govde.dimensionFilter = ifade(q.filters[0]);
  else if (q.filters.length > 1) govde.dimensionFilter = { andGroup: { expressions: q.filters.map(ifade) } };

  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${MULK}:runReport`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jeton}`, 'content-type': 'application/json' },
    body: JSON.stringify(govde),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) hata(`Rapor alınamadı (HTTP ${r.status}): ${j.error?.message || ''}`);

  const temiz = (x) => String(x ?? '').replace(/[\t\r\n]+/g, ' ');
  if (baslik) console.log([...(j.dimensionHeaders || []).map((h) => h.name), ...(j.metricHeaders || []).map((h) => h.name)].join('\t'));
  for (const row of j.rows || []) {
    console.log([...(row.dimensionValues || []).map((d) => temiz(d.value)), ...(row.metricValues || []).map((m) => m.value)].join('\t'));
  }
  const ust = j.metadata || {};
  console.error(`${(j.rows || []).length} satır gösterildi / toplam ${j.rowCount ?? 0} · ${q.startDate} → ${q.endDate}`);
  if (ust.samplingMetadatas?.length) console.error('UYARI: rapor örneklenmiş (sampling); rakamlar yaklaşık.');
  if (ust.dataLossFromOtherRow) console.error('UYARI: "(other)" satırına veri düştü (yüksek kardinalite); boyutu daraltın.');
})().catch((e) => hata(e.message));
