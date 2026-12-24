#!/usr/bin/env node
// Yayın sonrası canlı doğrulama (ve --yerel ile yayın öncesi link denetimi).
//
// Canlı mod, her adres için:
//   - HTTP 200, yönlendirme yok
//   - <title> "Sayfa bulunamadı / Page not found" değil; --klasor verildiyse yazının title ya da metaTitle'ını içeriyor
//   - <meta name="robots"> ve X-Robots-Tag içinde noindex yok
//   - <html lang> yazının diliyle başlıyor (dil biliniyorsa)
//   - canonical yazının adresi
//   - yazı GÖVDESİNDEKİ iç linkler 200 ve yönlendirmesiz (menü/altbilgi linkleri yanlış alarm vermesin diye gövde
//     --govde-sinifi ile verilen sınıftan başlayarak kesilir)
//   - gövdedeki görseller 200 ve image/*; --klasor verildiyse md5'i images/ altındaki yerel dosyayla aynı
// İstekler sırayla ve aralıklı atılır (paralel tarama CMS ya da CDN'den 429 aldırabilir).
//
// Yerel mod (--yerel), yayından ÖNCE post.html'deki linkler için:
//   - dış linkler: tarayıcı başlıklarıyla istenir; 401/403/429/999 (bot engeli) UYARI, 404/5xx/erişilemez HATA
//   - iç linkler: yönlendirme izlenmez; 3xx ise son adresi yazın (HATA), 200 dışı HATA
//   - /uploads/ adresleri ve --atla ile verilen desenler (ör. henüz yayında olmayan kardeş yazılar) İSTENMEZ.
//     Yayından önce yeni yazının ya da yüklenmemiş görselin adresine istek atmak CDN'de 404'ü önbelleğe alır.
//
// Gereksinim: Node.js 20.12+, aynı klasörde blog-api-istemcisi.mjs.
// Ortam değişkenleri: ENV_DOSYASI (isteğe bağlı), SITE_ADRESI (--klasor ve --yerel için), VARSAYILAN_DIL, UPLOADS_YOLU.
//
// Kullanım:
//   node canli-dogrulama.mjs --klasor <taslak-klasörü> [--bekle 300] [--govde-sinifi blog-body] [--aralik 500]
//   node canli-dogrulama.mjs https://<ALAN_ADI>/blog/<slug> [https://<ALAN_ADI>/blog/<slug2> ...] [--dil tr]
//   node canli-dogrulama.mjs --yerel <taslak-klasörü> [--atla <kardes-slug>] [--atla <desen>] [--aralik 500]
//
//   --bekle N   yayından en az N saniye geçene kadar bekler (meta.json'daki published.at'e göre; yoksa N saniye).
//               Yayından hemen sonra sayfa birkaç dakika "noindex" dönebiliyor; 300 önerilir.
//   --kisa      yalnız özet satırını yazar

import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { ortamYukle, TARAYICI_UA, yaziAdresi } from './blog-api-istemcisi.mjs';

ortamYukle();

// ---- argümanlar
const argv = process.argv.slice(2);
const bayrak = { atla: [] };
const adresler = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--kisa') bayrak.kisa = true;
  else if (a === '--atla') bayrak.atla.push(argv[++i]);
  else if (a.startsWith('--')) bayrak[a.slice(2)] = argv[++i];
  else adresler.push(a);
}
const aralik = Number(bayrak.aralik ?? 500);
const govdeSinifi = bayrak['govde-sinifi'] ?? 'blog-body';
const uploads = process.env.UPLOADS_YOLU ?? '/uploads/';

