#!/usr/bin/env node
// Gemini görsel modeliyle blog fotoğrafı üretir: İngilizce sahne istemi + isteğe bağlı referans yüz görselleri
// + isteğe bağlı logo bindirme (ikinci çağrı). Tekli ya da plan dosyasıyla toplu çalışır.
//
// Gereksinim: Node.js 20.12+ ve sharp (npm i sharp). İnternet erişimi (Gemini API).
// Ortam değişkenleri:
//   GEMINI_API_KEY        Gemini API anahtarı (GİZLİ; yalnız .env ya da kabuk ortamı). --kuru modda gerekmez.
//   GEMINI_GORSEL_MODELI  --model verilmezse kullanılan model adı. Model adı zamanla değişir; koda yazılmaz.
//   ENV_DOSYASI           verilirse değişkenler önce bu dosyadan yüklenir.
//
// Tekli kullanım:
//   node gemini-gorsel.mjs --model <MODEL_ADI> --istem "<İngilizce sahne>" --cikti <yol>/<ad>.webp
//     [--boyut 1600x900] [--oran 16:9]
//     [--yuz "the man=<dosya>"] [--yuz "the man=<ikinci-dosya>"] [--yuz "the woman=<dosya>"]
//     [--kisiler "the man,the woman"]     sahnede ana kişi olacak etiketler (varsayılan: --yuz ile verilenlerin hepsi)
//     [--yalniz-yuz "the woman"]          bu etiket için yalnız yüz referans alınır; saç listeden rastgele seçilir
//     [--sac "a short chin-length bob"]   --yalniz-yuz etiketinin saçını elle verir
//     [--logo-dosyasi <logo.png>] [--logo-yeri "printed small on the white coffee mug on the desk"]
//     [--logo-tarifi "a small round blue logo mark without any text"]   logonun kısa İngilizce tarifi
//     [--portre]                          yakın çekim, arka plan bulanık (varsayılan oran 1:1, boyut 1080x1080)
//     [--ortam "a contemporary Turkish small-business or office setting"]
//     [--kuru]                            API'ye istek atmaz; oluşacak istemi ve parçaları yazar
//
// Plan dosyasıyla toplu kullanım (örnek: sablonlar/gorsel-plani-ornek.json):
//   node gemini-gorsel.mjs --plan plan.json --cikti-kok <dalga-klasoru> [--ek -v2] [--esz 5]
//     [--yalniz ad1,ad2] [--uzerine-yaz] + yukarıdaki --model, --yuz, --yalniz-yuz, --logo-dosyasi, --ortam, --kuru
//   Plan: dizi ya da { "varsayilan": {...}, "gorseller": [...] }. Satır: { slug, ad, kisiler, istem, logo }
//   ya da [slug, ad, kisiler, istem, logo]. kisiler: dizi ya da virgüllü metin. logo: yerleşim ifadesi ya da null.
//   Çıktı: <cikti-kok>/<slug>/images/<ad><ek>.webp. Var olan çıktı atlanır (--uzerine-yaz ya da --yalniz verilmedikçe).
//
// Çıktılar: <ad>.webp (kalite 84, yayına giden), <ad>.png (gözle kontrol), logolu ise <ad>-logosuz.png.
// Her üretimden sonra .png dosyasını açıp bakın: okunur yazı, bozuk el/yüz, logonun yönü, yanlış nesne.
//
// Referans yüz dosyaları: kişilerin yazılı onayı alınmış olmalı; dosyalar kısıtlı izinle yalnız üretim makinesinde
// durur. Yolları plan dosyasına, depoya ya da loga yazmayın; yalnız komut satırında --yuz ile verin.
// Varsayılan ortam Türkiye'deki bir küçük işletme/ofis sahnesidir; kendi pazarınız için --ortam ya da planın
// "varsayilan.ortam" alanıyla değiştirin.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';

if (process.env.ENV_DOSYASI && existsSync(process.env.ENV_DOSYASI)) process.loadEnvFile(process.env.ENV_DOSYASI);

