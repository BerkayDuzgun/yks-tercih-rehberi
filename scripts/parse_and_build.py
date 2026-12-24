"""data/raw içindeki ÖSYM dosyalarını data/processed ve public/data JSON'larına çevirir.

Yıllar elle yazılmaz: data/raw'da iki puan tablosu (yksYYYY_puan_tablo3/4.xlsx) bulunan en yeni yıl Y seçilir,
Y, Y-1, Y-2 puan tabloları; Y ve Y-1 kılavuz tabloları (yksYYYY_kilavuz_tablo3/4.xls); Y kılavuz PDF'i gerekir.
Her dosyanın içindeki yıl adındaki yılla karşılaştırılır (yanlış adlandırılmış dosya reddedilir).

  py -I scripts/parse_and_build.py            # veriyi üretir (data/processed, public/data, src/lib/yillar.json, hesap.json)
  py -I scripts/parse_and_build.py --kuru     # yalnızca okur ve özet basar; hiçbir dosya yazılmaz
  py -I scripts/parse_and_build.py --yil 2026 # en yeni yıl yerine belirli bir yıl
"""
import collections
import json
import pathlib
import re
import sys
import unicodedata

import openpyxl
import pymupdf
import xlrd

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT, PUB = ROOT / "data/raw", ROOT / "data/processed", ROOT / "public/data"
YEARS: tuple = ()  # main() data/raw'dan bulur: (Y, Y-1, Y-2)
CODE = re.compile(r"\d{9}")
TYPES = {"DEVLET": "Devlet", "VAKIF": "Vakıf", "KKTC": "KKTC",
         "YURTDISI KAMU": "Yurt Dışı", "YURTDISI VAKIF": "Yurt Dışı"}
FEES = {"Burslu": "Burslu", "%50 İndirimli": "%50 İndirimli", "%25 İndirimli": "%25 İndirimli", "Ücretli": "Ücretli"}
LANGS = {"İngilizce", "Almanca", "Arapça", "Fransızca", "Rusça", "İspanyolca", "Bulgarca", "Ermenice",
         "İtalyanca", "Lehçe", "Boşnakça", "Çince", "Korece"}
# Adında il geçmeyen iki üniversitenin merkezi
CITY_FIX = {"GEBZE TEKNİK ÜNİVERSİTESİ": "Kocaeli", "TÜRK-JAPON BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ": "İstanbul"}
SMALL = {"VE", "İLE"}
# Üniversite adlarında kısaltma olarak kalması gereken sözcükler
ACRONYMS = {"KTO", "MEF", "TED", "TOBB", "OSTİM"}


def title(s: str) -> str:
    def word(m):
        w = m[0]
        if w in ACRONYMS:
            return w
        if w in SMALL:
            return w.replace("İ", "i").lower()
        return w[0] + w[1:].replace("I", "ı").replace("İ", "i").lower()
    return re.sub(r"[^\W\d_]+", word, s)


def num(v, cast=float):
    s = str(v if v is not None else "").strip()
    if not re.fullmatch(r"\d+([.,]\d+)?", s):
        return None
    return cast(float(s.replace(",", ".")))


def key(s: str) -> str:
    """Ad karşılaştırma anahtarı: büyük/küçük harf, şapka ve noktalama yok sayılır."""
    s = s.replace("İ", "i").replace("I", "ı").lower()
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return re.sub(r"[\W_]+", "", s)


def same_name(a: str, b: str) -> bool:
    """Aynı ad mı: düz anahtar ya da parantez içi etiketlerin sırası yok sayılarak."""
    def tagged(s):
        return key(re.sub(r"\([^()]*\)", "", s)), sorted(key(t) for t in re.findall(r"\(([^()]*)\)", s))
    return key(a) == key(b) or tagged(a) == tagged(b)


# Yalnızca adı bu eklerden biriyle farklılaşan kayıt komşu yılla aynı programdır (KKTC üniversitelerinde
# "(T.C. Vatandaşları)" 2026'da adlardan kaldırıldı). "KKTC Uyruklu" gibi kontenjanı değiştiren ekler buraya girmez.
BILINEN_EK = {"T.C. Vatandaşları"}


def ek_farki(a: str, b: str) -> bool:
    """a ile b ya aynı ad ya da yalnızca BILINEN_EK parantezleriyle farklı."""
    sil = lambda s: re.sub(r"\s*\((%s)\)" % "|".join(map(re.escape, BILINEN_EK)), "", s)
    return same_name(a, b) or same_name(sil(a), sil(b))


