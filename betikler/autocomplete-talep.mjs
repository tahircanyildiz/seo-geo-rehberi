#!/usr/bin/env node
/*
 * autocomplete-talep.mjs
 * ----------------------
 * Ücretli hacim verisi olmadan arama talebini kabaca ölçer: tohum kelimeleri
 * Google'ın otomatik tamamlama önerilerine sorar, önerileri ve "talep sinyali"ni
 * TSV olarak yazar.
 *
 * NE ÖLÇER, NE ÖLÇMEZ
 *   - Bir ifadenin otomatik tamamlamada çıkması, o ifadenin düzenli arandığının
 *     güçlü bir işaretidir. Hiç çıkmaması talebin çok düşük olduğunu düşündürür.
 *   - Aylık hacim VERMEZ. Hacim için Search Console gösterimi (kendi siteniz),
 *     Google Ads Anahtar Kelime Planlayıcı (resmi, ücretsiz hesapla aralık verir)
 *     ya da Semrush gibi araçlarla birleştirin.
 *
 * KULLANIM
 *   node betikler/autocomplete-talep.mjs --tohum tohumlar.txt [seçenekler] > talep.tsv
 *
 *   tohumlar.txt: satır başına bir tohum ifade ("#" ile başlayan satırlar yorum).
 *
 * SEÇENEKLER
 *   --hl tr              Arayüz dili (tr, en, de ...). Varsayılan: tr
 *   --gl tr              Ülke (tr, us, de ...). Varsayılan: tr
 *   --genislet <mod>     yok | harf | soru | hepsi. Varsayılan: soru
 *                          harf: "tohum a", "tohum b" ... (alfabe genişletme)
 *                          soru: ticari ve soru kalıpları ("tohum fiyat", "en iyi tohum" ...)
 *   --bekle 1500         İstekler arası bekleme (ms). Rastgele 0-500 ms eklenir.
 *   --en-fazla 300       Bu çalışmada atılacak en fazla istek. Varsayılan: 300
 *   --ozet ozet.tsv      Tohum başına özet tablosu yaz (önerilir).
 *   --onbellek <dosya>   Önbellek dosyası. Varsayılan: .autocomplete-onbellek.json
 *   --kuru               İstek atma; yalnız hangi sorguların gideceğini yaz.
 *
 * ÇIKTI (stdout, TSV)
 *   tohum  sorgu  sira  oneri  ticari
 *   "ticari" sütunu öneride ticari niyet kelimesi (fiyat, program, firma ...) varsa 1.
 *
 * ÖZET (--ozet)
 *   tohum  tohum_onerilerde  dogrudan_oneri  toplam_tekil_oneri  ticari_oneri  sinyal
 *   sinyal: yuksek | orta | dusuk | yok (basit kural, aşağıda).
 *
 * DİKKAT
 *   Kullanılan adres Google'ın resmi olarak belgelenmiş bir API'si değildir;
 *   tarayıcıların arama kutusu önerileri için kullandığı uçtur. Değişebilir ya da
 *   engellenebilir. Düşük hacimde, aralıklı ve önbellekle kullanın; toplu kazıma
 *   için kullanmayın. Google'ın hizmet koşullarını kendiniz değerlendirin. Resmi
 *   alternatif: Google Ads Anahtar Kelime Planlayıcı.
 *
 * Bağımlılık yok (Node 18+ yerleşik fetch). Lisans: MIT
 */
import fs from 'node:fs';

// ---------- argümanlar ----------
const arg = (ad, varsayilan) => {
  const i = process.argv.indexOf(`--${ad}`);
  if (i === -1) return varsayilan;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : true;
};
const TOHUM_DOSYASI = arg('tohum');
const HL = arg('hl', 'tr');
const GL = arg('gl', HL === 'en' ? 'us' : HL);
const GENISLET = arg('genislet', 'soru');
const BEKLE = Number(arg('bekle', 1500));
const EN_FAZLA = Number(arg('en-fazla', 300));
const OZET = arg('ozet', null);
const ONBELLEK = arg('onbellek', '.autocomplete-onbellek.json');
const KURU = Boolean(arg('kuru', false));

