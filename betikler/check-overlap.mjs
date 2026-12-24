#!/usr/bin/env node
// Yamyamlık (keyword cannibalization) denetimi: yeni yazı, sitenin ticari sayfalarıyla ya da mevcut yazılarla
// aynı sorguya mı oynuyor? Yayından önce her taslakta çalıştırılır; sorun varsa çıkış kodu 1 döner.
//
// Gereksinim: Node.js 20.12+, aynı klasörde blog-api-istemcisi.mjs (yalnız --yazilar verilmezse API'den liste için).
// Ortam değişkenleri (yalnız --yazilar verilmezse): ENV_DOSYASI, BLOG_API_ADRESI, BLOG_SITE_ANAHTARI
//   (isteğe bağlı BLOG_YAZI_YOLU). Yayındaki yazıların liste ucu çoğu serviste herkese açıktır; yazma anahtarı gerekmez.
//   BLOG_YOLU           mesajlarda gösterilen blog yolu (varsayılan /blog)
//   IZIN_BENZER_SLUG=1  slug benzerliği bulgularını hata yerine uyarı yapar (bilinçli istisna; gerekçeyi SUMMARY.md'ye yazın)
//
// Kullanım:
//   node check-overlap.mjs <taslak-klasörü> --kurallar KONULAR.md --sayfalar SAYFALAR.md
//     [--korunan korunan.txt] [--kancalar kancalar.txt]   KONULAR.md yerine düz metin dosyaları (satır başına bir kayıt)
//     [--yazilar yazilar.txt|yazilar.json]   çevrimdışı: yayındaki slug listesi (satır başına slug ya da
//                                            "blog-api-istemcisi.mjs liste --json" çıktısı). Verilmezse API'den çekilir.
//     [--yonlendirmeler blog-redirects.json] başka sayfaya birleştirilmiş eski slug'lar ({ "eski-slug": "/hedef" })
//     [--kutular kutular.json]               "İlgili çözüm" kutusu kuralları: [{ "test": "desen", "href": "/x", "locales": ["tr"] }]
//                                            ya da { "kurallar": [...], "varsayilan": "/pillar" }. İlk eşleşen kazanır.
//     [--esik-yazi 0.6] [--esik-sayfa 0.5] [--dil tr]
//
// Kurallar dosyası (KONULAR.md) içinde iki çitli blok okunur (şablon: sablonlar/KONULAR-sablonu.md):
//   ```text korunan-sorgular   → ticari sayfaların sorguları, satır başına bir sorgu, # açıklama
//   ```text haber-kancalari    → satır başına bir düzenli ifade parçası; "|" ile birleştirilir
// SAYFALAR.md içinde ```text site-sayfalari bloğu okunur (satır başına bir iç yol). Blok yoksa dosyanın "/" ile
// başlayan bütün satırları alınır.
//
// Denetimler:
//   1. Ana kelime (meta.primaryKeyword) korunan bir sorguyla aynıysa → HATA.
//      Korunan sorguyu içeriyorsa ve ana kelime/başlık/slug'da haber kancası yoksa → HATA.
//   2. Slug, yayındaki ya da yönlendirilmiş bir yazının slug'ıyla aynıysa → HATA.
//      Jaccard benzerliği ≥ esik-yazi ise → HATA (IZIN_BENZER_SLUG=1 ise UYARI).
//   3. Site sayfası slug'ıyla Jaccard ≥ esik-sayfa ise → HATA (IZIN_BENZER_SLUG=1 ise UYARI).
//   4. --kutular verilirse yazının alacağı "İlgili çözüm" kutusunu yazar (bilgi).
// Karşılaştırmalar Türkçe karakterler sadeleştirilerek yapılır (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { blogIstemcisi, ortamYukle } from './blog-api-istemcisi.mjs';

ortamYukle();

// ---- argümanlar
const argv = process.argv.slice(2);
const bayrak = {};
const konum = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) bayrak[argv[i].slice(2)] = argv[++i];
  else konum.push(argv[i]);
}
const klasor = konum[0];
if (!klasor || !existsSync(join(resolve(klasor), 'meta.json'))) {
  console.error('Kullanım: node check-overlap.mjs <taslak-klasörü> --kurallar KONULAR.md --sayfalar SAYFALAR.md [...] (dosyanın başına bakın)');
  process.exit(2);
}
const esikYazi = Number(bayrak['esik-yazi'] ?? 0.6);
const esikSayfa = Number(bayrak['esik-sayfa'] ?? 0.5);
const izinBenzer = process.env.IZIN_BENZER_SLUG === '1';
const blogYolu = (process.env.BLOG_YOLU ?? '/blog').replace(/\/$/, '');

