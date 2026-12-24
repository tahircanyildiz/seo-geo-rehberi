/*
 * semrush-tablo-oku.js
 * --------------------
 * Tarayıcıda açık olan bir tabloyu (Semrush, Google Search Console, GA4 ya da
 * herhangi bir sitedeki tablo) TSV dosyası olarak indirir. Dışa aktarma kotası
 * harcamadan, ekranda gördüğünüz veriyi tabloya dökmek için.
 *
 * KULLANIM
 *   1. Tabloyu ekranda açın. Mümkünse "sayfa başına satır" ayarını en yükseğe alın.
 *   2. Geliştirici araçlarını açın (Mac: Cmd+Option+J, Windows: Ctrl+Shift+J).
 *   3. Bu dosyanın tamamını Konsol'a yapıştırıp Enter'a basın.
 *   4. Sayfadaki en büyük tablo .tsv olarak iner; ilk 10 satır konsolda görünür.
 *
 * BİRDEN FAZLA SAYFAYI BİRLEŞTİRMEK
 *   AYAR.biriktir = true yapın. Her sayfada betiği yeniden çalıştırın; satırlar
 *   tarayıcı belleğinde (localStorage) birikir. Son sayfada AYAR.indir = true ile
 *   hepsini tek dosya olarak indirin. Temizlemek için AYAR.sifirla = true.
 *
 * SAYFADA BİRDEN ÇOK TABLO VARSA
 *   Betik önce bulduğu tabloları listeler. İstediğinizin numarasını AYAR.tabloNo'ya
 *   yazıp yeniden çalıştırın.
 *
 * NOT
 *   Bu betik yalnız ekranda zaten gördüğünüz veriyi okur; hiçbir yere veri
 *   göndermez. Semrush ve diğer araçların kullanım koşullarına uyun: kendi
 *   aboneliğinizdeki veriyi kendi işiniz için kullanın, toplu kazıma yapmayın.
 *   Aracın kendi dışa aktarma özelliği kotanız içindeyse önce onu tercih edin.
 *
 * Lisans: MIT
 */