if (!TOHUM_DOSYASI || TOHUM_DOSYASI === true) {
  console.error('Kullanım: node autocomplete-talep.mjs --tohum tohumlar.txt [--hl tr --gl tr --genislet soru --ozet ozet.tsv] > talep.tsv');
  process.exit(1);
}

// ---------- dil başına kalıplar ----------
const ALFABE = {
  tr: 'a b c ç d e f g h ı i j k l m n o ö p r s ş t u ü v y z'.split(' '),
  en: 'a b c d e f g h i j k l m n o p q r s t u v w x y z'.split(' '),
  de: 'a b c d e f g h i j k l m n o p q r s t u v w x y z ä ö ü'.split(' '),
};
// {t} tohumun yerine geçer.
const KALIPLAR = {
  tr: ['{t}', '{t} fiyat', '{t} fiyatları', '{t} programı', '{t} yazılımı', '{t} sistemi',
    '{t} firmaları', '{t} ücretsiz', '{t} nasıl', '{t} nedir', 'en iyi {t}', '{t} örnekleri',
    '{t} nasıl yapılır', '{t} uygulaması'],
  en: ['{t}', '{t} pricing', '{t} cost', '{t} software', '{t} tool', '{t} app', 'best {t}',
    '{t} free', 'how to {t}', 'what is {t}', '{t} vs', '{t} alternatives', '{t} examples'],
  de: ['{t}', '{t} kosten', '{t} preise', '{t} software', '{t} kostenlos', 'beste {t}',
    'was ist {t}', '{t} anbieter', '{t} beispiele'],
};
const TICARI = {
  tr: ['fiyat', 'ücret', 'program', 'yazılım', 'sistem', 'firma', 'şirket', 'satın', 'paket',
    'uygulama', 'hizmet', 'en iyi', 'kirala', 'teklif', 'abonelik'],
  en: ['price', 'pricing', 'cost', 'software', 'tool', 'app', 'service', 'company', 'best',
    'buy', 'plan', 'subscription', 'agency', 'vs', 'alternative'],
  de: ['preis', 'kosten', 'software', 'anbieter', 'firma', 'beste', 'kaufen', 'tarif', 'app'],
};
const dil = ALFABE[HL] ? HL : 'en';

// ---------- tohumlar ve sorgular ----------
const tohumlar = fs.readFileSync(TOHUM_DOSYASI, 'utf8')
  .split('\n').map((s) => s.trim()).filter((s) => s && !s.startsWith('#'));

const sorgularFor = (t) => {
  const set = new Set([t]);
  if (GENISLET === 'soru' || GENISLET === 'hepsi') (KALIPLAR[dil] || KALIPLAR.en).forEach((k) => set.add(k.replace('{t}', t)));
  if (GENISLET === 'harf' || GENISLET === 'hepsi') ALFABE[dil].forEach((h) => set.add(`${t} ${h}`));
  return [...set];
};

// ---------- önbellek ----------
let onbellek = {};
try { onbellek = JSON.parse(fs.readFileSync(ONBELLEK, 'utf8')); } catch { /* ilk çalışma */ }
const onbellekYaz = () => fs.writeFileSync(ONBELLEK, JSON.stringify(onbellek, null, 0));

// ---------- istek ----------
const uyu = (ms) => new Promise((r) => setTimeout(r, ms));
let istekSayisi = 0;

