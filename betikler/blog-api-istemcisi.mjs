#!/usr/bin/env node
// Blog API'si / headless CMS için genel istemci.
// Yazı listeleme, tek yazı okuma, yerel denetim, taslak oluşturma, yayınlama ve yayındaki yazıyı durumunu ve
// yayın tarihini bozmadan güncelleme (PATCH) işlerini yapar. Hiçbir adres ya da anahtar koda yazılmaz.
// Varsayılan uçlar ve alan adları örnek bir şemadır (rehber 06, bölüm 3); servisiniz farklıysa ortam değişkenleriyle
// ya da bu dosyadaki küçük fonksiyonları değiştirerek uyarlayın.
//
// Gereksinim: Node.js 20.12+ (yerleşik fetch ve process.loadEnvFile).
//
// Ortam değişkenleri:
//   ENV_DOSYASI          verilirse değişkenler önce bu dosyadan yüklenir (izin 600, git dışı)
//   BLOG_API_ADRESI      blog API'sinin kök adresi, varsa sürüm önekiyle (sonda / olmadan), ör. https://blog-api.ornek.com/v1
//   BLOG_SITE_ANAHTARI   sitenin blog API'sindeki kısa adı (<SITE_ANAHTARI>)
//   BLOG_YAZI_YOLU       yazı ucunun yolu (varsayılan /sites/{site}/posts; {site} yerine BLOG_SITE_ANAHTARI konur)
//   BLOG_API_KEY         yazma anahtarı. getir/olustur/yayinla/yama/duzelt için gerekir. GİZLİ.
//   BLOG_API_ANAHTAR_BASLIGI  anahtarın gönderildiği başlık (varsayılan x-api-key). "authorization" verilirse
//                        "Bearer <anahtar>" olarak gönderilir.
//   SITE_ADRESI          sitenin kök adresi, ör. https://ornek.com (yazı adresi ve görsel yolu için)
//   BLOG_YOLU            sitede blog yazılarının yolu (varsayılan /blog). Yazı adresi <SITE_ADRESI>[/<dil>]<BLOG_YOLU>/<slug>
//   VARSAYILAN_DIL       adreste önek almayan dil (varsayılan tr). Diğer diller /<dil>/blog/<slug> olur.
//   UPLOADS_YOLU         görsellerin sitedeki yolu (varsayılan /uploads/)
//   BLOG_YAZAR_ADI, BLOG_YAZAR_URL  taslak oluştururken yazar alanı (isteğe bağlı)
//   SINIF_ONEKI          denetle: gövdedeki zorunlu bölüm sınıflarının öneki (varsayılan post-; ör. post-reading-time)
//   TICARI_YOLLAR        denetle: virgüllü ticari sayfa önekleri, ör. /cozumler,/sektorler,/moduller,/rehber
//   YASAK_YOLLAR         denetle: link verilmeyecek yollar, ör. /iletisim,/gizlilik
//   DILLER               denetle: sitedeki dil kodları (varsayılan "<VARSAYILAN_DIL>,en"); varsayılan dildeki yazıda
//                        bu öneklerle başlayan iç link hata sayılır
//   INDEXNOW_ANAHTARI    verilirse yayinla sonrası IndexNow bildirimi (anahtar dosyası sitede /<anahtar>.txt)
//
// Kullanım:
//   node blog-api-istemcisi.mjs liste [--locale tr] [--json]
//   node blog-api-istemcisi.mjs getir <slug> [--locale tr]
//   node blog-api-istemcisi.mjs denetle <taslak-klasörü> [--en-az 1500] [--en-cok 2600]
//   node blog-api-istemcisi.mjs olustur <taslak-klasörü> [--en-az 1500] [--en-cok 2600]
//   node blog-api-istemcisi.mjs yayinla <taslak-klasörü | slug> [--locale tr]
//   node blog-api-istemcisi.mjs yama <slug> <alanlar.json> [--locale tr] [--beklenen eski.html] [--yedek klasör] [--dry]
//   node blog-api-istemcisi.mjs duzelt <slug> <duzeltmeler.json> [--locale tr] [--yedek klasör] [--dry]
//
// Taslak klasörü: post.html (gövde), meta.json (slot, slug, locale, title, metaTitle, metaDescription, excerpt,
// primaryKeyword, tags, keywords, cover {file, alt}), images/ (kapak ve gövdedeki .webp dosyaları).
//
// yama: alanlar.json örneği { "bodyHtml": "<p>...</p>" }. Yazı yayındaysa ve alanlarda "status" yoksa
//   status:'published' ve yazının ESKİ publishedAt değeri kendiliğinden eklenir (bazı servisler durum alanı
//   gönderilmeyen güncellemede yazıyı taslağa çeker).
// duzelt: duzeltmeler.json örneği { "<slug>": [ { "old": "...", "new": "..." } ] } ya da doğrudan dizi.
//   Her "old" SUNUCUDAKİ gövdede tam bir kez geçmeli; geçmeyen ya da birden çok geçen varsa hiçbir şey uygulanmaz.
//
// Modül olarak:
//   import { blogIstemcisi, ortamYukle } from './blog-api-istemcisi.mjs';
//   ortamYukle(); const blog = blogIstemcisi(); const post = await blog.getir('slug', { locale: 'tr' });

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const TARAYICI_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';