// ---- yardımcılar
const fold = (s) =>
  String(s ?? '')
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/i̇/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();

const STOP = new Set(['icin', 'ile', 'nedir', 'nasil', 'rehber', 'rehberi', 'for', 'the', 'and', 'how', 'what', 'guide', 'with']);
const kelimeler = (slug) => new Set(fold(slug).split(/[-\s/]+/).filter((w) => w.length > 2 && !STOP.has(w)));
function jaccard(a, b) {
  const A = kelimeler(a);
  const B = kelimeler(b);
  if (!A.size || !B.size) return 0;
  let ortak = 0;
  for (const w of A) if (B.has(w)) ortak++;
  return ortak / (A.size + B.size - ortak);
}

function satirlar(metin) {
  return metin.split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));
}
function blokOku(metin, ad) {
  const m = new RegExp('```text[ \\t]+' + ad + '[ \\t]*\\r?\\n([\\s\\S]*?)```').exec(metin);
  return m ? satirlar(m[1]) : null;
}
const oku = (yol) => readFileSync(yol, 'utf8');

// ---- taslak
const dir = resolve(klasor);
const meta = JSON.parse(oku(join(dir, 'meta.json')));
const locale = bayrak.dil ?? meta.locale ?? process.env.VARSAYILAN_DIL ?? 'tr';
const slug = meta.slug;
const kw = meta.primaryKeyword ?? '';
if (!slug) { console.error('meta.json içinde slug yok'); process.exit(2); }

// ---- kurallar
let korunan = [];
let kancalar = [];
if (bayrak.kurallar) {
  const m = oku(bayrak.kurallar);
  korunan = blokOku(m, 'korunan-sorgular') ?? [];
  kancalar = blokOku(m, 'haber-kancalari') ?? [];
}
if (bayrak.korunan) korunan = korunan.concat(satirlar(oku(bayrak.korunan)));
if (bayrak.kancalar) kancalar = kancalar.concat(satirlar(oku(bayrak.kancalar)));
if (!korunan.length) console.error('Uyarı: korunan sorgu listesi boş (KONULAR.md içinde ```text korunan-sorgular bloğu var mı?)');

let kancaRe = null;
if (kancalar.length) {
  try {
    kancaRe = new RegExp(`(?:${kancalar.join('|')})`, 'iu');
  } catch (e) {
    console.error(`Haber kancası düzenli ifadesi geçersiz: ${e.message}`);
    process.exit(2);
  }
}

const hatalar = [];
const uyarilar = [];
const bilgiler = [];

// ---- 1. korunan sorgular
const kwF = fold(kw);
const kancaMetni = [kw, meta.title, meta.metaTitle, slug].filter(Boolean).join(' ');
const kancaVar = kancaRe ? kancaRe.test(kancaMetni) || kancaRe.test(fold(kancaMetni)) : false;
if (!kwF) uyarilar.push('meta.primaryKeyword boş; korunan sorgu denetimi yapılamadı');
for (const q of korunan) {
  const qF = fold(q);
  if (!qF || !kwF) continue;
  if (kwF === qF) hatalar.push(`Ana kelime korunan bir ticari sorguyla aynı: "${q}". Yazı yerine ticari sayfaya link verin.`);
  else if (` ${kwF} `.includes(` ${qF} `)) {
    if (kancaVar) bilgiler.push(`Ana kelime korunan "${q}" sorgusunu içeriyor; haber kancası olduğu için geçti.`);
    else hatalar.push(`Ana kelime korunan "${q}" sorgusunu içeriyor ve haber kancası yok (yıl, ay, kurum, yönetmelik, platform...).`);
  }
}
const slugF = fold(slug);
for (const q of korunan) {
  const qSlug = fold(q).replace(/\s+/g, '-');
  if (qSlug && slugF === qSlug) hatalar.push(`Slug korunan "${q}" sorgusunun kendisi.`);
}

// ---- 2. yayındaki ve yönlendirilmiş yazılar
let yazilar = [];
if (bayrak.yazilar) {
  const ham = oku(bayrak.yazilar).trim();
  if (ham.startsWith('[') || ham.startsWith('{')) {
    const j = JSON.parse(ham);
    const dizi = Array.isArray(j) ? j : j.posts ?? [];
    yazilar = dizi.map((p) => (typeof p === 'string' ? p : p.slug)).filter(Boolean);
  } else yazilar = satirlar(ham).map((s) => s.split(/\s+/)[0]);
  bilgiler.push(`${yazilar.length} yazı dosyadan okundu (${bayrak.yazilar}).`);
} else {
  const posts = await blogIstemcisi().liste({ locale });
  yazilar = posts.map((p) => p.slug);
  bilgiler.push(`${yazilar.length} yayındaki yazı blog API'sinden çekildi (${locale}).`);
}
const yonlendirilmis = {};
if (bayrak.yonlendirmeler) {
  const j = JSON.parse(oku(bayrak.yonlendirmeler));
  for (const [k, v] of Object.entries(j)) if (!k.startsWith('_')) yonlendirilmis[k] = v;
}