// ---------------------------------------------------------------------------------------------------------------
// Argümanlar
// ---------------------------------------------------------------------------------------------------------------

const TEKRARLI = new Set(['yuz', 'yalniz-yuz']);
const ANAHTARSIZ = new Set(['portre', 'kuru', 'uzerine-yaz']);
const arg = { yuz: [], 'yalniz-yuz': [] };
{
  const a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) { console.error(`Beklenmeyen argüman: ${a[i]}`); process.exit(2); }
    const ad = a[i].slice(2);
    if (ANAHTARSIZ.has(ad)) { arg[ad] = true; continue; }
    const deger = a[++i];
    if (deger === undefined) { console.error(`--${ad} için değer eksik`); process.exit(2); }
    if (TEKRARLI.has(ad)) arg[ad].push(deger); else arg[ad] = deger;
  }
}

const HAIR = [
  'straight shoulder-length dark brown hair',
  'hair pulled back in a low ponytail',
  'hair tied up in a neat bun',
  'straight long brown hair tucked behind the ears',
  'a short chin-length bob',
  'hair in a loose side braid',
  'straight medium-length hair with a side part',
];

const VARSAYILAN_ORTAM = 'a contemporary Turkish small-business or office setting';

function stil({ ortam, yuzVar, portre }) {
  const parcalar = portre
    ? [
        'Photorealistic close-up portrait photograph, natural soft window light, shallow depth of field, background strongly blurred.',
        `Setting: ${ortam}.`,
      ]
    : [
        'Photorealistic editorial stock photograph, natural light, realistic colors and skin texture, shot on a full-frame camera with a 35mm lens, shallow depth of field.',
        `Setting: ${ortam}, authentic and lived-in, not staged.`,
      ];
  parcalar.push(
    'Any computer or phone screens are dark or blurred and unreadable.',
    'Absolutely no text, letters, numbers, logos, brand names, signs or watermarks anywhere in the image.',
    'No robots, holograms, glowing interfaces or futuristic elements.',
  );
  if (!yuzVar) parcalar.push('No recognizable real people or celebrities.');
  return parcalar.join(' ');
}

function mimeTuru(dosya) {
  const e = extname(dosya).toLowerCase();
  if (e === '.png') return 'image/png';
  if (e === '.webp') return 'image/webp';
  if (e === '.jpg' || e === '.jpeg') return 'image/jpeg';
  throw new Error(`Desteklenmeyen görsel türü: ${e} (png, jpg, webp)`);
}

/** --yuz "etiket=dosya" listesini { etiket: [dosya, ...] } yapar. */
function yuzleriOku(liste) {
  const yuzler = {};
  for (const y of liste) {
    const i = y.indexOf('=');
    if (i < 1) throw new Error(`--yuz biçimi "etiket=dosya" olmalı: ${y}`);
    const etiket = y.slice(0, i).trim();
    const dosya = y.slice(i + 1).trim();
    if (!existsSync(dosya)) throw new Error(`Referans yüz dosyası bulunamadı (etiket: ${etiket})`);
    (yuzler[etiket] ??= []).push(dosya);
  }
  return yuzler;
}

const listeYap = (v) => (Array.isArray(v) ? v : String(v ?? '').split(',')).map((x) => String(x).trim()).filter(Boolean);

/**
 * İstek parçalarını hazırlar: önce referans yüz görselleri, sonra metin.
 * Döner: { parts, metin, referansSayisi }
 */