/** ENV_DOSYASI verilmişse değişkenleri yükler (zaten tanımlı olanların üzerine yazmaz). */
export function ortamYukle() {
  const dosya = process.env.ENV_DOSYASI;
  if (dosya && existsSync(dosya)) process.loadEnvFile(dosya);
}

function ortam(ad, varsayilan) {
  const v = process.env[ad];
  if (v) return v;
  if (varsayilan !== undefined) return varsayilan;
  throw new Error(`${ad} ortam değişkeni tanımlı değil`);
}

/** Türkçe karakterleri sadeleştirir (karşılaştırma için). */
export const sadelestir = (metin) =>
  String(metin)
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u');

/** Yazının sitedeki adresi. Varsayılan dil önek almaz. */
export function yaziAdresi(slug, locale = 'tr') {
  const site = ortam('SITE_ADRESI').replace(/\/$/, '');
  const varsayilan = ortam('VARSAYILAN_DIL', 'tr');
  const onek = locale === varsayilan ? '' : `/${locale}`;
  const blogYolu = ortam('BLOG_YOLU', '/blog').replace(/\/$/, '');
  return `${site}${onek}${blogYolu}/${slug}`;
}

/** Blog servisi istemcisi. */
export function blogIstemcisi({
  adres = ortam('BLOG_API_ADRESI'),
  site = ortam('BLOG_SITE_ANAHTARI'),
  anahtar = process.env.BLOG_API_KEY,
  yazilarYolu = process.env.BLOG_YAZI_YOLU ?? '/sites/{site}/posts',
  anahtarBasligi = (process.env.BLOG_API_ANAHTAR_BASLIGI ?? 'x-api-key').toLowerCase(),
} = {}) {
  const kok = `${adres.replace(/\/$/, '')}${yazilarYolu.replace('{site}', encodeURIComponent(site))}`;

  function basliklar(yazma) {
    // Tarayıcı User-Agent'ı: bazı servisler ve CDN'ler varsayılan betik istemci kimliğine 403 verir.
    const h = { 'user-agent': TARAYICI_UA, accept: 'application/json' };
    if (yazma) {
      if (!anahtar) throw new Error('BLOG_API_KEY tanımlı değil');
      h[anahtarBasligi] = anahtarBasligi === 'authorization' ? `Bearer ${anahtar}` : anahtar;
      h['content-type'] = 'application/json';
    }
    return h;
  }

  async function istek(yol, { method = 'GET', yazma = false, govde } = {}) {
    const res = await fetch(`${kok}${yol}`, {
      method,
      headers: basliklar(yazma),
      body: govde === undefined ? undefined : JSON.stringify(govde),
      signal: AbortSignal.timeout(60_000),
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, json };
  }

  /** Yayındaki bütün yazılar (sayfalı). Anahtar gerekmez. */
  async function liste({ locale = 'tr', limit = 100 } = {}) {
    const posts = [];
    let cursor;
    do {
      const qs = new URLSearchParams({ locale, limit: String(limit) });
      if (cursor) qs.set('cursor', cursor);
      const r = await istek(`?${qs}`);
      if (!r.ok) throw new Error(`Liste alınamadı: HTTP ${r.status}`);
      posts.push(...(r.json.posts ?? []));
      cursor = r.json.nextCursor;
    } while (cursor);
    return posts;
  }

  /** Tek yazı (taslak dahil). Yoksa null. */
  async function getir(slug, { locale = 'tr' } = {}) {
    const r = await istek(`/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}&preview=true`, { yazma: true });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`${slug}: okunamadı (HTTP ${r.status}) ${JSON.stringify(r.json).slice(0, 200)}`);
    return r.json.post ?? null;
  }

  const olusturHam = (govde) => istek('', { method: 'POST', yazma: true, govde });
  const yamaHam = (slug, govde) => istek(`/${encodeURIComponent(slug)}`, { method: 'PATCH', yazma: true, govde });

  /**
   * Yayındaki yazıyı durumunu ve yayın tarihini koruyarak günceller.
   * alanlar: PATCH'e gidecek alanlar (slug hariç). Yayındaysa ve "status" verilmemişse status + eski publishedAt eklenir.
   */
  async function guvenliYama(slug, alanlar, { locale = 'tr', kuru = false, beklenenGovde, yedekKlasoru } = {}) {
    const once = await getir(slug, { locale });
    if (!once) throw new Error(`${slug}: yazı bulunamadı (${locale})`);
    if (beklenenGovde !== undefined && once.bodyHtml !== beklenenGovde)
      throw new Error(`${slug}: sunucudaki gövde beklenenden farklı (arada değişmiş olabilir); dokunulmadı`);
    const govde = { locale, ...alanlar };
    delete govde.slug;
    if (once.status === 'published' && !('status' in alanlar)) {
      govde.status = 'published';
      govde.publishedAt = once.publishedAt;
    }
    if (kuru) return { ok: true, kuru: true, once, govde };
    if (yedekKlasoru) {
      mkdirSync(yedekKlasoru, { recursive: true });
      const yedek = join(yedekKlasoru, `${slug}.${locale}.json`);
      if (!existsSync(yedek)) writeFileSync(yedek, JSON.stringify(once, null, 1));
    }
    const r = await yamaHam(slug, govde);
    const sonra = await getir(slug, { locale });
    const sorunlar = [];
    const uyarilar = [];
    if (!r.ok) sorunlar.push(`HTTP ${r.status} ${JSON.stringify(r.json).slice(0, 200)}`);
    if (once.status === 'published' && !('status' in alanlar)) {
      if (sonra?.status !== 'published') sorunlar.push(`durum ${sonra?.status} oldu (beklenen published)`);
      if (sonra?.publishedAt !== once.publishedAt) sorunlar.push(`yayın tarihi değişti: ${once.publishedAt} → ${sonra?.publishedAt}`);
    }
    if ('bodyHtml' in alanlar && sonra?.bodyHtml !== alanlar.bodyHtml)
      uyarilar.push('sunucudaki gövde gönderilenden farklı (sunucu temizliği ya da eşzamanlı değişiklik); gözle kontrol edin');
    if (alanlar.coverImage?.url && sonra?.coverImage?.url !== alanlar.coverImage.url) sorunlar.push('kapak adresi beklenen değerde değil');
    if (alanlar.seoData?.ogImage && sonra?.seoData?.ogImage !== alanlar.seoData.ogImage) sorunlar.push('ogImage beklenen değerde değil');
    return { ok: !sorunlar.length, sorunlar, uyarilar, once, sonra };
  }

  /** Sunucudaki gövdede tam metin bul-değiştir. Her "old" tam bir kez geçmeli. */
  async function duzelt(slug, duzeltmeler, { locale = 'tr', kuru = false, yedekKlasoru } = {}) {
    const once = await getir(slug, { locale });
    if (!once) throw new Error(`${slug}: yazı bulunamadı (${locale})`);
    let govde = once.bodyHtml ?? '';
    for (const { old, new: yeni } of duzeltmeler) {
      const n = govde.split(old).length - 1;
      if (n !== 1) throw new Error(`${slug}: sunucudaki gövdede eşleşme ${n} (beklenen 1), hiçbir şey uygulanmadı:\n  ${String(old).slice(0, 160)}`);
      govde = govde.replace(old, () => yeni);
    }
    if (govde === once.bodyHtml) return { ok: true, degisiklikYok: true };
    return guvenliYama(slug, { bodyHtml: govde }, { locale, kuru, beklenenGovde: once.bodyHtml, yedekKlasoru });
  }

  return { kok, istek, liste, getir, olusturHam, yamaHam, guvenliYama, duzelt };
}