const benzerlikBulgusu = (mesaj) => (izinBenzer ? uyarilar : hatalar).push(mesaj);
if (yazilar.includes(slug)) hatalar.push(`Bu slug zaten yayında: ${blogYolu}/${slug}. Başka slug seçin ya da mevcut yazıyı güncelleyin.`);
if (yonlendirilmis[slug]) hatalar.push(`Bu slug daha önce ${yonlendirilmis[slug]} sayfasına yönlendirildi; yeni yazı açılmaz, hedef sayfa güçlendirilir.`);

const adaylar = [
  ...yazilar.filter((s) => s !== slug).map((s) => ({ s, tur: 'yazı' })),
  ...Object.entries(yonlendirilmis).filter(([s]) => s !== slug).map(([s, h]) => ({ s, tur: `yönlendirilmiş → ${h}` })),
];
const yaziBenzer = adaylar
  .map((a) => ({ ...a, j: jaccard(slug, a.s) }))
  .filter((a) => a.j >= esikYazi)
  .sort((x, y) => y.j - x.j);
for (const a of yaziBenzer) benzerlikBulgusu(`Slug benzerliği ${a.j.toFixed(2)} ≥ ${esikYazi}: ${blogYolu}/${a.s} (${a.tur})`);

// ---- 3. site sayfaları
let sayfalar = [];
if (bayrak.sayfalar) {
  const m = oku(bayrak.sayfalar);
  sayfalar = blokOku(m, 'site-sayfalari') ?? satirlar(m).filter((s) => s.startsWith('/')).map((s) => s.split(/\s+/)[0]);
  if (!sayfalar.length) uyarilar.push('Site sayfası listesi boş (SAYFALAR.md içinde ```text site-sayfalari bloğu var mı?)');
}
for (const yol of sayfalar) {
  const son = yol.replace(/\/+$/, '').split('/').pop();
  if (!son || son === '...') continue;
  const j = jaccard(slug, son);
  if (j >= esikSayfa) benzerlikBulgusu(`Site sayfasına benzerlik ${j.toFixed(2)} ≥ ${esikSayfa}: ${yol}. Yazı yerine o sayfaya link verin ya da açıyı ayırın.`);
}

// ---- 4. kutu
if (bayrak.kutular) {
  const j = JSON.parse(oku(bayrak.kutular));
  const kurallar = Array.isArray(j) ? j : j.kurallar ?? [];
  const varsayilanDil = process.env.VARSAYILAN_DIL ?? 'tr';
  const etiketler = (meta.tags ?? []).map((t) => (locale === varsayilanDil ? String(t).trim().replace(/\s+/g, '-') : String(t)));
  const samanlik = fold([slug, ...etiketler].join(' '));
  const eslesen = kurallar.filter((k) => {
    if (k.locales && !k.locales.includes(locale)) return false;
    const desenler = [k.test, locale !== varsayilanDil ? k.intl : null].filter(Boolean);
    return desenler.some((d) => new RegExp(d, 'u').test(samanlik));
  });
  if (eslesen.length) {
    bilgiler.push(`"İlgili çözüm" kutusu: ${eslesen[0].href}${eslesen.length > 1 ? ` (diğer eşleşenler: ${eslesen.slice(1).map((k) => k.href).join(', ')})` : ''}`);
  } else {
    uyarilar.push(`Hiçbir kutu kuralı eşleşmedi; varsayılan kutu gelir${j.varsayilan ? ` (${j.varsayilan})` : ''}. Etiketlere doğru sayfanın kelimesini ekleyin.`);
  }
}

// ---- rapor
console.log(`check-overlap: ${slug} (${locale}) · ana kelime: "${kw}"`);
for (const b of bilgiler) console.log(`  bilgi: ${b}`);
for (const u of uyarilar) console.log(`  UYARI: ${u}`);
for (const h of hatalar) console.log(`  HATA: ${h}`);
if (hatalar.length) {
  console.log(`Sonuç: ${hatalar.length} hata. Yazı bu haliyle yayınlanmaz.`);
  process.exit(1);
}
console.log(`Sonuç: temiz${uyarilar.length ? ` (${uyarilar.length} uyarı)` : ''}.`);