function istemHazirla({ istem, kisiler, yuzler, yalnizYuz, sac, ortam, portre }) {
  const parts = [];
  const tanimlar = [];
  const sacNotlari = [];
  let n = 0;
  const kullanilan = kisiler.filter((k) => yuzler[k]?.length);
  for (const etiket of kullanilan) {
    const numaralar = [];
    for (const dosya of yuzler[etiket]) {
      n += 1;
      numaralar.push(n);
      parts.push({ inlineData: { mimeType: mimeTuru(dosya), data: readFileSync(dosya).toString('base64') } });
    }
    const ifade = numaralar.length === 1 ? `Reference image ${numaralar[0]} shows` : `Reference images ${numaralar.slice(0, -1).join(', ')} and ${numaralar.at(-1)} show`;
    tanimlar.push(`${ifade} ${etiket}.`);
    if (yalnizYuz.includes(etiket)) {
      const secilen = sac || HAIR[Math.floor(Math.random() * HAIR.length)];
      sacNotlari.push(`Use the reference only for ${etiket}'s face; ignore the hair in the reference and give ${etiket} ${secilen} (not curly, not wavy).`);
    }
  }
  let metin;
  const sahneStili = stil({ ortam, yuzVar: kullanilan.length > 0, portre });
  if (kullanilan.length) {
    const kim = kullanilan.length === 1 ? `${kullanilan[0]} appears as the main person` : `${kullanilan.slice(0, -1).join(', ')} and ${kullanilan.at(-1)} appear as the main people`;
    const giris = [
      tanimlar.join(' '),
      `Create a new photo in which ${kim}. Keep each face exactly the same as in the reference images (face shape, eyes, nose, mouth, skin tone, age).`,
      'Do not copy the reference clothing, jewelry, hair accessories, flowers or background: dress them in ordinary everyday work clothes that fit the scene.',
      ...sacNotlari,
      'Any other people stay small and out of focus in the background.',
    ];
    metin = `${giris.join(' ')}\n\nScene: ${istem}\n\nStyle: ${sahneStili}`;
  } else {
    metin = `Scene: ${istem}\n\nStyle: ${sahneStili}`;
  }
  parts.push({ text: metin });
  return { parts, metin, referansSayisi: n };
}

function logoIstemi(logoYeri, logoTarifi) {
  return (
    `Edit the first image: place the second image (${logoTarifi}) ${logoYeri}. ` +
    'Keep it small and natural, like a real sticker or print. Reproduce the logo shape and colors exactly, follow the surface perspective and lighting. ' +
    'Do not add any text. Do not change anything else in the photo.'
  );
}

// ---------------------------------------------------------------------------------------------------------------
// API
// ---------------------------------------------------------------------------------------------------------------