// ---------------------------------------------------------------------------------------------------------------
// Yerel denetim (validate-draft): taslak oluşturmadan önce yapı, meta alanları, görseller, kaynakça ve linkler.
// ---------------------------------------------------------------------------------------------------------------

// Zorunlu bölümler SINIF_ONEKI + ad biçimindedir (varsayılan önek post-). Rehber 05, bölüm 11.1.
const ZORUNLU_BOLUMLER = ['reading-time', 'content-nav', 'faq-section', 'references-section', 'disclaimer'];
const say = (metin, re) => (metin.match(re) || []).length;
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

export function taslakOku(klasor) {
  const dir = resolve(klasor);
  const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'));
  const govde = readFileSync(join(dir, 'post.html'), 'utf8');
  return { dir, meta, govde };
}

export function denetle(klasor, { enAz = 1500, enCok = 2600 } = {}) {
  const { dir, meta, govde } = taslakOku(klasor);
  const site = ortam('SITE_ADRESI').replace(/\/$/, '');
  const uploads = `${site}${ortam('UPLOADS_YOLU', '/uploads/')}`;
  const varsayilanDil = ortam('VARSAYILAN_DIL', 'tr');
  const locale = meta.locale ?? varsayilanDil;
  const onek = ortam('SINIF_ONEKI', 'post-');
  const kaynakcaRe = new RegExp(`<section class="${kacis(onek)}references-section">[\\s\\S]*?<\\/section>`);
  const sorunlar = [];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.slot ?? '')) sorunlar.push('meta.slot (yayın günü, YYYY-MM-DD) eksik');
  if (!/^[\p{Ll}\p{N}]+(-[\p{Ll}\p{N}]+)*$/u.test(meta.slug ?? '') || meta.slug.length > 80)
    sorunlar.push('slug yalnız küçük harf, rakam ve tire içermeli (en fazla 80 karakter)');
  if (locale === 'tr' && /[^a-z0-9-]/.test(meta.slug ?? '')) sorunlar.push('Türkçe yazının slug\'ı Türkçe karaktersiz olmalı');
  if (!meta.title || meta.title.length > 95) sorunlar.push(`title 1-95 karakter olmalı (şu an ${meta.title?.length ?? 0})`);
  if (!meta.metaTitle || meta.metaTitle.length > 60) sorunlar.push(`metaTitle 1-60 karakter olmalı (şu an ${meta.metaTitle?.length ?? 0})`);
  if (!meta.metaDescription || meta.metaDescription.length < 120 || meta.metaDescription.length > 160)
    sorunlar.push(`metaDescription 120-160 karakter olmalı (şu an ${meta.metaDescription?.length ?? 0})`);
  if (!meta.excerpt) sorunlar.push('excerpt eksik');
  if (!meta.primaryKeyword) sorunlar.push('primaryKeyword eksik');
  if (!meta.cover?.file || !existsSync(join(dir, 'images', meta.cover.file))) sorunlar.push('kapak görseli images/ altında yok');

  // Görseller: yalnız sitenin kendi uploads yolu, hepsi images/ içinde.
  const gorselRe = new RegExp(`src="${kacis(uploads)}([^"]+)"`, 'g');
  const gorseller = [...govde.matchAll(gorselRe)].map((m) => m[1]);
  for (const f of gorseller) if (!existsSync(join(dir, 'images', f))) sorunlar.push(`gövdedeki görsel images/ altında yok: ${f}`);
  if (gorseller.length < 2) sorunlar.push(`gövdede en az 2 görsel olmalı (şu an ${gorseller.length}); src ${uploads}<dosya>.webp`);
  if (say(govde, /<img\b/g) !== gorseller.length) sorunlar.push(`yalnız ${uploads} altındaki kendi görselleriniz kullanılır`);

  if (/<script/i.test(govde)) sorunlar.push('gövdede <script> var');
  if (/<h1\b/i.test(govde)) sorunlar.push('gövdede h1 olmamalı (başlık şablondan gelir); h2 ile başlayın');
  for (const b of ZORUNLU_BOLUMLER) if (!govde.includes(`${onek}${b}`)) sorunlar.push(`zorunlu bölüm eksik: ${onek}${b}`);
  if (govde.split(`${onek}inline-faq`).length - 1 < 2) sorunlar.push(`en az 2 ${onek}inline-faq olmalı`);
  if (say(govde, /<table\b/g) < 1) sorunlar.push('en az 1 tablo olmalı');
  if (govde.split(`${onek}faq-item`).length - 1 < 4) sorunlar.push('SSS en az 4 soru olmalı');

  // Başlık kimlikleri ve içindekiler.
  const icerikBasliklari = govde
    .replace(/<nav[\s\S]*?<\/nav>/, '')
    .replace(kaynakcaRe, '')
    .replace(new RegExp(`(${kacis(onek)}faq-item">\\s*)<h3>`, 'g'), '$1');
  if ([...icerikBasliklari.matchAll(/<h[23]\b([^>]*)>/g)].some(([, ozn]) => !/\bid="[a-z0-9-]+"/.test(ozn)))
    sorunlar.push('içerikteki tüm h2/h3 başlıklarında küçük harfli id olmalı');
  const idler = new Set([...govde.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  for (const [, hedef] of (govde.match(/<nav[\s\S]*?<\/nav>/)?.[0] ?? '').matchAll(/href="#([^"]+)"/g))
    if (!idler.has(hedef)) sorunlar.push(`içindekiler linki boşa gidiyor: #${hedef}`);

  // Kaynakça.
  const kaynakSayisi = say(govde.split(`${onek}references-section`)[1] ?? '', /<li\b/g);
  const atiflar = [...govde.matchAll(/<sup>(\d+)<\/sup>/g)].map((m) => Number(m[1]));
  if (kaynakSayisi < 3) sorunlar.push(`kaynakçada en az 3 kaynak olmalı (şu an ${kaynakSayisi})`);
  if (atiflar.length < 3) sorunlar.push('metinde en az 3 kaynak atfı (<sup>N</sup>) olmalı');
  if (atiflar.some((n) => n < 1 || n > kaynakSayisi)) sorunlar.push(`kaynakçada olmayan numaraya atıf var (kaynak sayısı ${kaynakSayisi})`);
  for (let n = 1; n <= kaynakSayisi; n++) if (!atiflar.includes(n)) sorunlar.push(`${n} numaralı kaynağa metinde atıf yok`);

  // Site içi linkler.
  const siteRe = new RegExp(`href="(?:${kacis(site)})?(\\/[^"#]*)`, 'g');
  const icLinkler = [...govde.matchAll(siteRe)].map((m) => m[1]).filter((p) => !p.startsWith(ortam('UPLOADS_YOLU', '/uploads/')));
  const ticari = (process.env.TICARI_YOLLAR ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const dilOnek = locale === varsayilanDil ? '' : `/${locale}`;
  if (ticari.length) {
    const ticariLink = icLinkler.filter((p) => ticari.some((t) => p === `${dilOnek}${t}` || p.startsWith(`${dilOnek}${t}/`)));
    if (ticariLink.length < 2) sorunlar.push(`en az 2 ticari sayfaya link olmalı (şu an ${ticariLink.length}; TICARI_YOLLAR)`);
  } else if (icLinkler.length < 2) sorunlar.push(`en az 2 site içi link olmalı (şu an ${icLinkler.length})`);
  const yasak = (process.env.YASAK_YOLLAR ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  for (const p of icLinkler) if (yasak.some((y) => p === `${dilOnek}${y}` || p.startsWith(`${dilOnek}${y}/`))) sorunlar.push(`bu sayfaya link verilmez: ${p}`);
  const diller = (process.env.DILLER ?? `${varsayilanDil},en`).split(',').map((x) => x.trim()).filter(Boolean);
  for (const p of icLinkler)
    if (!dilOnek && diller.some((d) => p === `/${d}` || p.startsWith(`/${d}/`)))
      sorunlar.push(`varsayılan dildeki yazıda site içi linkte dil öneki olmamalı: ${p}`);
  if (dilOnek && icLinkler.some((p) => !p.startsWith(`${dilOnek}/`) && p !== dilOnek))
    sorunlar.push(`${locale} yazısında site içi linkler ${dilOnek}/ ile başlamalı`);

  // Yaklaşık kelime sayısı (içindekiler ve kaynakça hariç).
  const duz = govde
    .replace(/<nav[\s\S]*?<\/nav>/, ' ')
    .replace(kaynakcaRe, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z]+;/g, ' ');
  const kelime = duz.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  if (kelime < enAz) sorunlar.push(`yazı kısa: ~${kelime} kelime (en az ${enAz})`);
  if (kelime > enCok) sorunlar.push(`yazı uzun: ~${kelime} kelime (en fazla ${enCok})`);

  // Ana kelime başlıkta/metaTitle'da ve ilk paragrafta (kelime kökü eşleşmesiyle).
  const ilkParagraf = (govde.match(/<p>[\s\S]*?<\/p>/)?.[0] ?? '').replace(/<[^>]+>/g, ' ');
  const kw = sadelestir(meta.primaryKeyword ?? '');
  const kwKelimeler = kw.split(/\s+/).filter((w) => w.length > 3);
  const kapsar = (metin) => kwKelimeler.every((w) => sadelestir(metin).includes(w.slice(0, Math.max(4, w.length - 3))));
  if (kw && !kapsar(`${meta.title} ${meta.metaTitle}`)) sorunlar.push("ana anahtar kelime başlıkta/metaTitle'da geçmiyor");
  if (kw && !kapsar(ilkParagraf)) sorunlar.push('ana anahtar kelime ilk paragrafta geçmiyor');

  return { sorunlar, kelime, gorseller, icLinkler, kaynakSayisi, meta, govde, dir, locale };
}

// ---------------------------------------------------------------------------------------------------------------
// Taslak oluşturma ve yayınlama
// ---------------------------------------------------------------------------------------------------------------

export async function taslakOlustur(klasor, secenek = {}) {
  const d = denetle(klasor, secenek);
  if (d.sorunlar.length) throw new Error('Taslak oluşturulmadı:\n- ' + d.sorunlar.join('\n- '));
  const { meta, govde, dir, locale } = d;
  const blog = blogIstemcisi();
  const site = ortam('SITE_ADRESI').replace(/\/$/, '');
  const kapak = `${site}${ortam('UPLOADS_YOLU', '/uploads/')}${meta.cover.file}`;
  const yuk = {
    slug: meta.slug,
    locale,
    status: 'draft',
    title: meta.title,
    metaDescription: meta.metaDescription,
    excerpt: meta.excerpt,
    bodyHtml: govde,
    tags: meta.tags ?? [],
    keywords: meta.keywords ?? '',
    coverImage: { url: kapak, alt: meta.cover.alt, width: meta.cover.width ?? 1600, height: meta.cover.height ?? 900 },
    seoData: { metaTitle: meta.metaTitle, ogImage: kapak },
  };
  if (process.env.BLOG_YAZAR_ADI) yuk.author = { name: process.env.BLOG_YAZAR_ADI, url: process.env.BLOG_YAZAR_URL ?? '' };

  // Aynı slug yayındaysa üzerine yazma: PATCH yayındaki yazıyı taslağa çevirirdi.
  const mevcut = await blog.getir(meta.slug, { locale });
  if (mevcut && mevcut.status !== 'draft') throw new Error(`Bu slug zaten kullanılıyor (durum: ${mevcut.status}). Başka bir slug seçin.`);
  const { slug, ...yamaYuku } = yuk;
  const r = mevcut ? await blog.yamaHam(slug, yamaYuku) : await blog.olusturHam(yuk);
  if (!r.ok || r.json.post?.status !== 'draft') throw new Error(`Taslak kaydedilemedi: HTTP ${r.status} ${JSON.stringify(r.json).slice(0, 300)}`);

  // Sunucu temizliğinden sonraki gövdeyi kontrol et.
  const kayitli = await blog.getir(meta.slug, { locale });
  const kayitliGovde = kayitli?.bodyHtml ?? '';
  const ozet = {
    slot: meta.slot,
    slug: meta.slug,
    locale,
    status: r.json.post.status,
    words: r.json.post.wordCount,
    minutes: r.json.post.readingTimeMinutes,
    figures: say(kayitliGovde, /<figure/g),
    tables: say(kayitliGovde, /<table/g),
    faqItems: kayitliGovde.split(`${ortam('SINIF_ONEKI', 'post-')}faq-item`).length - 1,
    references: d.kaynakSayisi,
    internalLinks: d.icLinkler.length,
    url: yaziAdresi(meta.slug, locale),
  };
  const uyarilar = [];
  if (typeof ozet.words === 'number' && ozet.words < (secenek.enAz ?? 1500))
    uyarilar.push(`sunucu kelime sayısı ${ozet.words} (alt sınır ${secenek.enAz ?? 1500}); genişletip yeniden çalıştırın`);
  if (ozet.figures < d.gorseller.length) uyarilar.push(`sunucu temizliğinde görsel kaybı: ${d.gorseller.length} görselden ${ozet.figures} figure kaldı`);
  writeFileSync(join(dir, 'draft-result.json'), JSON.stringify(ozet, null, 2));
  return { ozet, uyarilar };
}

export async function yayinla(hedef, { locale: verilenDil } = {}) {
  let slug = hedef;
  let locale = verilenDil;
  let metaYolu;
  if (existsSync(join(resolve(hedef), 'meta.json'))) {
    metaYolu = join(resolve(hedef), 'meta.json');
    const meta = JSON.parse(readFileSync(metaYolu, 'utf8'));
    if (meta.published) return { zatenYayinda: true, url: meta.published.url };
    slug = meta.slug;
    locale = locale ?? meta.locale;
  }
  locale = locale ?? ortam('VARSAYILAN_DIL', 'tr');
  const blog = blogIstemcisi();
  const r = await blog.yamaHam(slug, { locale, status: 'published', publishedAt: new Date().toISOString() });
  if (!r.ok || r.json.post?.status !== 'published') throw new Error(`Yayınlanamadı: HTTP ${r.status} ${JSON.stringify(r.json).slice(0, 300)}`);

  // Yazı sayfası ilk istekte üretilir: 200 olana kadar 10 sn arayla en fazla 12 deneme.
  const url = yaziAdresi(slug, locale);
  let durum = 0;
  for (let i = 0; i < 12 && durum !== 200; i++) {
    if (i) await new Promise((s) => setTimeout(s, 10_000));
    durum = (await fetch(url, { headers: { 'user-agent': TARAYICI_UA }, signal: AbortSignal.timeout(30_000) }).catch(() => ({ status: 0 }))).status;
  }
  if (metaYolu) {
    const meta = JSON.parse(readFileSync(metaYolu, 'utf8'));
    meta.published = { at: r.json.post.publishedAt, url };
    writeFileSync(metaYolu, JSON.stringify(meta, null, 2));
  }

  let indexnow = 'atlandı (INDEXNOW_ANAHTARI yok)';
  const key = process.env.INDEXNOW_ANAHTARI;
  if (key && durum === 200) {
    const site = ortam('SITE_ADRESI').replace(/\/$/, '');
    const host = new URL(site).host;
    const liste = url.replace(/\/[^/]+$/, '');
    const gonder = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'content-type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation: `${site}/${key}.txt`, urlList: [url, liste] }),
      signal: AbortSignal.timeout(30_000),
    }).catch(() => null);
    indexnow = gonder ? `HTTP ${gonder.status}` : 'gönderilemedi';
  }
  return { url, durum, indexnow, publishedAt: r.json.post.publishedAt };
}

