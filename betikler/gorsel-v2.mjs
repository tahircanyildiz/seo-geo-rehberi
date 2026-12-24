#!/usr/bin/env node
// Yayındaki bir blog yazısının görsellerini YENİ ADLI sürümleriyle değiştirir; yazının durumunu (published) ve
// ilk yayın tarihini (publishedAt) korur. Kapak (coverImage.url), paylaşım görseli (seoData.ogImage) ve gövdedeki
// <img src> birlikte güncellenir.
//
// Neden yeni ad: görsel yolu genellikle uzun süreli (immutable) önbellekle sunulur ve CDN 404'leri de saatlerce
// önbelleğe alabilir. Aynı adla değiştirilen dosya okurlara eski haliyle gitmeye devam eder.
//
// Gereksinim: Node.js 20.12+, aynı klasörde blog-api-istemcisi.mjs.
// Ortam değişkenleri: ENV_DOSYASI (isteğe bağlı), BLOG_API_ADRESI, BLOG_SITE_ANAHTARI, BLOG_API_KEY (gizli),
//   BLOG_YAZI_YOLU ve BLOG_API_ANAHTAR_BASLIGI (isteğe bağlı; blog-api-istemcisi.mjs başına bakın),
//   SITE_ADRESI (yalnız --canli-kontrol için), UPLOADS_YOLU (varsayılan /uploads/).
//
// Kullanım:
//   node gorsel-v2.mjs <taslak-klasörü> [ek] [--dry] [--canli-kontrol] [--locale tr]
//     ek               yeni dosyaların ad eki (varsayılan -v2). images/<eski-ad>-v2.webp → /uploads/<eski-ad>-v2.webp
//     --dry            hiçbir şey göndermez; hangi adresin neye dönüşeceğini yazar
//     --canli-kontrol  PATCH'ten önce yeni görsel adreslerinin sitede 200 ve image/* döndüğünü doğrular.
//                      YALNIZ dosyaları sunucuya YÜKLEDİKTEN SONRA kullanın: yüklenmemiş adrese atılan istek CDN'de
//                      404'ü saatlerce önbelleğe alabilir.
//
// Adımlar:
//   1. images/ altında *<ek>.webp dosyalarını bulur; her biri için eski (/uploads/<ad>.webp) ve yeni adresi eşler.
//   2. Yazıyı okur (taslak dahil). Durum "published" değilse dokunmaz.
//   3. Eski adres gövdede birden fazla geçiyorsa dokunmaz (hangisinin değişeceği belirsiz).
//   4. Gövde, kapak ve ogImage'da eski adresi yenisiyle değiştirir; hiçbirinde bulamazsa dokunmaz.
//   5. PATCH gövdesine status:'published' ve ESKİ publishedAt eklenir; sonra yeniden okunup doğrulanır.
//   6. Yerel post.html ve meta.json'daki dosya adlarını da günceller.

import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { blogIstemcisi, ortamYukle, TARAYICI_UA } from './blog-api-istemcisi.mjs';

ortamYukle();

const argv = process.argv.slice(2);
const bayraklar = new Set(argv.filter((a) => a.startsWith('--') && a !== '--locale'));
const dilIdx = argv.indexOf('--locale');
const verilenDil = dilIdx >= 0 ? argv[dilIdx + 1] : undefined;
const konum = argv.filter((a, i) => !a.startsWith('--') && !(dilIdx >= 0 && i === dilIdx + 1));
const [klasor, ek = '-v2'] = konum;
const kuru = bayraklar.has('--dry');
const canliKontrol = bayraklar.has('--canli-kontrol');

if (!klasor || !existsSync(join(resolve(klasor), 'meta.json'))) {
  console.error('Kullanım: node gorsel-v2.mjs <taslak-klasörü> [ek=-v2] [--dry] [--canli-kontrol] [--locale tr]');
  process.exit(2);
}

const dir = resolve(klasor);
const metaYolu = join(dir, 'meta.json');
const meta = JSON.parse(readFileSync(metaYolu, 'utf8'));
const locale = verilenDil ?? meta.locale ?? process.env.VARSAYILAN_DIL ?? 'tr';
const uploads = process.env.UPLOADS_YOLU ?? '/uploads/';
const imagesDir = join(dir, 'images');

const yeniDosyalar = existsSync(imagesDir) ? readdirSync(imagesDir).filter((f) => f.endsWith(`${ek}.webp`)) : [];
if (!yeniDosyalar.length) {
  console.error(`images/ altında *${ek}.webp yok. Önce yeni görselleri bu adla üretin.`);
  process.exit(1);
}
const ciftler = yeniDosyalar.map((f) => ({
  eski: `${uploads}${f.slice(0, -`${ek}.webp`.length)}.webp`,
  yeni: `${uploads}${f}`,
  dosya: f,
}));