def scores(year: int) -> dict:
    out = {}
    for t in (3, 4):
        ws = openpyxl.load_workbook(RAW / f"yks{year}_puan_tablo{t}.xlsx", read_only=True).active
        rows = list(ws.iter_rows(values_only=True))
        baslik = " ".join(str(x) for x in rows[0] if x)
        assert re.search(rf"TABLO-{t} {year} Y", baslik), f"yks{year}_puan_tablo{t}.xlsx: başlıkta '{year} Yılı' yok, dosya adındaki yılla içerik uyuşmuyor: {baslik[:70]!r}"
        assert rows[1][6] == "Genel Kontenjan" and rows[2][8] == "En Küçük Puan", f"{year}/{t}: sütun yapısı değişmiş"
        for r in rows[3:]:
            c = str(r[0] or "").strip()
            if CODE.fullmatch(c):
                assert c not in out, f"{year}: tekrarlayan kod {c}"
                out[c] = dict(kind=r[1].strip(), uni=" ".join(r[2].split()), fac=" ".join(str(r[3]).split()),
                              name=" ".join(r[4].split()), pt=r[5].strip(), kont=num(r[6], int),
                              yer=num(r[7], int), min=num(r[8]), max=num(r[9]))
    return out


def guide(year: int) -> dict:
    """Kılavuz tabloları: süre, özel koşullar ve bir önceki yılın başarı sırası."""
    out = {}
    for t in (3, 4):
        path = RAW / f"yks{year}_kilavuz_tablo{t}.xls"
        if not path.exists():
            return {}
        sh = xlrd.open_workbook(path).sheet_by_index(0)
        # Sütunlar yıla göre kayar (ör. 2025'te ek "depremzede kontenjanı"): üç başlık satırının metniyle bulunur
        head = [" ".join(str(sh.cell_value(i, c)) for i in range(3)) for c in range(sh.ncols)]
        cond = next(c for c, h in enumerate(head) if "ÖZEL KOŞUL" in h)
        rank = next((c for c, h in enumerate(head) if f"{year - 1}-YKS" in h and "SIRASI" in h), None)
        # Y kılavuzu Y-1 sıralarını verir: başlıkta "Y-1-YKS ... SIRASI" yoksa dosya adındaki yıl içerikle uyuşmuyor
        assert rank is not None, f"{path.name}: başlıkta '{year - 1}-YKS … BAŞARI SIRASI' sütunu yok; dosya adındaki yılla içerik uyuşmuyor"
        assert "PUAN" in head[rank + 1] and "SÜRE" in head[2], f"{path.name}: sütun yapısı değişmiş"
        for i in range(3, sh.nrows):
            v = sh.row_values(i)
            c = str(v[0]).split(".")[0].strip()
            if CODE.fullmatch(c):
                cv = v[cond]
                cs = str(int(cv)) if isinstance(cv, float) else str(cv)
                # Kılavuz s.143: En Küçük Puan sütununda (- - - -) = bu yıl yeni açılan program;
                # boş hücre = geçen yıl dolmadı. Yeni açılan program "dolmadı" sayılmaz.
                out[c] = dict(sure=num(v[2], int), kosul=[int(x) for x in re.findall(r"\d+", cs)],
                              sira=num(v[rank], int), puan=num(v[rank + 1]),
                              yeni=str(v[rank + 1]).replace(" ", "") == "----")
    return out


def city(uni: str, provinces: set) -> str:
    par = re.findall(r"\(([^)]*)\)", uni)
    if par:
        return " – ".join(p.strip() if p.strip() == "KKTC" else title(re.sub(r"\s*-\s*", "-", p.strip())) for p in par[-1].split("-", 1))
    if uni in CITY_FIX:
        return CITY_FIX[uni]
    first = title(uni.split()[0])
    assert first in provinces, f"il bulunamadı: {uni}"
    return first


def conditions(year: int) -> dict:
    """Kılavuz PDF'indeki "Bk. N" koşul ve açıklama metinleri (Tablo 3 ve 4 bölümü)."""
    doc, lines, inside = pymupdf.open(RAW / f"yks{year}_kilavuz.pdf"), [], False
    for page in doc:
        text = page.get_text().replace("’", "'")
        head = " ".join(text[:400].split())
        if "TABLO 3 VE TABLO 4'TE YER ALAN" in head and "KOŞUL VE AÇIKLAMALARI" in head:
            inside = True
        elif re.search(r"TABLO[- ]5", head):
            break
        if inside:
            lines += [x.strip() for x in text.split("\n") if x.strip() and not re.fullmatch(r"\d{3}", x.strip())]
    out, cur = {}, None
    for x in lines:
        m = re.fullmatch(r"Bk\.\s*(\d+)\.?", x)
        if m:
            cur = int(m[1])
            out.setdefault(cur, [])
        elif x.startswith(("TABLO 3 VE TABLO 4", "KOŞUL VE AÇIKLAMALARI", "(1. KISIM", "(2. KISIM")):
            cur = None
        elif cur is not None:
            out[cur].append(x)
    return {k: noktali(re.sub(r"\s+", " ", " ".join(v))) for k, v in out.items() if v}


