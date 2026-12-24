#!/usr/bin/env node
// Yasak iddia denetimi: taslağın başlık, meta ve gövde metnini cümlelere böler; her cümlede "her yerde yasak"
// kalıpları, markadan söz eden cümlelerde ayrıca "marka cümlesinde yasak" kalıpları arar. Markadan söz eden bütün
// cümleleri insan okuması için bir dosyaya yazar. Yasak kalıp bulunursa çıkış kodu 1 döner.
//
// Gereksinim: Node.js 18+. Ağ erişimi yok, hiçbir şey göndermez.
//
// Kullanım:
//   node check-claims.mjs <taslak-klasörü | gövde.html | yazi.json> --kurallar IDDIALAR.md [--cikti marka-cumleleri.md]
//     [--icindekiler-dahil]
//
//   <taslak-klasörü>  meta.json (title, metaTitle, metaDescription, excerpt) + post.html okunur
//   <gövde.html>      yalnız gövde (ör. toplu düzeltmeden önce indirilen sunucu gövdeleri)
//   <yazi.json>       blog API'sinden alınmış yazı nesnesi (ör. "blog-api-istemcisi.mjs yama --yedek" çıktısı)
//   --kurallar        IDDIALAR.md (içinde ```json iddia-kurallari bloğu) ya da doğrudan aynı yapıda bir .json dosyası
//   --cikti           marka cümlelerinin yazılacağı dosya (varsayılan: taslak klasöründe marka-cumleleri.md;
//                     dosya verildiyse onun yanında <ad>.marka-cumleleri.md)
//   --icindekiler-dahil  <nav> (içindekiler) bölümünü çıkarmadan denetler. Varsayılan olarak çıkarılır: içindekiler
//                     başlıklarında nokta olmadığı için başlıklar tek "cümle"ye yapışır ve yanlış alarm üretir.
//
// Kural yapısı (şablon: sablonlar/IDDIALAR-sablonu.md):
//   {
//     "marka": "MarkaAdı|Marka Kısa Adı",              markadan söz eden cümleyi yakalar
//     "uyari_cumle_sayisi": 8,                          marka bundan fazla cümlede geçerse uyarı
//     "her_yerde":        [["düzenli ifade", "neden", "bayraklar (isteğe bağlı, varsayılan iu)"], ...],
//     "marka_cumlesinde": [["düzenli ifade", "neden"], ...]
//   }
//
// Not: Makine denetimi yasakların yalnız bir kısmını yakalar. Marka cümleleri dosyasını yayından önce bir insan okur.

import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';

// ---- argümanlar
const argv = process.argv.slice(2);
const bayrak = {};
const konum = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--icindekiler-dahil') bayrak[a.slice(2)] = true;
  else if (a.startsWith('--')) bayrak[a.slice(2)] = argv[++i];
  else konum.push(a);
}
const hedef = konum[0];
if (!hedef || !existsSync(hedef) || !bayrak.kurallar) {
  console.error('Kullanım: node check-claims.mjs <taslak-klasörü | gövde.html | yazi.json> --kurallar IDDIALAR.md [--cikti dosya] [--icindekiler-dahil]');
  process.exit(2);
}

// ---- kurallar
function kurallariOku(yol) {
  const metin = readFileSync(yol, 'utf8');
  let ham;
  if (extname(yol).toLowerCase() === '.json') ham = metin;
  else {
    const m = /```json[ \t]+iddia-kurallari[ \t]*\r?\n([\s\S]*?)```/.exec(metin);
    if (!m) throw new Error(`${yol} içinde \`\`\`json iddia-kurallari bloğu yok`);
    ham = m[1];
  }
  const j = JSON.parse(ham);
  const derle = (liste, grup) =>
    (liste ?? []).map((k, i) => {
      const [desen, neden = '', flags = 'iu'] = Array.isArray(k) ? k : [k.desen, k.neden, k.bayraklar];
      try {
        return { re: new RegExp(desen, String(flags).replace(/[gy]/g, '')), desen, neden };
      } catch (e) {
        throw new Error(`${grup}[${i}] geçersiz düzenli ifade: ${e.message}`);
      }
    });
  if (!j.marka) throw new Error('Kurallarda "marka" yok');
  return {
    marka: new RegExp(j.marka, 'iu'),
    esik: Number(j.uyari_cumle_sayisi ?? 8),
    herYerde: derle(j.her_yerde, 'her_yerde'),
    markaCumlesinde: derle(j.marka_cumlesinde, 'marka_cumlesinde'),
  };
}

let kurallar;
try {
  kurallar = kurallariOku(bayrak.kurallar);
} catch (e) {
  console.error(e.message);
  process.exit(2);
}