const blog = blogIstemcisi();
const once = await blog.getir(meta.slug, { locale });
if (!once) { console.error(`${meta.slug}: yazı bulunamadı (${locale})`); process.exit(1); }
if (once.status !== 'published') {
  console.error(`${meta.slug}: durum "${once.status}". Bu betik yalnız yayındaki yazı içindir; taslakta olustur'u yeniden çalıştırın.`);
  process.exit(1);
}

let govde = once.bodyHtml ?? '';
const kapak = { ...(once.coverImage ?? {}) };
const seo = { ...(once.seoData ?? {}) };
const sorunlar = [];
const rapor = [];

for (const { eski, yeni } of ciftler) {
  const gecis = govde.split(eski).length - 1;
  if (gecis > 1) { sorunlar.push(`${eski} gövdede ${gecis} kez geçiyor; hangisinin değişeceği belirsiz`); continue; }
  const yerler = [];
  if (gecis === 1) { govde = govde.replace(eski, () => yeni); yerler.push('gövde'); }
  if (typeof kapak.url === 'string' && kapak.url.endsWith(eski)) { kapak.url = kapak.url.slice(0, -eski.length) + yeni; yerler.push('kapak'); }
  if (typeof seo.ogImage === 'string' && seo.ogImage.endsWith(eski)) { seo.ogImage = seo.ogImage.slice(0, -eski.length) + yeni; yerler.push('ogImage'); }
  if (!yerler.length) sorunlar.push(`${eski} yazının hiçbir yerinde yok (gövde, kapak, ogImage)`);
  else rapor.push(`${eski} → ${yeni} [${yerler.join(', ')}]`);
}

console.log(`${meta.slug} (${locale}) yayın tarihi ${once.publishedAt}`);
for (const r of rapor) console.log(`  ${r}`);
if (sorunlar.length) {
  console.error('Dokunulmadı:\n  ' + sorunlar.join('\n  '));
  process.exit(1);
}

if (canliKontrol) {
  const site = (process.env.SITE_ADRESI ?? '').replace(/\/$/, '');
  if (!site) { console.error('--canli-kontrol için SITE_ADRESI gerekli'); process.exit(1); }
  for (const { yeni } of ciftler) {
    const r = await fetch(`${site}${yeni}`, { headers: { 'user-agent': TARAYICI_UA }, signal: AbortSignal.timeout(30_000) }).catch(() => null);
    const tur = r?.headers.get('content-type') ?? '';
    if (!r || r.status !== 200 || !tur.startsWith('image/')) {
      console.error(`Yeni görsel sitede hazır değil: ${site}${yeni} (HTTP ${r?.status ?? 'yok'}, ${tur || 'tür yok'}). Yüklemeyi kontrol edin.`);
      process.exit(1);
    }
    console.log(`  canlı: ${yeni} 200 ${tur}`);
  }
}

if (kuru) {
  console.log('Kuru deneme: hiçbir şey gönderilmedi.');
  process.exit(0);
}

const alanlar = { bodyHtml: govde };
if (kapak.url !== once.coverImage?.url) alanlar.coverImage = kapak;
if (seo.ogImage !== once.seoData?.ogImage) alanlar.seoData = seo;

const s = await blog.guvenliYama(meta.slug, alanlar, { locale, beklenenGovde: once.bodyHtml });
if (!s.ok) {
  console.error('SORUN:\n  ' + s.sorunlar.join('\n  '));
  process.exit(1);
}
for (const u of s.uyarilar) console.error(`  uyarı: ${u}`);
console.log(`TAMAM: durum=${s.sonra.status} yayın=${s.sonra.publishedAt} kapak=${s.sonra.coverImage?.url}`);

// Yerel kopyaları güncelle.
const postYolu = join(dir, 'post.html');
if (existsSync(postYolu)) {
  let yerel = readFileSync(postYolu, 'utf8');
  for (const { eski, yeni } of ciftler) yerel = yerel.split(eski).join(yeni);
  writeFileSync(postYolu, yerel);
}
const yeniMeta = JSON.parse(readFileSync(metaYolu, 'utf8'));
for (const { eski, dosya } of ciftler) {
  if (yeniMeta.cover?.file && `${uploads}${yeniMeta.cover.file}` === eski) yeniMeta.cover.file = dosya;
}
writeFileSync(metaYolu, JSON.stringify(yeniMeta, null, 2));
console.log('Yerel post.html ve meta.json güncellendi. Değişen adresi IndexNow\'a bildirmeyi unutmayın.');