async function oneriler(sorgu) {
  const anahtar = `${HL}|${GL}|${sorgu}`;
  if (onbellek[anahtar]) return onbellek[anahtar];
  if (KURU) { console.error(`[kuru] ${sorgu}`); return []; }
  if (istekSayisi >= EN_FAZLA) throw new Error(`--en-fazla sınırına (${EN_FAZLA}) ulaşıldı; önbellek kaydedildi, yeniden çalıştırınca kaldığı yerden sürer.`);

  const adres = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(HL)}&gl=${encodeURIComponent(GL)}&ie=utf-8&oe=utf-8&q=${encodeURIComponent(sorgu)}`;
  for (let deneme = 1; deneme <= 3; deneme++) {
    istekSayisi++;
    const yanit = await fetch(adres, { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' } });
    if (yanit.status === 429 || yanit.status >= 500) {
      const ms = 15000 * deneme;
      console.error(`HTTP ${yanit.status}, ${ms / 1000} sn bekleniyor (deneme ${deneme}/3)`);
      await uyu(ms);
      continue;
    }
    if (!yanit.ok) throw new Error(`HTTP ${yanit.status}: ${sorgu}`);
    // Bazı dillerde yanıt UTF-8 dışında gelebilir; başlıktaki karakter kümesine göre çöz.
    const tampon = await yanit.arrayBuffer();
    const kume = (yanit.headers.get('content-type') || '').match(/charset=([^;]+)/i)?.[1] || 'utf-8';
    let metin;
    try { metin = new TextDecoder(kume.trim()).decode(tampon); } catch { metin = new TextDecoder('utf-8').decode(tampon); }
    const veri = JSON.parse(metin);
    const liste = Array.isArray(veri?.[1]) ? veri[1].map(String) : [];
    onbellek[anahtar] = liste;
    await uyu(BEKLE + Math.floor(Math.random() * 500));
    return liste;
  }
  throw new Error(`Üç denemede de yanıt alınamadı: ${sorgu}`);
}

// ---------- ana akış ----------
const kucuk = (s) => s.toLocaleLowerCase(HL === 'tr' ? 'tr-TR' : HL);
const ticariMi = (s) => (TICARI[dil] || TICARI.en).some((k) => kucuk(s).includes(k));

process.stdout.write('tohum\tsorgu\tsira\toneri\tticari\n');
const ozetSatirlari = [];

try {
  for (const tohum of tohumlar) {
    const tekil = new Set();
    let dogrudan = 0;
    let tohumOneride = false;
    for (const sorgu of sorgularFor(tohum)) {
      const liste = await oneriler(sorgu);
      liste.forEach((o, i) => {
        tekil.add(kucuk(o));
        process.stdout.write(`${tohum}\t${sorgu}\t${i + 1}\t${o}\t${ticariMi(o) ? 1 : 0}\n`);
      });
      if (sorgu === tohum) {
        dogrudan = liste.length;
        tohumOneride = liste.some((o) => kucuk(o) === kucuk(tohum) || kucuk(o).startsWith(`${kucuk(tohum)} `));
      }
    }
    const ticariSayi = [...tekil].filter(ticariMi).length;
    // Basit kural: tohum kendisi öneriliyor ve çok sayıda tekil öneri varsa talep yüksektir.
    const sinyal = tekil.size === 0 ? 'yok'
      : tohumOneride && tekil.size >= 40 ? 'yuksek'
      : tohumOneride || tekil.size >= 15 ? 'orta' : 'dusuk';
    ozetSatirlari.push([tohum, tohumOneride ? 1 : 0, dogrudan, tekil.size, ticariSayi, sinyal]);
    onbellekYaz();
  }
} catch (e) {
  onbellekYaz();
  console.error(e.message);
  process.exitCode = 2;
}

if (OZET && OZET !== true) {
  const baslik = 'tohum\ttohum_onerilerde\tdogrudan_oneri\ttoplam_tekil_oneri\tticari_oneri\tsinyal';
  fs.writeFileSync(OZET, [baslik, ...ozetSatirlari.map((r) => r.join('\t'))].join('\n') + '\n');
  console.error(`Özet yazıldı: ${OZET} (${ozetSatirlari.length} tohum, ${istekSayisi} istek)`);
}