// ---- metin kaynakları
const alanlar = [];
let ciktiYolu = bayrak.cikti;
const yol = resolve(hedef);
if (statSync(yol).isDirectory()) {
  const meta = existsSync(join(yol, 'meta.json')) ? JSON.parse(readFileSync(join(yol, 'meta.json'), 'utf8')) : {};
  for (const k of ['title', 'metaTitle', 'metaDescription', 'excerpt']) if (meta[k]) alanlar.push([k, meta[k], false]);
  if (!existsSync(join(yol, 'post.html'))) { console.error('post.html yok'); process.exit(2); }
  alanlar.push(['gövde', readFileSync(join(yol, 'post.html'), 'utf8'), true]);
  ciktiYolu ??= join(yol, 'marka-cumleleri.md');
} else if (extname(yol).toLowerCase() === '.json') {
  const j = JSON.parse(readFileSync(yol, 'utf8'));
  const p = j.post ?? j;
  for (const [k, v] of [['title', p.title], ['metaTitle', p.seoData?.metaTitle], ['metaDescription', p.metaDescription], ['excerpt', p.excerpt]])
    if (v) alanlar.push([k, v, false]);
  alanlar.push(['gövde', p.bodyHtml ?? '', true]);
  ciktiYolu ??= join(dirname(yol), `${basename(yol, '.json')}.marka-cumleleri.md`);
} else {
  alanlar.push(['gövde', readFileSync(yol, 'utf8'), true]);
  ciktiYolu ??= join(dirname(yol), `${basename(yol, extname(yol))}.marka-cumleleri.md`);
}

// ---- HTML → cümleler
const VARLIKLAR = { nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', ndash: '-', mdash: '-' };
function duzMetin(html, govdeMi) {
  let s = html;
  s = s.replace(/<(pre|code|script|style)\b[\s\S]*?<\/\1>/gi, ' ');
  if (govdeMi && !bayrak['icindekiler-dahil']) s = s.replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ');
  // Blok öğeleri ayrı satıra düşsün: başlık ve liste maddeleri bir sonraki cümleye yapışmasın.
  s = s.replace(/<\/(h[1-6]|p|li|td|th|tr|div|figcaption|aside|section|blockquote|dt|dd)>/gi, '\n').replace(/<br\s*\/?>/gi, '\n');
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/&(#\d+|#x[0-9a-f]+|[a-z]+);/gi, (m, k) => {
    if (k[0] === '#') return String.fromCodePoint(k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return VARLIKLAR[k.toLowerCase()] ?? m;
  });
  return s;
}
const CUMLE_SONU = /(?<=[.!?])\s+(?=[A-ZÇĞİÖŞÜ0-9"“(])/u;
function cumleler(metin) {
  return metin
    .split(/\n+/)
    .flatMap((satir) => satir.replace(/[ \t]+/g, ' ').trim().split(CUMLE_SONU))
    .map((c) => c.trim())
    .filter((c) => c.length > 1);
}

// ---- denetim
const bulgular = [];
const markaCumleleri = [];
for (const [alan, deger, govdeMi] of alanlar) {
  for (const c of cumleler(duzMetin(String(deger), govdeMi))) {
    for (const k of kurallar.herYerde) if (k.re.test(c)) bulgular.push({ alan, tur: 'her yerde', k, c });
    if (kurallar.marka.test(c)) {
      markaCumleleri.push({ alan, c });
      for (const k of kurallar.markaCumlesinde) if (k.re.test(c)) bulgular.push({ alan, tur: 'marka cümlesinde', k, c });
    }
  }
}

// ---- marka cümleleri dosyası
const satirlar = [
  `# Marka cümleleri: ${basename(yol)}`,
  '',
  'Yayından önce bir insan bu listeyi okur: her cümle IDDIALAR.md\'deki "yazılabilir" ifadelerle uyumlu mu?',
  '',
  ...markaCumleleri.map((m, i) => `${i + 1}. [${m.alan}] ${m.c}`),
  '',
];
if (bulgular.length) {
  satirlar.push('## Makine bulguları', '');
  for (const b of bulgular) satirlar.push(`- [${b.alan}] (${b.tur}) /${b.k.desen}/: ${b.k.neden}\n  > ${b.c}`);
  satirlar.push('');
}
writeFileSync(ciktiYolu, satirlar.join('\n'));

// ---- rapor
console.log(`check-claims: ${basename(yol)} · ${markaCumleleri.length} marka cümlesi → ${ciktiYolu}`);
if (markaCumleleri.length > kurallar.esik)
  console.log(`  UYARI: marka ${markaCumleleri.length} cümlede geçiyor (eşik ${kurallar.esik}); yazı tanıtım yazısına dönmesin.`);
for (const b of bulgular) console.log(`  HATA [${b.alan}] (${b.tur}) ${b.k.neden}\n    > ${b.c.slice(0, 240)}`);
if (bulgular.length) {
  console.log(`Sonuç: ${bulgular.length} yasak kalıp.`);
  process.exit(1);
}
console.log('Sonuç: makine denetimi temiz. Marka cümlelerini yine de okuyun.');
