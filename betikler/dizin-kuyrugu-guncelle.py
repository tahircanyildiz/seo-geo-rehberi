#!/usr/bin/env python3
"""dizin-kuyrugu-guncelle.py: Search Console "Dizine eklenmesini iste" kuyruğunu yönetir.

Yalnız yerel dosyalarla çalışır; ağa istek atmaz. Python 3.8+ (yalnız standart kütüphane).

Dosyalar (varsayılan olarak bulunduğunuz klasörde):
  kuyruk.txt       Satır başına bir adres, sıra önemli. '#' ile başlayan satırlar not; korunur.
  gonderildi.tsv   Her deneme bir satır: tarih  saat  adres  sonuc
                   (Eski biçim 'tarih adres sonuc' da okunur; yeni satırlar saatli yazılır.)

Sonuç değerleri:
  istendi         İstek gönderildi            -> adres kuyruktan çıkar
  zaten-dizinde   Denetimde dizinde çıktı     -> adres kuyruktan çıkar
  kota-doldu      "Kota aşıldı"               -> adres kuyruğun başına taşınır (yarın ilk o gider)
  hata            Arayüz hatası               -> adres kuyrukta kalır

Komutlar:
  siradaki [-n 12]
      Kuyruğun başındaki N adresi yazar (bugün denenecekler). Günlük kota gözlemlere göre ~10-12, 24 saatlik kayan
      pencere: istekleri her gün aynı saatte gönderin.

  kaydet ADRES SONUC [--tarih YYYY-AA-GG] [--saat SS:DD]
      Denemeyi gonderildi.tsv'ye ekler ve kuyruğu sonuca göre günceller.

  temizle [--denetim denetim.tsv] [--sirala]
      1) gonderildi.tsv'de 'istendi' ya da 'zaten-dizinde' olan adresleri kuyruktan çıkarır.
      2) --denetim verilirse (gsc-url-denetimi.mjs çıktısı): 'karar' sütunu PASS olan adresleri kuyruktan
         çıkarır ve gonderildi.tsv'ye 'zaten-dizinde' olarak ekler (aynı gün aynı kayıt yoksa).
      3) --sirala verilirse kuyruğu denetimdeki kapsam durumuna göre sıralar (kararlı sıralama):
         bilinmiyor -> keşfedildi -> tarandı -> diğer -> denetimde olmayan.

  durum
      Kuyruktaki adres sayısını ve gonderildi.tsv'deki sonuç dağılımını yazar.

Ortak seçenekler (komut adından ÖNCE yazılır):
  --kuyruk DOSYA   (varsayılan kuyruk.txt)
  --kayit DOSYA    (varsayılan gonderildi.tsv)
  Örnek: python3 dizin-kuyrugu-guncelle.py --kuyruk ~/seo/dizin/kuyruk.txt --kayit ~/seo/dizin/gonderildi.tsv siradaki

Örnek günlük döngü:
  python3 dizin-kuyrugu-guncelle.py temizle --denetim kuyruk-denetim.tsv --sirala
  python3 dizin-kuyrugu-guncelle.py siradaki -n 12
  python3 dizin-kuyrugu-guncelle.py kaydet https://ornek.com/blog/yeni-yazi istendi
  python3 dizin-kuyrugu-guncelle.py kaydet https://ornek.com/ozellikler/ornek-ozellik kota-doldu

Kuyruk her değişiklikten önce 'kuyruk.txt.yedek-YYYYAAGG-SSDDSS' olarak yedeklenir.
"""

import argparse
import csv
import datetime as dt
import shutil
import sys
from pathlib import Path

SONUCLAR = ("istendi", "zaten-dizinde", "kota-doldu", "hata")
CIKARAN = {"istendi", "zaten-dizinde"}
BASLIK = ["tarih", "saat", "adres", "sonuc"]


# ---------- Kuyruk ----------
def kuyruk_oku(yol: Path):
    """(notlar, adresler) döner. Notlar dosyanın başındaki ve arasındaki '#' satırlarıdır; başta toplanır."""
    if not yol.exists():
        return [], []
    notlar, adresler, gorulen = [], [], set()
    for satir in yol.read_text(encoding="utf-8").splitlines():
        s = satir.strip()
        if not s:
            continue
        if s.startswith("#"):
            notlar.append(s)
            continue
        adres = s.split("\t")[0]
        if adres not in gorulen:
            gorulen.add(adres)
            adresler.append(adres)
    return notlar, adresler