def noktali(s: str) -> str:
    """PDF metin katmanında bazı ü/ö harfleri "u" + ayrık "¨" (U+00A8) olarak gelir: "yu¨ru¨tu¨len" → "yürütülen".
    Anlam değişmez; yalnız harfin kodlaması düzelir. Zaten noktalı harften sonra gelen fazla "¨" atılır."""
    s = re.sub(r"([uUoO])\u00a8", lambda m: {"u": "ü", "U": "Ü", "o": "ö", "O": "Ö"}[m[1]], s)
    s = re.sub(r"([üÜöÖ])\u00a8", r"\1", s)
    assert "\u00a8" not in s, f"çözülmemiş ayrık iki nokta: {s[max(0, s.index(chr(0xa8)) - 20):s.index(chr(0xa8)) + 5]}"
    return s


PROVINCES = set("""Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir
Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne
Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir
Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kırıkkale Kırklareli Kırşehir Kilis Kocaeli Konya Kütahya
Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa
Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak""".split())


def yillari_bul(istenen: int | None = None) -> tuple:
    """data/raw'daki dosya adlarından (Y, Y-1, Y-2); eksik dosya varsa hangisi olduğunu söyler."""
    adaylar = sorted({int(m[1]) for p in RAW.glob("yks*_puan_tablo3.xlsx") if (m := re.fullmatch(r"yks(\d{4})_puan_tablo3\.xlsx", p.name))
                      if (RAW / f"yks{m[1]}_puan_tablo4.xlsx").exists()}, reverse=True)
    y = istenen or (adaylar[0] if adaylar else None)
    assert y, "data/raw'da yksYYYY_puan_tablo3.xlsx ve tablo4.xlsx bulunamadı"
    gerekli = [f"yks{x}_puan_tablo{t}.xlsx" for x in (y, y - 1, y - 2) for t in (3, 4)] + \
              [f"yks{x}_kilavuz_tablo{t}.xls" for x in (y, y - 1) for t in (3, 4)] + [f"yks{y}_kilavuz.pdf"]
    eksik = [g for g in gerekli if not (RAW / g).exists()]
    assert not eksik, f"{y} için data/raw'da eksik dosya: {', '.join(eksik)}"
    return (y, y - 1, y - 2)