async function uret({ model, parts, oran }) {
  const anahtar = process.env.GEMINI_API_KEY;
  if (!anahtar) throw new Error('GEMINI_API_KEY tanımlı değil');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const govde = {
    contents: [{ role: 'user', parts }],
    generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: oran } },
  };
  let sonHata;
  for (let deneme = 1; deneme <= 3; deneme++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': anahtar },
        body: JSON.stringify(govde),
        signal: AbortSignal.timeout(180_000),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${json?.error?.message?.slice(0, 200) ?? 'bilinmeyen hata'}`);
      const parca = json?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!parca) {
        const neden = json?.candidates?.[0]?.finishReason ?? json?.promptFeedback?.blockReason ?? 'görsel dönmedi';
        throw new Error(`Görsel yok (${neden})`);
      }
      return Buffer.from(parca.inlineData.data, 'base64');
    } catch (e) {
      sonHata = e;
      if (deneme < 3) await new Promise((r) => setTimeout(r, 4000 * deneme));
    }
  }
  throw sonHata;
}

let sharpModulu;
async function sharpYukle() {
  if (sharpModulu) return sharpModulu;
  try {
    sharpModulu = (await import('sharp')).default;
  } catch {
    throw new Error('sharp bulunamadı: betik klasöründe "npm i sharp" çalıştırın');
  }
  return sharpModulu;
}

/** Görseli hedef boyuta kırpar (cover, ortadan) ve .webp + .png yazar. */
async function kaydet(buffer, ciktiWebp, [en, boy]) {
  const sharp = await sharpYukle();
  mkdirSync(dirname(ciktiWebp), { recursive: true });
  const kirpilmis = sharp(buffer).resize(en, boy, { fit: 'cover', position: 'centre' });
  await kirpilmis.clone().webp({ quality: 84 }).toFile(ciktiWebp);
  await kirpilmis.clone().png().toFile(ciktiWebp.replace(/\.webp$/i, '.png'));
}

// ---------------------------------------------------------------------------------------------------------------
// Tek görsel
// ---------------------------------------------------------------------------------------------------------------

async function tekGorsel(is, ortak) {
  const { istem, kisiler, logo, cikti } = is;
  const { model, oran, boyut, yuzler, yalnizYuz, sac, ortam, portre, logoDosyasi, logoTarifi, kuru } = ortak;
  if (!/\.webp$/i.test(cikti)) throw new Error(`Çıktı .webp ile bitmeli: ${cikti}`);
  const { parts, metin, referansSayisi } = istemHazirla({ istem, kisiler, yuzler, yalnizYuz, sac, ortam, portre });
  if (logo && !logoDosyasi && !kuru) throw new Error(`${cikti}: logo yerleşimi var ama --logo-dosyasi verilmedi`);

  if (kuru) {
    console.log(`\n=== ${cikti}\nmodel: ${model || '(verilmedi)'} · oran: ${oran} · boyut: ${boyut.join('x')} · referans görsel: ${referansSayisi}`);
    console.log(metin);
    if (logo) console.log(`--- logo çağrısı:\n${logoIstemi(logo, logoTarifi)}`);
    return { cikti, durum: 'kuru' };
  }
  if (!model) throw new Error('Model adı yok: --model ya da GEMINI_GORSEL_MODELI verin');

  const ham = await uret({ model, parts, oran });
  if (!logo) {
    await kaydet(ham, cikti, boyut);
    return { cikti, durum: 'tamam' };
  }
  const logosuzPng = cikti.replace(/\.webp$/i, '-logosuz.png');
  const sharp = await sharpYukle();
  mkdirSync(dirname(cikti), { recursive: true });
  const logosuz = await sharp(ham).resize(boyut[0], boyut[1], { fit: 'cover', position: 'centre' }).png().toBuffer();
  writeFileSync(logosuzPng, logosuz);
  const logoParts = [
    { inlineData: { mimeType: 'image/png', data: logosuz.toString('base64') } },
    { inlineData: { mimeType: mimeTuru(logoDosyasi), data: readFileSync(logoDosyasi).toString('base64') } },
    { text: logoIstemi(logo, logoTarifi) },
  ];
  const logolu = await uret({ model, parts: logoParts, oran });
  await kaydet(logolu, cikti, boyut);
  return { cikti, durum: 'tamam (logolu)' };
}

// ---------------------------------------------------------------------------------------------------------------
// Ana akış
// ---------------------------------------------------------------------------------------------------------------

function boyutOku(v) {
  const m = /^(\d{2,5})x(\d{2,5})$/.exec(String(v));
  if (!m) throw new Error(`--boyut biçimi GENxBOY olmalı: ${v}`);
  return [Number(m[1]), Number(m[2])];
}

function satirOku(satir) {
  if (Array.isArray(satir)) {
    const [slug, ad, kisiler, istem, logo] = satir;
    return { slug, ad, kisiler, istem, logo };
  }
  return satir;
}

async function sinirliParalel(isler, esz, fn) {
  const sonuc = [];
  let sira = 0;
  async function calisan() {
    while (sira < isler.length) {
      const i = sira++;
      try {
        sonuc[i] = await fn(isler[i]);
      } catch (e) {
        sonuc[i] = { cikti: isler[i].cikti, durum: `HATA: ${e.message}` };
      }
      console.error(`[${sonuc.filter(Boolean).length}/${isler.length}] ${sonuc[i].cikti}: ${sonuc[i].durum}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(esz, isler.length) }, calisan));
  return sonuc;
}