// ---------------------------------------------------------------------------------------------------------------
// Komut satırı
// ---------------------------------------------------------------------------------------------------------------

function argumanlar(argv) {
  const konum = [];
  const bayrak = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const ad = a.slice(2);
      const sonraki = argv[i + 1];
      if (sonraki !== undefined && !sonraki.startsWith('--')) { bayrak[ad] = sonraki; i++; } else bayrak[ad] = true;
    } else konum.push(a);
  }
  return { konum, bayrak };
}

async function ana() {
  ortamYukle();
  const { konum, bayrak } = argumanlar(process.argv.slice(2));
  const [komut, a1, a2] = konum;
  const locale = typeof bayrak.locale === 'string' ? bayrak.locale : undefined;
  const sinir = { enAz: Number(bayrak['en-az'] ?? 1500), enCok: Number(bayrak['en-cok'] ?? 2600) };

  if (komut === 'liste') {
    const posts = await blogIstemcisi().liste({ locale: locale ?? 'tr' });
    if (bayrak.json) console.log(JSON.stringify(posts.map((p) => ({ slug: p.slug, title: p.title, publishedAt: p.publishedAt, tags: p.tags })), null, 2));
    else for (const p of posts) console.log(`${p.publishedAt?.slice(0, 10) ?? '----------'}  ${p.slug}  ${p.title}`);
    console.error(`${posts.length} yazı`);
  } else if (komut === 'getir' && a1) {
    const post = await blogIstemcisi().getir(a1, { locale: locale ?? 'tr' });
    if (!post) { console.error('bulunamadı'); process.exit(1); }
    const { bodyHtml, ...ust } = post;
    console.log(JSON.stringify({ ...ust, bodyHtmlUzunluk: bodyHtml?.length ?? 0 }, null, 2));
  } else if (komut === 'denetle' && a1) {
    const d = denetle(a1, sinir);
    if (d.sorunlar.length) { console.error('Denetim sorunları:\n- ' + d.sorunlar.join('\n- ')); process.exit(1); }
    console.log(`Denetim temiz: ${d.meta.slug} (~${d.kelime} kelime, ${d.gorseller.length} gövde görseli, ${d.icLinkler.length} iç link). Hiçbir şey gönderilmedi.`);
  } else if (komut === 'olustur' && a1) {
    const { ozet, uyarilar } = await taslakOlustur(a1, sinir);
    console.log(JSON.stringify(ozet, null, 2));
    if (uyarilar.length) { console.error('Uyarılar:\n- ' + uyarilar.join('\n- ')); process.exit(1); }
  } else if (komut === 'yayinla' && a1) {
    const s = await yayinla(a1, { locale });
    if (s.zatenYayinda) { console.log(`Zaten yayında: ${s.url}`); return; }
    console.log(`Yayında: ${s.url} (HTTP ${s.durum}) · IndexNow: ${s.indexnow}`);
    console.log('Canlı doğrulamayı 5+ dakika sonra yapın: node canli-dogrulama.mjs --klasor <taslak> --bekle 300');
    if (s.durum !== 200) process.exit(1);
  } else if (komut === 'yama' && a1 && a2) {
    const alanlar = JSON.parse(readFileSync(a2, 'utf8'));
    const beklenenGovde = typeof bayrak.beklenen === 'string' ? readFileSync(bayrak.beklenen, 'utf8') : undefined;
    const s = await blogIstemcisi().guvenliYama(a1, alanlar, {
      locale: locale ?? 'tr', kuru: Boolean(bayrak.dry), beklenenGovde, yedekKlasoru: typeof bayrak.yedek === 'string' ? bayrak.yedek : undefined,
    });
    if (s.kuru) { console.log(`${a1}: kuru deneme; gönderilecek alanlar: ${Object.keys(s.govde).join(', ')}`); return; }
    console.log(`${a1}: ${s.ok ? 'TAMAM' : 'SORUN'} durum=${s.sonra?.status} yayın=${s.sonra?.publishedAt} (önce ${s.once.publishedAt})`);
    for (const u of s.uyarilar) console.error(`  uyarı: ${u}`);
    if (!s.ok) { console.error('  ' + s.sorunlar.join('\n  ')); process.exit(1); }
  } else if (komut === 'duzelt' && a1 && a2) {
    const ham = JSON.parse(readFileSync(a2, 'utf8'));
    const liste = Array.isArray(ham) ? ham : ham[a1];
    if (!liste?.length) { console.error(`${a1}: değişiklik yok`); process.exit(1); }
    const s = await blogIstemcisi().duzelt(a1, liste, {
      locale: locale ?? 'tr', kuru: Boolean(bayrak.dry), yedekKlasoru: typeof bayrak.yedek === 'string' ? bayrak.yedek : undefined,
    });
    if (s.degisiklikYok) { console.log(`${a1}: zaten güncel`); return; }
    if (s.kuru) { console.log(`${a1}: kuru deneme tamam (${liste.length} değişiklik, hepsi tam bir kez eşleşti)`); return; }
    console.log(`${a1}: ${s.ok ? 'TAMAM' : 'SORUN'} durum=${s.sonra?.status} yayın=${s.sonra?.publishedAt} (önce ${s.once.publishedAt})`);
    for (const u of s.uyarilar) console.error(`  uyarı: ${u}`);
    if (!s.ok) { console.error('  ' + s.sorunlar.join('\n  ')); process.exit(1); }
  } else {
    console.error('Kullanım: blog-api-istemcisi.mjs liste|getir|denetle|olustur|yayinla|yama|duzelt ... (dosyanın başındaki açıklamaya bakın)');
    process.exit(2);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  ana().catch((e) => { console.error(e.message); process.exit(1); });
}