def main():
    global YEARS
    sys.stdout.reconfigure(encoding="utf-8")
    kuru = "--kuru" in sys.argv
    istenen = int(sys.argv[sys.argv.index("--yil") + 1]) if "--yil" in sys.argv else None
    YEARS = yillari_bul(istenen)
    print("yıllar:", YEARS, "(kuru çalıştırma: dosya yazılmaz)" if kuru else "")
    sc = {y: scores(y) for y in YEARS}
    gd = {y: guide(y) for y in YEARS[:2]}
    cur, records, dropped, ek_baglanan = YEARS[0], [], collections.Counter(), []
    for code, r in sc[cur].items():
        g = gd[cur][code]
        tags = re.findall(r"\(([^()]*)\)", r["name"])
        fee = next((FEES[t] for t in tags if t in FEES), "Ücretsiz" if r["kind"] == "DEVLET" else None)
        years = {str(cur): dict(kont=r["kont"], yer=r["yer"], min=r["min"], max=r["max"], sira=None)}
        for y in YEARS[1:]:
            o = sc[y].get(code)
            if not o:
                continue
            src = gd.get(y + 1, {}).get(code)
            # Kod başka bir programa verilmişse geçmiş veriyi bağlama. Ad yazımı değişmiş olsa da
            # bir sonraki yılın kılavuzu bu koda aynı taban puanı veriyorsa aynı programdır.
            same_score = src is not None and src["puan"] is not None and src["puan"] == o["min"]
            if o["pt"] != r["pt"] or (not same_name(o["name"], r["name"]) and not same_score):
                dropped[y] += 1
                continue
            years[str(y)] = dict(kont=o["kont"], yer=o["yer"], min=o["min"], max=o["max"],
                                 sira=src["sira"] if src else None)
        # İkinci geçiş (katı): atlanan yıl, bağlanmış komşu yılla (y-1 ya da y+1) aynı puan türü, aynı üniversite
        # ve aynı ad (ya da yalnız bilinen ek farkı) taşıyorsa bağlanır. Bağlanan yıl sayısı artmayana dek sürer.
        degisti = True
        while degisti:
            degisti = False
            for y in YEARS[1:]:
                o = sc[y].get(code)
                if str(y) in years or not o or o["pt"] != r["pt"] or o["uni"] != r["uni"]:
                    continue
                komsu = [sc[k][code]["name"] for k in (y - 1, y + 1) if str(k) in years and code in sc.get(k, {})]
                if any(ek_farki(o["name"], n) for n in komsu):
                    src = gd.get(y + 1, {}).get(code)
                    years[str(y)] = dict(kont=o["kont"], yer=o["yer"], min=o["min"], max=o["max"], sira=src["sira"] if src else None)
                    years = dict(sorted(years.items(), reverse=True))
                    dropped[y] -= 1
                    ek_baglanan.append((code, y, o["name"]))
                    degisti = True
        records.append(dict(
            kod=code, uni=title(r["uni"].split(" (")[0]), tur=TYPES[r["kind"]], sehir=city(r["uni"], PROVINCES),
            fak=title(r["fac"]) if r["fac"].isupper() else r["fac"], ad=r["name"], pt=r["pt"], ucret=fee,
            dil=next((t for t in tags if t in LANGS), None), sure=g["sure"], kosul=g["kosul"], yil=years,
            # Kılavuzun bu koda verdiği önceki yıl başarı sırası; kod 2026'da değişmiş olsa da ÖSYM bağlamıştır
            sira=g["sira"], yeni=g["yeni"]))
    cond_all = conditions(cur)
    limit = {k: int(m[1]) * 1000 for k, t in cond_all.items()
             if (m := re.search(r"başarı sırası (\d+) bininci sırada", t))}
    for r in records:  # Resmî başarı sırası barajı; birden fazlaysa en sıkısı geçerlidir
        r["baraj"] = min((limit[k] for k in r["kosul"] if k in limit), default=None)
    if kuru:
        sayac = collections.Counter(r["pt"] for r in records)
        print("puan yılı", cur, "| sıra yılı", cur - 1, "| program", len(records), dict(sayac))
        print("koşul metni", len({k for r in records for k in r["kosul"]} & cond_all.keys()), "| baraj", len(limit),
              "| geçmiş bağlanamayan:", dict(dropped), "| ikinci geçiş:", len(ek_baglanan))
        print("kuru çalıştırma bitti: hiçbir dosya yazılmadı")
        return
    OUT.mkdir(parents=True, exist_ok=True)
    PUB.mkdir(parents=True, exist_ok=True)
    dump = lambda p, o: p.write_text(json.dumps(o, ensure_ascii=False, separators=(",", ":")), "utf-8")
    dump(OUT / "programlar.json", records)
    used = {k for r in records for k in r["kosul"]}
    cond = {k: v for k, v in sorted(cond_all.items()) if k in used}
    dump(PUB / "kosullar.json", cond)
    print("koşul metni", len(cond), "/", len(used), "eksik:", sorted(used - cond.keys()))
    unis = sorted({(r["uni"], r["tur"], r["sehir"]) for r in records})
    facs = sorted({r["fak"] for r in records})
    ui, fi = {u: i for i, u in enumerate(unis)}, {f: i for i, f in enumerate(facs)}
    for pt in ("TYT", "SAY", "EA", "SÖZ", "DİL"):
        rows = [[r["kod"], ui[r["uni"], r["tur"], r["sehir"]], fi[r["fak"]], r["ad"], r["ucret"], r["dil"], r["sure"],
                 r["kosul"], [[int(y), v["kont"], v["yer"], v["min"], v["max"], v["sira"]] for y, v in r["yil"].items()], r["baraj"], r["sira"], r["yeni"]]
                for r in records if r["pt"] == pt]
        dump(PUB / f"{pt.lower().replace('ö', 'o').replace('i̇', 'i')}.json", rows)
        print(pt, len(rows))
    dump(PUB / "ortak.json", dict(yil=cur, siraYili=cur - 1, universiteler=unis, fakulteler=facs))
    # Arayüzdeki yıl etiketleri (PUAN_YILI, SIRA_YILI) derleme anında buradan okunur; ortak.json ile aynı kaynaktan
    (ROOT / "src/lib/yillar.json").write_text(json.dumps(dict(puanYili=cur, siraYili=cur - 1, puanYillari=sorted(YEARS)), ensure_ascii=False) + "\n", "utf-8")
    print("ikinci geçişte bağlanan yıl:", len(ek_baglanan), ek_baglanan)
    print("toplam", len(records), "| adı/puan türü değiştiği için bağlanmayan geçmiş:", dict(dropped))
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))  # py -I ile de çalışsın
    import hesap_build  # Hesaplayıcı verisi (ÖSYM Sayısal Bilgiler)
    hesap_build.main()


if __name__ == "__main__":
    main()