async function ana() {
  const yuzler = yuzleriOku(arg.yuz);
  let planVarsayilan = {};
  let planSatirlari = null;
  if (arg.plan) {
    const ham = JSON.parse(readFileSync(arg.plan, 'utf8'));
    planSatirlari = (Array.isArray(ham) ? ham : ham.gorseller ?? []).map(satirOku);
    planVarsayilan = Array.isArray(ham) ? {} : ham.varsayilan ?? {};
  }
  const portre = Boolean(arg.portre ?? planVarsayilan.portre);
  const ortak = {
    model: arg.model ?? planVarsayilan.model ?? process.env.GEMINI_GORSEL_MODELI,
    oran: arg.oran ?? planVarsayilan.oran ?? (portre ? '1:1' : '16:9'),
    boyut: boyutOku(arg.boyut ?? planVarsayilan.boyut ?? (portre ? '1080x1080' : '1600x900')),
    yuzler,
    yalnizYuz: arg['yalniz-yuz'].length ? arg['yalniz-yuz'] : listeYap(planVarsayilan.yalniz_yuz),
    sac: arg.sac,
    ortam: arg.ortam ?? planVarsayilan.ortam ?? VARSAYILAN_ORTAM,
    portre,
    logoDosyasi: arg['logo-dosyasi'],
    logoTarifi: arg['logo-tarifi'] ?? planVarsayilan.logo_tarifi ?? 'a small logo mark without any text',
    kuru: Boolean(arg.kuru),
  };
  if (ortak.logoDosyasi && !existsSync(ortak.logoDosyasi)) throw new Error('Logo dosyası bulunamadı');

  if (!planSatirlari) {
    if (!arg.istem || !arg.cikti) {
      console.error('Kullanım: --istem "<sahne>" --cikti <ad>.webp  ya da  --plan plan.json --cikti-kok <klasör> (dosyanın başındaki açıklamaya bakın)');
      process.exit(2);
    }
    const kisiler = arg.kisiler !== undefined ? listeYap(arg.kisiler) : Object.keys(yuzler);
    const s = await tekGorsel({ istem: arg.istem, kisiler, logo: arg['logo-yeri'] ?? null, cikti: resolve(arg.cikti) }, ortak);
    console.log(`${s.cikti}: ${s.durum}`);
    return;
  }

  if (!arg['cikti-kok']) { console.error('--plan ile --cikti-kok gerekli'); process.exit(2); }
  const ek = arg.ek ?? '';
  const yalniz = arg.yalniz ? listeYap(arg.yalniz) : null;
  const uzerineYaz = Boolean(arg['uzerine-yaz'] || yalniz);
  const isler = [];
  for (const s of planSatirlari) {
    if (!s.slug || !s.ad || !s.istem) { console.error(`Eksik satır atlandı: ${JSON.stringify(s).slice(0, 120)}`); continue; }
    if (yalniz && !yalniz.includes(s.ad)) continue;
    const cikti = resolve(join(arg['cikti-kok'], s.slug, 'images', `${s.ad}${ek}.webp`));
    if (!uzerineYaz && !ortak.kuru && existsSync(cikti)) { console.error(`Var, atlandı: ${cikti}`); continue; }
    const kisiler = listeYap(s.kisiler);
    for (const k of kisiler) if (!yuzler[k] && !ortak.kuru) console.error(`Uyarı: "${k}" için --yuz verilmedi; ${s.ad} referanssız üretilecek`);
    isler.push({ istem: s.istem, kisiler, logo: s.logo ?? null, cikti });
  }
  if (!isler.length) { console.error('Üretilecek görsel yok'); return; }
  const esz = Math.max(1, Number(arg.esz ?? 5));
  const sonuc = await sinirliParalel(isler, ortak.kuru ? 1 : esz, (is) => tekGorsel(is, ortak));
  const hatali = sonuc.filter((s) => s.durum.startsWith('HATA'));
  console.log(`\n${sonuc.length - hatali.length}/${sonuc.length} tamam${hatali.length ? `; hatalı: ${hatali.map((h) => h.cikti).join(', ')}` : ''}`);
  if (hatali.length) process.exit(1);
}

ana().catch((e) => { console.error(e.message); process.exit(1); });