const BASLIKLAR = {
  'user-agent': TARAYICI_UA,
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
  'accept-language': 'tr-TR,tr;q=0.9,en;q=0.8',
  'sec-fetch-mode': 'navigate',
  'sec-fetch-dest': 'document',
  'sec-fetch-site': 'none',
  'upgrade-insecure-requests': '1',
};
const ENGEL = new Set([401, 403, 429, 999]);

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) =>
  String(s ?? '')
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();
const varlikCoz = (s) =>
  String(s ?? '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

let sonIstek = 0;
async function iste(url, { yonlendirme = 'manual', basliklar = BASLIKLAR } = {}) {
  const gecen = Date.now() - sonIstek;
  if (gecen < aralik) await bekle(aralik - gecen);
  sonIstek = Date.now();
  try {
    const res = await fetch(url, { headers: basliklar, redirect: yonlendirme, signal: AbortSignal.timeout(30_000) });
    return res;
  } catch (e) {
    return { status: 0, hata: e.message, headers: new Headers(), arrayBuffer: async () => new ArrayBuffer(0), text: async () => '' };
  }
}

/** Etiketin özniteliklerini { ad: değer } olarak döndürür. */
function oznitelikler(etiket) {
  const o = {};
  for (const m of etiket.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) o[m[1].toLowerCase()] = varlikCoz(m[3] ?? m[4] ?? m[5] ?? '');
  return o;
}
const etiketler = (html, ad) => [...html.matchAll(new RegExp(`<${ad}\\b[^>]*>`, 'gi'))].map((m) => oznitelikler(m[0]));

function govdeyiKes(html) {
  const re = new RegExp(`class=["'][^"']*\\b${govdeSinifi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  const m = re.exec(html);
  if (!m) return null;
  const parca = html.slice(m.index);
  const sonlar = ['</article>', '<footer'].map((s) => parca.indexOf(s)).filter((i) => i > 0);
  return sonlar.length ? parca.slice(0, Math.min(...sonlar)) : parca;
}

const normalAdres = (u) => {
  try {
    const x = new URL(u);
    x.hash = '';
    return decodeURI(x.toString()).replace(/\/$/, '');
  } catch {
    return u;
  }
};

// ---------------------------------------------------------------------------------------------------------------
// Canlı mod
// ---------------------------------------------------------------------------------------------------------------

async function canliDenetle(url, { beklenenBasliklar = [], dil, yerelGorseller } = {}) {
  const hatalar = [];
  const uyarilar = [];
  const ozet = { url, http: 0, baslik: '', robots: '' };

  const res = await iste(url);
  ozet.http = res.status;
  if (res.status >= 300 && res.status < 400) {
    hatalar.push(`yönlendirme: ${res.status} → ${res.headers.get('location')}`);
    return { ozet, hatalar, uyarilar };
  }
  if (res.status !== 200) {
    hatalar.push(`HTTP ${res.status}${res.hata ? ` (${res.hata})` : ''}`);
    return { ozet, hatalar, uyarilar };
  }
  const html = await res.text();

  const baslik = varlikCoz((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '').trim());
  ozet.baslik = baslik;
  if (!baslik) hatalar.push('<title> boş');
  if (/sayfa bulunamad|page not found|\b404\b/i.test(baslik)) hatalar.push(`başlık 404 sayfası: "${baslik}" (yayından önce adrese istek atılmış olabilir; birkaç dakika sonra tekrar deneyin)`);
  const bekBas = beklenenBasliklar.filter(Boolean);
  if (bekBas.length && !bekBas.some((b) => fold(baslik).includes(fold(b)) || fold(b).includes(fold(baslik.split(/\s[|·-]\s/)[0]))))
    uyarilar.push(`<title> yazının başlığını içermiyor: "${baslik}"`);

  const robotsMeta = etiketler(html, 'meta').find((m) => (m.name ?? '').toLowerCase() === 'robots')?.content ?? '';
  const robotsBaslik = res.headers.get('x-robots-tag') ?? '';
  ozet.robots = robotsMeta || '(yok)';
  if (/noindex/i.test(robotsMeta) || /noindex/i.test(robotsBaslik))
    hatalar.push(`noindex var (meta: "${robotsMeta}", başlık: "${robotsBaslik}"); yayından 5+ dakika sonra tekrar kontrol edin`);

  const lang = /<html\b[^>]*\blang=["']([^"']+)["']/i.exec(html)?.[1] ?? '';
  if (dil && !lang.toLowerCase().startsWith(dil.toLowerCase())) hatalar.push(`<html lang="${lang}"> yazının dili (${dil}) değil`);

  const canonical = etiketler(html, 'link').find((l) => (l.rel ?? '').toLowerCase().split(/\s+/).includes('canonical'))?.href;
  if (!canonical) hatalar.push('canonical yok');
  else if (normalAdres(new URL(canonical, url).toString()) !== normalAdres(url)) hatalar.push(`canonical farklı: ${canonical}`);

  const govde = govdeyiKes(html);
  if (!govde) {
    uyarilar.push(`gövde bulunamadı (class="${govdeSinifi}"); link ve görsel denetimi atlandı. --govde-sinifi ile sitenizin sınıfını verin.`);
    return { ozet, hatalar, uyarilar };
  }
  const host = new URL(url).host;

  // İç linkler
  const linkler = new Set();
  for (const a of etiketler(govde, 'a')) {
    if (!a.href || a.href.startsWith('#') || /^(mailto|tel|javascript):/i.test(a.href)) continue;
    const tam = new URL(a.href, url);
    if (tam.host !== host || tam.pathname.startsWith(uploads)) continue;
    tam.hash = '';
    linkler.add(tam.toString());
  }
  for (const l of linkler) {
    const r = await iste(l);
    if (r.status >= 300 && r.status < 400) hatalar.push(`iç link yönlendiriyor: ${l} → ${r.headers.get('location')} (son adresi yazın)`);
    else if (r.status !== 200) hatalar.push(`iç link HTTP ${r.status}: ${l}`);
  }

  // Görseller
  const gorseller = new Set(etiketler(govde, 'img').map((i) => i.src).filter(Boolean).map((s) => new URL(s, url).toString()));
  for (const g of gorseller) {
    const r = await iste(g, { yonlendirme: 'follow', basliklar: { 'user-agent': TARAYICI_UA, accept: 'image/avif,image/webp,image/*,*/*;q=0.8' } });
    const tur = r.headers.get('content-type') ?? '';
    if (r.status !== 200 || !tur.startsWith('image/')) { hatalar.push(`görsel HTTP ${r.status} ${tur}: ${g}`); continue; }
    if (yerelGorseller) {
      const yerel = join(yerelGorseller, basename(new URL(g).pathname));
      if (existsSync(yerel)) {
        const canliMd5 = createHash('md5').update(Buffer.from(await r.arrayBuffer())).digest('hex');
        const yerelMd5 = createHash('md5').update(readFileSync(yerel)).digest('hex');
        if (canliMd5 !== yerelMd5) hatalar.push(`görsel yereldekiyle aynı değil (CDN eski dosyayı veriyor olabilir): ${g}`);
      } else uyarilar.push(`yerelde yok, md5 karşılaştırılmadı: ${basename(yerel)}`);
    }
  }
  ozet.linkSayisi = linkler.size;
  ozet.gorselSayisi = gorseller.size;
  return { ozet, hatalar, uyarilar };
}

// ---------------------------------------------------------------------------------------------------------------
// Yerel mod
// ---------------------------------------------------------------------------------------------------------------

async function yerelDenetle(klasor) {
  const dir = resolve(klasor);
  const html = readFileSync(join(dir, 'post.html'), 'utf8');
  const site = (process.env.SITE_ADRESI ?? '').replace(/\/$/, '');
  if (!site) throw new Error('--yerel için SITE_ADRESI gerekli');
  const host = new URL(site).host;
  const hatalar = [];
  const uyarilar = [];
  const linkler = new Set(etiketler(html, 'a').map((a) => a.href).filter((h) => h && !h.startsWith('#') && !/^(mailto|tel|javascript):/i.test(h)));
  let istenen = 0;
  for (const href of linkler) {
    const tam = new URL(href, `${site}/`);
    tam.hash = '';
    const adres = tam.toString();
    const ic = tam.host === host;
    if (ic && tam.pathname.startsWith(uploads)) continue;
    if (bayrak.atla.some((d) => adres.includes(d))) { uyarilar.push(`atlandı (--atla): ${adres}`); continue; }
    istenen++;
    if (ic) {
      const r = await iste(adres);
      if (r.status >= 300 && r.status < 400) hatalar.push(`iç link yönlendiriyor: ${adres} → ${r.headers.get('location')} (son adresi yazın)`);
      else if (r.status !== 200) hatalar.push(`iç link HTTP ${r.status}: ${adres}`);
    } else {
      const r = await iste(adres, { yonlendirme: 'follow' });
      if (r.status >= 200 && r.status < 400) continue;
      if (ENGEL.has(r.status)) uyarilar.push(`dış link bot engeli olabilir (HTTP ${r.status}), tarayıcıda açıp bakın: ${adres}`);
      else hatalar.push(`dış link HTTP ${r.status || 'erişilemedi'}${r.hata ? ` (${r.hata})` : ''}: ${adres}`);
    }
  }
  return { hatalar, uyarilar, istenen, toplam: linkler.size };
}

// ---------------------------------------------------------------------------------------------------------------
// Ana akış
// ---------------------------------------------------------------------------------------------------------------

async function ana() {
  if (bayrak.yerel) {
    const s = await yerelDenetle(bayrak.yerel);
    console.log(`yerel link denetimi: ${bayrak.yerel} · ${s.toplam} link, ${s.istenen} istendi`);
    for (const u of s.uyarilar) console.log(`  UYARI: ${u}`);
    for (const h of s.hatalar) console.log(`  HATA: ${h}`);
    console.log(s.hatalar.length ? `Sonuç: ${s.hatalar.length} hata.` : 'Sonuç: temiz.');
    process.exit(s.hatalar.length ? 1 : 0);
  }

  const isler = adresler.map((url) => ({ url, dil: bayrak.dil }));
  if (bayrak.klasor) {
    const dir = resolve(bayrak.klasor);
    const meta = JSON.parse(readFileSync(join(dir, 'meta.json'), 'utf8'));
    const dil = bayrak.dil ?? meta.locale ?? process.env.VARSAYILAN_DIL ?? 'tr';
    const url = meta.published?.url ?? yaziAdresi(meta.slug, dil);
    isler.unshift({ url, dil, beklenenBasliklar: [meta.title, meta.metaTitle], yerelGorseller: join(dir, 'images'), yayin: meta.published?.at });
  }
  if (!isler.length) {
    console.error('Kullanım: node canli-dogrulama.mjs --klasor <taslak> [--bekle 300] | <adres...> | --yerel <taslak> (dosyanın başına bakın)');
    process.exit(2);
  }

  const bekleSn = Number(bayrak.bekle ?? 0);
  if (bekleSn > 0) {
    const yayinlar = isler.map((i) => (i.yayin ? Date.parse(i.yayin) : NaN)).filter((t) => !Number.isNaN(t));
    const kalan = yayinlar.length ? Math.max(...yayinlar) + bekleSn * 1000 - Date.now() : bekleSn * 1000;
    if (kalan > 0) {
      console.error(`Yayından ${bekleSn} sn geçmesi bekleniyor: ${Math.ceil(kalan / 1000)} sn...`);
      await bekle(kalan);
    }
  }

  let toplamHata = 0;
  for (const is of isler) {
    const { ozet, hatalar, uyarilar } = await canliDenetle(is.url, is);
    toplamHata += hatalar.length;
    console.log(`${hatalar.length ? 'SORUN' : 'TAMAM'}  ${ozet.url}  HTTP ${ozet.http}  robots=${ozet.robots}  link=${ozet.linkSayisi ?? '-'} görsel=${ozet.gorselSayisi ?? '-'}  hata=${hatalar.length}`);
    if (!bayrak.kisa) {
      console.log(`  başlık: ${ozet.baslik}`);
      for (const u of uyarilar) console.log(`  UYARI: ${u}`);
      for (const h of hatalar) console.log(`  HATA: ${h}`);
    }
  }
  process.exit(toplamHata ? 1 : 0);
}

ana().catch((e) => { console.error(e.message); process.exit(1); });