(() => {
  const AYAR = {
    tabloNo: null,      // null: en çok satırlı tablo. Sayı: listedeki tablo numarası.
    biriktir: false,    // true: satırları localStorage'da biriktir (çok sayfalı tablo).
    indir: true,        // true: dosyayı indir. biriktir modunda son sayfada true yapın.
    sifirla: false,     // true: birikmiş satırları sil ve çık.
    dosyaAdi: null,     // null: <alan-adı>-<tarih>.tsv
  };

  const ANAHTAR = 'tablo-oku-birikim';
  const temiz = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();

  if (AYAR.sifirla) {
    localStorage.removeItem(ANAHTAR);
    console.log('Birikmiş satırlar silindi.');
    return;
  }

  /** Bir satır öğesinin hücre metinlerini döndürür. */
  const hucreler = (satir, secici) =>
    [...satir.querySelectorAll(secici)]
      // İç içe hücrelerde yalnız en dıştakini al.
      .filter((h) => !h.parentElement.closest(secici) || !satir.contains(h.parentElement.closest(secici)))
      .map((h) => temiz(h.innerText));

  const adaylar = [];

  // 1) Gerçek HTML tablolar (Search Console, GA4, çoğu site).
  document.querySelectorAll('table').forEach((t) => {
    const satirlar = [...t.rows].map((r) => [...r.cells].map((c) => temiz(c.innerText)));
    if (satirlar.length > 1) adaylar.push({ tur: 'table', oge: t, satirlar });
  });

  // 2) ARIA tablolar (div tabanlı ızgaralar).
  document.querySelectorAll('[role="grid"], [role="table"], [role="treegrid"]').forEach((g) => {
    if (g.tagName === 'TABLE') return;
    const satirlar = [...g.querySelectorAll('[role="row"]')]
      .map((r) => hucreler(r, '[role="columnheader"], [role="rowheader"], [role="gridcell"], [role="cell"]'))
      .filter((r) => r.length);
    if (satirlar.length > 1) adaylar.push({ tur: 'aria', oge: g, satirlar });
  });

  // 3) data-ui-name ile işaretlenmiş tablolar (Semrush arayüzü gibi tasarım sistemleri).
  const kokler = new Set();
  document.querySelectorAll('[data-ui-name$=".Row"], [data-ui-name$="Row"]').forEach((r) => {
    const kok = r.parentElement && r.parentElement.closest('[data-ui-name]');
    if (kok) kokler.add(kok.parentElement || kok);
  });
  kokler.forEach((kok) => {
    const baslik = [...kok.querySelectorAll('[data-ui-name$="CellHead"], [data-ui-name$=".Column"], [data-ui-name$="HeadCell"]')]
      .map((h) => temiz(h.innerText));
    const satirlar = [...kok.querySelectorAll('[data-ui-name$=".Row"], [data-ui-name$="Row"]')]
      .map((r) => hucreler(r, '[data-ui-name$=".Cell"], [data-ui-name$="Cell"]'))
      .filter((r) => r.length);
    if (satirlar.length) adaylar.push({ tur: 'data-ui', oge: kok, satirlar: baslik.length ? [baslik, ...satirlar] : satirlar });
  });

  if (!adaylar.length) {
    console.warn('Tablo bulunamadı. Tablonun ekranda yüklendiğinden emin olun. Gerekirse sayfayı kaydırıp yeniden deneyin.');
    return;
  }

  // Aynı tabloyu iki yoldan bulduysak tekrarı at.
  const benzersiz = [];
  const gorulen = new Set();
  for (const a of adaylar) {
    const imza = a.satirlar.slice(0, 3).map((r) => r.join('|')).join('||') + a.satirlar.length;
    if (!gorulen.has(imza)) { gorulen.add(imza); benzersiz.push(a); }
  }

  console.log('Bulunan tablolar:');
  benzersiz.forEach((a, i) =>
    console.log(`  [${i}] ${a.tur}, ${a.satirlar.length} satır, ilk satır: ${a.satirlar[0].slice(0, 6).join(' | ')}`));

  const secilen = AYAR.tabloNo != null
    ? benzersiz[AYAR.tabloNo]
    : benzersiz.reduce((en, a) => (a.satirlar.length > en.satirlar.length ? a : en));
  if (!secilen) { console.warn('Bu numarada tablo yok.'); return; }

  // Sütun sayısını eşitle (eksik hücreleri boş bırak).
  const genislik = Math.max(...secilen.satirlar.map((r) => r.length));
  let satirlar = secilen.satirlar.map((r) => [...r, ...Array(genislik - r.length).fill('')]);

  if (AYAR.biriktir) {
    const onceki = JSON.parse(localStorage.getItem(ANAHTAR) || '[]');
    const basliksiz = onceki.length ? satirlar.slice(1) : satirlar; // başlığı yalnız ilk sayfada tut
    const birlesik = [...onceki, ...basliksiz];
    // Sayfalar arasında tekrar eden satırları at.
    const tekil = [];
    const imzalar = new Set();
    for (const r of birlesik) { const k = r.join('\t'); if (!imzalar.has(k)) { imzalar.add(k); tekil.push(r); } }
    localStorage.setItem(ANAHTAR, JSON.stringify(tekil));
    console.log(`Birikim: ${tekil.length} satır (bu sayfadan ${basliksiz.length}).`);
    satirlar = tekil;
  }

  console.table(satirlar.slice(0, 10));

  if (!AYAR.indir) { console.log('İndirme kapalı (AYAR.indir = false).'); return; }

  const tsv = satirlar.map((r) => r.map((v) => v.replace(/\t/g, ' ')).join('\t')).join('\n');
  const ad = AYAR.dosyaAdi || `${location.hostname.replace(/^www\./, '')}-${new Date().toISOString().slice(0, 10)}.tsv`;
  // Başa BOM ekliyoruz: Excel Türkçe karakterleri doğru açsın.
  const blob = new Blob(['\ufeff' + tsv], { type: 'text/tab-separated-values;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = ad;
  document.body.appendChild(a);
  a.click();
  a.remove();
  console.log(`${satirlar.length} satır indirildi: ${ad}`);
})();