def kuyruk_yaz(yol: Path, notlar, adresler):
    if yol.exists():
        damga = dt.datetime.now().strftime("%Y%m%d-%H%M%S")
        shutil.copy2(yol, yol.with_name(f"{yol.name}.yedek-{damga}"))
    metin = "\n".join(list(notlar) + list(adresler)) + "\n"
    yol.write_text(metin, encoding="utf-8")


# ---------- Kayıt ----------
def kayit_oku(yol: Path):
    """[{tarih, saat, adres, sonuc}] döner. 3 sütunlu eski biçimi de okur."""
    if not yol.exists():
        return []
    satirlar = []
    with yol.open(encoding="utf-8", newline="") as f:
        for parca in csv.reader(f, delimiter="\t"):
            if not parca or parca[0].strip() in ("", "tarih"):
                continue
            if len(parca) >= 4:
                tarih, saat, adres, sonuc = parca[:4]
            elif len(parca) == 3:
                tarih, adres, sonuc = parca
                saat = ""
            else:
                continue
            satirlar.append({"tarih": tarih.strip(), "saat": saat.strip(), "adres": adres.strip(), "sonuc": sonuc.strip()})
    return satirlar


def kayit_ekle(yol: Path, satirlar):
    yeni = not yol.exists() or yol.stat().st_size == 0
    if not yeni:
        # Eski 3 sütunlu dosyaya 4 sütun eklemek yerine dosyayı yeni biçime çevir.
        ilk = yol.read_text(encoding="utf-8").splitlines()[:1]
        if ilk and ilk[0].split("\t")[:2] == ["tarih", "adres"]:
            eski = kayit_oku(yol)
            shutil.copy2(yol, yol.with_name(f"{yol.name}.eski-bicim"))
            with yol.open("w", encoding="utf-8", newline="") as f:
                w = csv.writer(f, delimiter="\t", lineterminator="\n")
                w.writerow(BASLIK)
                for s in eski:
                    w.writerow([s["tarih"], s["saat"], s["adres"], s["sonuc"]])
            print(f"Not: {yol.name} saat sütunlu biçime çevrildi (eski hali: {yol.name}.eski-bicim).", file=sys.stderr)
    with yol.open("a", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n")
        if yeni:
            w.writerow(BASLIK)
        for s in satirlar:
            w.writerow([s["tarih"], s["saat"], s["adres"], s["sonuc"]])


# ---------- Denetim çıktısı ----------
def oncelik(kapsam: str) -> int:
    k = (kapsam or "").lower()
    if "bilinmiyor" in k or "unknown to google" in k:
        return 0
    if "keşfedildi" in k or "discovered" in k:
        return 1
    if "tarandı" in k or "crawled" in k:
        return 2
    return 3


def denetim_oku(yol: Path):
    """{adres: (karar, kapsam)} döner. gsc-url-denetimi.mjs çıktısı: adres, http, karar, kapsam, ..."""
    sonuc = {}
    with yol.open(encoding="utf-8", newline="") as f:
        for parca in csv.reader(f, delimiter="\t"):
            if len(parca) < 4 or not parca[0].startswith("http"):
                continue
            sonuc[parca[0].strip()] = (parca[2].strip(), parca[3].strip())
    return sonuc


# ---------- Komutlar ----------
def k_siradaki(a):
    _, adresler = kuyruk_oku(Path(a.kuyruk))
    for adres in adresler[: a.n]:
        print(adres)
    print(f"({min(a.n, len(adresler))} / kuyrukta {len(adresler)} adres)", file=sys.stderr)


def k_kaydet(a):
    if a.sonuc not in SONUCLAR:
        sys.exit(f"HATA: sonuç şunlardan biri olmalı: {', '.join(SONUCLAR)}")
    simdi = dt.datetime.now()
    satir = {"tarih": a.tarih or simdi.strftime("%Y-%m-%d"), "saat": a.saat or simdi.strftime("%H:%M"), "adres": a.adres, "sonuc": a.sonuc}
    kayit_ekle(Path(a.kayit), [satir])

    yol = Path(a.kuyruk)
    notlar, adresler = kuyruk_oku(yol)
    once = list(adresler)
    if a.sonuc in CIKARAN:
        adresler = [x for x in adresler if x != a.adres]
    elif a.sonuc == "kota-doldu":
        adresler = [a.adres] + [x for x in adresler if x != a.adres]
    if adresler != once:
        kuyruk_yaz(yol, notlar, adresler)
    print(f"Kaydedildi: {satir['tarih']} {satir['saat']} {a.adres} {a.sonuc} · kuyrukta {len(adresler)} adres")
    if a.sonuc == "kota-doldu":
        print("Kota doldu: bugünlük dur. Yarın aynı saatte devam et (24 saatlik kayan pencere).", file=sys.stderr)


def k_temizle(a):
    yol = Path(a.kuyruk)
    kayit_yol = Path(a.kayit)
    notlar, adresler = kuyruk_oku(yol)
    once = list(adresler)
    kayit = kayit_oku(kayit_yol)
    biten = {s["adres"] for s in kayit if s["sonuc"] in CIKARAN}
    adresler = [x for x in adresler if x not in biten]
    cikan_kayit = len(once) - len(adresler)

    eklenecek, cikan_denetim = [], 0
    denetim = {}
    if a.denetim:
        denetim = denetim_oku(Path(a.denetim))
        bugun = dt.date.today().isoformat()
        saat = dt.datetime.now().strftime("%H:%M")
        bugun_dizinde = {s["adres"] for s in kayit if s["sonuc"] == "zaten-dizinde" and s["tarih"] == bugun}
        kalan = []
        for adres in adresler:
            karar, _ = denetim.get(adres, ("", ""))
            if karar == "PASS":
                cikan_denetim += 1
                if adres not in bugun_dizinde:
                    eklenecek.append({"tarih": bugun, "saat": saat, "adres": adres, "sonuc": "zaten-dizinde"})
            else:
                kalan.append(adres)
        adresler = kalan

    if a.sirala:
        if not denetim:
            sys.exit("HATA: --sirala için --denetim gerekli.")
        sira = {adres: i for i, adres in enumerate(adresler)}
        adresler.sort(key=lambda x: (oncelik(denetim[x][1]) if x in denetim else 4, sira[x]))

    if eklenecek:
        kayit_ekle(kayit_yol, eklenecek)
    if adresler != once:
        kuyruk_yaz(yol, notlar, adresler)

    print(f"Kayıttan çıkan: {cikan_kayit} · denetimde dizinde çıkan: {cikan_denetim} · kuyrukta kalan: {len(adresler)}")
    if a.sirala:
        sayim = {}
        for x in adresler:
            ad = ["bilinmiyor", "keşfedildi", "tarandı", "diğer", "denetimde yok"][oncelik(denetim[x][1]) if x in denetim else 4]
            sayim[ad] = sayim.get(ad, 0) + 1
        print("Sıra: " + ", ".join(f"{k} {v}" for k, v in sayim.items()))


def k_durum(a):
    _, adresler = kuyruk_oku(Path(a.kuyruk))
    kayit = kayit_oku(Path(a.kayit))
    print(f"Kuyrukta {len(adresler)} adres.")
    sayim = {}
    for s in kayit:
        sayim[s["sonuc"]] = sayim.get(s["sonuc"], 0) + 1
    for k, v in sorted(sayim.items(), key=lambda kv: -kv[1]):
        print(f"{v:5d}  {k}")
    son = [s for s in kayit if s["sonuc"] in ("istendi", "kota-doldu") and s["saat"]]
    if son:
        s = son[-1]
        print(f"Son istek denemesi: {s['tarih']} {s['saat']} ({s['sonuc']}). Kayan pencere: bir sonraki denemeyi bu saatten sonra yapın.")


def main():
    p = argparse.ArgumentParser(description="Search Console dizin isteği kuyruğu")
    p.add_argument("--kuyruk", default="kuyruk.txt")
    p.add_argument("--kayit", default="gonderildi.tsv")
    alt = p.add_subparsers(dest="komut", required=True)

    s1 = alt.add_parser("siradaki", help="Kuyruğun başındaki N adres")
    s1.add_argument("-n", type=int, default=12)
    s1.set_defaults(f=k_siradaki)

    s2 = alt.add_parser("kaydet", help="Bir denemeyi kaydet")
    s2.add_argument("adres")
    s2.add_argument("sonuc")
    s2.add_argument("--tarih")
    s2.add_argument("--saat")
    s2.set_defaults(f=k_kaydet)

    s3 = alt.add_parser("temizle", help="Kuyruğu kayıt ve denetimle temizle")
    s3.add_argument("--denetim")
    s3.add_argument("--sirala", action="store_true")
    s3.set_defaults(f=k_temizle)

    s4 = alt.add_parser("durum", help="Özet")
    s4.set_defaults(f=k_durum)

    a = p.parse_args()
    a.f(a)


if __name__ == "__main__":
    main()
