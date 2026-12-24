#!/usr/bin/env node
// metrica-rapor.mjs: Yandex Metrica Reporting / Management API'den rapor çeker (yalnız GET).
//
// SALT OKUMA. Yalnız izinli okuma yollarına GET isteği atar; hedef, filtre ya da ayar değiştirmez.
// Gereken: Node 18+, yalnız "metrika:read" izinli bir Yandex OAuth uygulamasından alınmış jeton.
//
// Ortam değişkenleri:
//   METRICA_TOKEN   OAuth jetonu (metrika:read). Ekrana ya da çıktıya yazılmaz.
//   METRICA_SAYAC   Sayaç numarası (<METRICA_SAYAC_NO>).
//
// Kullanım örnekleri:
//   export METRICA_TOKEN=...            # git'e, sohbete, belgeye yazmayın
//   export METRICA_SAYAC=<METRICA_SAYAC_NO>
//
//   # Trafik kaynağına göre ziyaret ve kişi
//   node metrica-rapor.mjs --yol /stat/v1/data --param metrics=ym:s:visits,ym:s:users \
//       --param dimensions=ym:s:lastTrafficSource --param date1=2027-01-01 --param date2=2027-01-31 --tsv
//
//   # Sayfa geçişleri (hangi sayfadan hangisine)
//   node metrica-rapor.mjs --yol /stat/v1/data --param metrics=ym:pv:pageviews \
//       --param dimensions=ym:pv:refererPath,ym:pv:URLPath --param date1=30daysAgo --param date2=yesterday --param limit=100 --tsv
//
//   # Dış bağlantı tıklamaları ve indirmeler (hazır raporlar)
//   node metrica-rapor.mjs --yol /stat/v1/data --param preset=external_links --param date1=30daysAgo --tsv
//   node metrica-rapor.mjs --yol /stat/v1/data --param preset=downloads --param date1=30daysAgo --tsv
//
//   # Hedef listesi (kimlikleri öğrenmek için) ve bir hedefin ulaşma sayısı
//   node metrica-rapor.mjs --yol /management/v1/counter/{sayac}/goals
//   node metrica-rapor.mjs --yol /stat/v1/data --param metrics=ym:s:goal<HEDEF_KIMLIGI>reaches \
//       --param dimensions=ym:s:lastTrafficSource --param date1=30daysAgo --tsv
//
//   # Zaman serisi
//   node metrica-rapor.mjs --yol /stat/v1/data/bytime --param metrics=ym:s:visits --param group=day --param date1=30daysAgo
//
// İzinli yollar ({sayac} METRICA_SAYAC ile değiştirilir):
//   /stat/v1/data  /stat/v1/data/bytime  /stat/v1/data/drilldown  /stat/v1/data/comparison
//   /management/v1/counter/{sayac}  /management/v1/counter/{sayac}/goals
//   /management/v1/counter/{sayac}/filters  /management/v1/counter/{sayac}/operations
//
// Seçenekler:
//   --yol YOL        Yukarıdaki yollardan biri.
//   --param a=b      Tekrarlanabilir sorgu parametresi. /stat yollarında ids, accuracy=full ve lang=en
//                    kendiliğinden eklenir (--param ile ezilebilir). Tarihler 'YYYY-AA-GG', 'today',
//                    'yesterday', 'NdaysAgo'.
//   --tsv            /stat/v1/data cevabını TSV'ye çevir (boyut adları + metrikler). Yoksa ham JSON yazılır.
//
// Not: Metrica yalnız çerez onayı veren ziyaretçileri görür; rakamı "toplam ziyaret" diye raporlamayın.

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`);
  process.exit(1);
}

const argv = process.argv.slice(2);
let yol = null;
let tsv = false;
const parametreler = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--yol') yol = argv[++i];
  else if (a === '--param') {
    const p = argv[++i];
    const k = p.indexOf('=');
    if (k < 1) hata(`Parametre biçimi a=b olmalı: ${p}`);
    parametreler[p.slice(0, k)] = p.slice(k + 1);
  } else if (a === '--tsv') tsv = true;
  else if (a === '-h' || a === '--yardim') {
    console.error('Kullanım: node metrica-rapor.mjs --yol /stat/v1/data --param metrics=ym:s:visits [--param ...] [--tsv]');
    process.exit(0);
  } else hata(`Bilinmeyen argüman: ${a}`);
}

const JETON = (process.env.METRICA_TOKEN || '').trim();
const SAYAC = (process.env.METRICA_SAYAC || '').trim();
if (!JETON) hata('METRICA_TOKEN ortam değişkeni yok.');
if (!/^\d+$/.test(SAYAC)) hata('METRICA_SAYAC sayısal sayaç numarası olmalı.');
if (!yol) hata('--yol verilmedi.');

yol = yol.replace('{sayac}', SAYAC);
const izinli = new RegExp(`^/(stat/v1/data(/bytime|/drilldown|/comparison)?|management/v1/counter/${SAYAC}(/goals|/filters|/operations)?)$`);
if (!izinli.test(yol)) hata(`İzinli olmayan yol: ${yol}`);

const sorgu = new URLSearchParams({
  ...(yol.startsWith('/stat') ? { ids: SAYAC, accuracy: 'full', lang: 'en' } : {}),
  ...parametreler,
});

(async () => {
  const r = await fetch(`https://api-metrika.yandex.net${yol}?${sorgu}`, { headers: { Authorization: `OAuth ${JETON}` } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) hata(`HTTP ${r.status}: ${JSON.stringify(j).slice(0, 400)}`);

  if (!tsv || !Array.isArray(j.data)) {
    console.log(JSON.stringify(j, null, 2));
    return;
  }
  const temiz = (x) => String(x ?? '').replace(/[\t\r\n]+/g, ' ');
  const boyutlar = j.query?.dimensions || [];
  const metrikler = j.query?.metrics || [];
  console.log([...boyutlar, ...metrikler].join('\t'));
  for (const satir of j.data) {
    const b = (satir.dimensions || []).map((d) => temiz(d.name ?? d.id ?? ''));
    const m = (satir.metrics || []).map((x) => (typeof x === 'number' ? Math.round(x * 100) / 100 : x));
    console.log([...b, ...m].join('\t'));
  }
  if (j.totals) console.error(`toplam\t${j.totals.map((x) => Math.round(x * 100) / 100).join('\t')}`);
  console.error(`${j.data.length} satır / toplam ${j.total_rows ?? '?'} · örneklenmiş: ${j.sampled ? 'evet' : 'hayır'}`);
})().catch((e) => hata(e.message));
