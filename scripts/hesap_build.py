"""Net → puan → sıra hesabı için resmî ÖSYM istatistiklerini public/data/hesap.json'a çevirir.

Kaynak: ÖSYM "2026-YKS Sayısal Bilgiler" (data/raw/sb/yks2026_sayisal_bilgiler.pdf)
  s.3  testlerin ortalama ve standart sapmaları (son sınıf adaylar ve tüm adaylar)
  s.12 sınav puanlarının yığınsal dağılımı (puan türü başına "X ve üstü" aday sayısı)
  s.13 yerleştirme puanlarının yığınsal dağılımı
Puan türü ağırlıkları ÖSYM 2026-YKS Kılavuzu'ndan gelir (data/raw/sb/yks2026_basvuru_kilavuzu.pdf);
dosya yoksa "agirlik" alanı boş bırakılır ve hesaplayıcı devre dışı kalır. Hiçbir değer elle yazılmaz.
"""
import json
import pathlib
import re
import sys

import fitz

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Yıl ve belgenin yayım tarihi tek yerde: yeni yılın Sayısal Bilgiler belgesi gelince ikisi ve kalibrasyon.json güncellenir (README)
HESAP_YILI, SB_TARIHI = 2026, "21.07.2026"
SB = ROOT / f"data/raw/sb/yks{HESAP_YILI}_sayisal_bilgiler.pdf"
KILAVUZ = ROOT / f"data/raw/sb/yks{HESAP_YILI}_basvuru_kilavuzu.pdf"
# Gerçek ÖSYM sonuç belgelerinden alınan (net → ham puan) örnekleri; yoksa ölçek bilinmez ve net→puan kapalı kalır
KALIBRASYON = ROOT / "data/raw/sb/kalibrasyon.json"
OUT = ROOT / "public/data/hesap.json"
TURLER = ["TYT", "SAY", "SÖZ", "EA", "DİL"]
TESTLER = {  # PDF'teki ad → kısa kimlik
    "Türkçe": "tyt_tr", "Sosyal Bilimler": "tyt_sos", "Temel Matematik": "tyt_mat", "Fen Bilimleri": "tyt_fen",
    "Türk Dili ve Edebiyatı": "ayt_edb", "Tarih-1": "ayt_tar1", "Coğrafya-1": "ayt_cog1", "Tarih-2": "ayt_tar2",
    "Coğrafya-2": "ayt_cog2", "Felsefe Grubu": "ayt_fel", "DKAB/Ek Felsefe Grubu": "ayt_dkab", "Matematik": "ayt_mat",
    "Fizik": "ayt_fiz", "Kimya": "ayt_kim", "Biyoloji": "ayt_biy", "İngilizce": "ydt_ing", "Almanca": "ydt_alm",
    "Arapça": "ydt_ara", "Fransızca": "ydt_fra", "Rusça": "ydt_rus",
}
sayi = lambda s: float(s.replace(".", "").replace(",", "."))


def hucreler(page):
    return [c.strip() for c in page.get_text().split("\n") if c.strip()]


def testler(c):
    out, i = {}, 0
    while i < len(c):
        ad = c[i]
        if ad in TESTLER and i + 1 < len(c) and c[i + 1].isdigit():
            j = i + 2
            # Oturumun ilk testinde aday sayıları da yazılı: soru, n1, ort1, ss1, n2, ort2, ss2
            vals = []
            while j < len(c) and re.fullmatch(r"[\d.,]+", c[j]):
                vals.append(c[j]); j += 1
            n_tum = None
            if len(vals) == 6:
                n_tum = int(vals[3].replace(".", ""))  # oturumun / dilin geçerli aday sayısı
                vals = [vals[1], vals[2], vals[4], vals[5]]
            elif len(vals) == 4:
                vals = [vals[0], vals[1], vals[2], vals[3]]
            else:
                raise SystemExit(f"{ad}: beklenmeyen hücre sayısı {vals}")
            o1, s1, o2, s2 = map(sayi, vals)
            assert 0 < s1 and 0 < s2, ad
            out[TESTLER[ad]] = dict(ad=ad, soru=int(c[i + 1]), sonSinif=dict(ort=o1, ss=s1), tum=dict(ort=o2, ss=s2))
            if n_tum:
                out[TESTLER[ad]]["aday"] = n_tum
            i = j
        else:
            i += 1
    return out


def dagilim(c):
    rows, i = [], 0
    while i < len(c):
        m = re.fullmatch(r"(\d{3})( ve üstü)?", c[i])
        if m and i + 5 < len(c) and all(re.fullmatch(r"[\d.]+", x) for x in c[i + 1:i + 6]):
            rows.append([int(m[1])] + [int(x.replace(".", "")) for x in c[i + 1:i + 6]]); i += 6
        else:
            i += 1
    assert len(rows) >= 15, len(rows)
    for k in range(1, 6):  # yığınsal: puan düştükçe aday sayısı artmalı
        seq = [r[k] for r in rows]
        assert seq == sorted(seq), f"{TURLER[k - 1]} dağılımı monoton değil"
    return {t: [[r[0], r[k + 1]] for r in rows] for k, t in enumerate(TURLER)}


BOLUMLER = [  # sayfa (0 tabanlı) → oturumdaki test kitapçığı ve içindeki testler
    (3, "TYT Türkçe", ["tyt_tr"]), (4, "TYT Sosyal Bilimler", ["tyt_sos"]),
    (5, "TYT Temel Matematik", ["tyt_mat"]), (6, "TYT Fen Bilimleri", ["tyt_fen"]),
    (7, "AYT Türk Dili ve Edebiyatı-Sosyal Bilimler-1", ["ayt_edb", "ayt_tar1", "ayt_cog1"]),
    (8, "AYT Sosyal Bilimler-2", ["ayt_tar2", "ayt_cog2", "ayt_fel", "ayt_dkab"]),
    (9, "AYT Matematik", ["ayt_mat"]), (10, "AYT Fen Bilimleri", ["ayt_fiz", "ayt_kim", "ayt_biy"]),
]


def kitapcik(page):
    """Doğru cevap dağılımı grafiğinin yatay ekseni 0'dan testin soru sayısına kadar gider.
    Hücre sırası: dikey eksen (0..), yatay eksen (0..), sonra "Aday Oranı (%)"."""
    c = hucreler(page)
    son = c.index("Aday Oranı (%)")
    seqs, cur = [], []
    for x in c[:son]:
        if not x.isdigit():
            continue
        if x == "0" and cur:
            seqs.append(cur); cur = []
        cur.append(int(x))
    seqs.append(cur)
    assert len(seqs) == 2, seqs
    return seqs[1][-1]


TYT4 = ["tyt_tr", "tyt_sos", "tyt_mat", "tyt_fen"]
TABLO1 = {  # kılavuzdaki satır → sütunların test kimlikleri ("TYT" = A-TYT'deki Tablo 1C oranları)
    "TYT": TYT4,
    "SAY": ["TYT", "ayt_mat", "ayt_fiz", "ayt_kim", "ayt_biy"],
    "EA": ["TYT", "ayt_mat", "ayt_edb", "ayt_tar1", "ayt_cog1"],
    "SÖZ": ["TYT", "ayt_edb", "ayt_tar1", "ayt_cog1", "ayt_tar2", "ayt_cog2", "ayt_fel", "ayt_dkab"],
    "DİL": ["TYT", "ydt"],
}


def agirlik_yuzde():
    """Kılavuz s.47-48 Tablo 1C ve 1E: puan türü başına testlerin yüzde ağırlıkları.
    Ölçek: standart puanlar (ort. 50, ss 10, son sınıf adaylar) bu ağırlıklarla toplanır, sonra 100-500'e doğrusal dönüştürülür (kılavuz 3.10.1)."""
    d = fitz.open(KILAVUZ)
    metin = " ".join(" ".join(d[i].get_text().split()) for i in (50, 51))
    assert "Tablo 1C" in metin and "Tablo 1E" in metin, "kılavuz sayfaları kaymış"
    out = {}
    for pt, keys in TABLO1.items():
        m = re.search(rf"(?<![\w-]){pt}((?: \d{{1,2}}){{{len(keys)}}})(?!\d)(?= Tablo| Tablo 1D|$| )", metin)
        assert m, f"{pt} ağırlık satırı bulunamadı"
        vals = [int(x) for x in m[1].split()]
        assert sum(vals) == 100, (pt, vals)
        y = dict(zip(keys, vals))
        if "TYT" in y:  # TYT payı A-TYT gibi Tablo 1C oranlarıyla dağıtılır
            pay = y.pop("TYT")
            tyt = out["TYT"]
            y = {**{k: pay * tyt[k] / 100 for k in TYT4}, **y}
        out[pt] = y
    return out


def olcek(yuzde, t):
    """Gerçek sonuç belgesi örneklerinden 100-500 dönüşümünün a, b sabitleri (her puan türü için en az 2 örnek).
    Dönüşüm doğrusaldır; 3. örnek varsa artık 0,01 puanı geçmemelidir (yöntemin sınaması)."""
    if not KALIBRASYON.exists():
        return {}
    orn = json.loads(KALIBRASYON.read_text("utf-8"))
    out = {}
    for pt, w in yuzde.items():
        noktalar = []
        for o in orn:
            if pt not in o["puan"]:
                continue
            netler = dict(o["netler"])
            if pt == "DİL":
                netler["ydt"] = netler.get(o.get("ydt", "ydt_ing"), 0)
            A = 0.0
            for k, y in w.items():
                tk = o.get("ydt", "ydt_ing") if k == "ydt" else k
                n = min(netler.get(k, 0), t[tk]["soru"])
                A += y / 100 * (50 + 10 * (n - t[tk]["sonSinif"]["ort"]) / t[tk]["sonSinif"]["ss"])
            noktalar.append((A, o["puan"][pt]))
        if len(noktalar) < 2:
            continue
        n = len(noktalar); mx = sum(a for a, _ in noktalar) / n; my = sum(b for _, b in noktalar) / n
        sxx = sum((a - mx) ** 2 for a, _ in noktalar)
        assert sxx > 1, f"{pt}: örnekler birbirine çok yakın"
        a = sum((x - mx) * (y - my) for x, y in noktalar) / sxx; b = my - a * mx
        art = max(abs(a * x + b - y) for x, y in noktalar)
        print(f"ölçek {pt}: a={a:.5f} b={b:.4f} örnek={n} en büyük artık={art:.4f}")
        assert art < 0.05, f"{pt}: doğrusal dönüşüm örneklere uymuyor (artık {art:.3f}); netler ya da puanlar yanlış girilmiş olabilir"
        out[pt] = dict(a=a, b=b, ornek=n, artik=round(art, 4))
    return out


PAY = 3  # ortalama puanın payı: dilim ortası yaklaşımı ve "puanı hesaplanamayanlar 0 net" varsayımı için ±3 puan
YDT = ["ydt_alm", "ydt_ara", "ydt_fra", "ydt_ing", "ydt_rus"]


def tahmini_olcek(yuzde, t, sinav):
    """Gerçek sonuç belgesi yokken 100-500 dönüşümünü yalnız resmî sayılardan kestirir (kılavuz 3.10.1: dönüşüm doğrusal).

    İki dayanak:
      1) Tam puan: her puan türünde 500 alan aday var (s.12 tablosu); bütün testleri tam yapan adayın ağırlıklı puanı 500'e karşılık gelir.
      2) Ortalama: P = a·A + b doğrusal olduğundan puanı hesaplanan adayların ortalama puanı = a·(ortalama A) + b.
         Ortalama puan s.12 yığınsal dağılımından (20 puanlık dilimlerin ortası) bulunur. Ortalama A, s.3'teki tüm aday test
         ortalamalarından; puanı hesaplanamayan (iki testte de 0,5 net altı) adaylar 0 net varsayımıyla çıkarılarak bulunur.
    Bilinmeyen tek şey AYT/YDT adaylarının TYT ortalamasıdır: tüm adayların ortalaması (alt sınır) ile TYT'nin en iyi N adayının
    ortalaması (üst sınır) arasında kalır. Tahmin bu aralığın ortası; uçlar "aralik" olarak verilir ve arayüz sonucu aralıkla gösterir."""
    G = "sonSinif"
    sp = lambda k, n: 50 + 10 * (n - t[k][G]["ort"]) / t[k][G]["ss"]

    def ortP(pt):
        d = sinav[pt]; prev = 0; top = 0
        for x, c in d:
            top += (x + (0 if x == 500 else 10)) * (c - prev); prev = c
        return top / d[-1][1], d[-1][1]

    def ustOrt(pt, k):
        d = sinav[pt]; prev = 0; top = 0; n = 0
        for x, c in d:
            m = c - prev; prev = c; al = min(m, k - n)
            if al <= 0:
                break
            top += (x + (0 if x == 500 else 10)) * al; n += al
        return top / n

    def ortalama(keys, w, nex_sifir, N, Nc, dil=None):
        """Puanı hesaplanan adayların ortalama ağırlıklı katkısı (keys testleri)."""
        tum = sum(w[k] / 100 * (sp(k, t[k]["tum"]["ort"]) if k != "ydt" else dil[0]) for k in keys)
        sifir = sum(w[k] / 100 * (sp(k, 0) if k != "ydt" else dil[1]) for k in keys)
        return (N * tum - (N - Nc) * sifir) / Nc

    out = {}
    # TYT
    wT = yuzde["TYT"]; N = t["tyt_tr"]["aday"]; mP, Nc = ortP("TYT")
    mA = ortalama(TYT4, wT, True, N, Nc)
    Af = sum(wT[k] / 100 * sp(k, t[k]["soru"]) for k in TYT4)
    aT = (500 - mP) / (Af - mA); bT = 500 - aT * Af
    # TYT'de belirsizlik: ortalama puan ±PAY alınarak aralık
    ab_T = [[(500 - m) / (Af - mA), 500 - (500 - m) / (Af - mA) * Af] for m in (mP - PAY, mP + PAY)]
    out["TYT"] = dict(a=aT, b=bT, aralik=ab_T, dayanak=dict(ortalamaPuan=round(mP, 2), ortalamaA=round(mA, 3), tamA=round(Af, 3)))
    tyt_tum = mA  # puanı hesaplanan tüm TYT adaylarının ortalama A-TYT'si
    for pt in ("SAY", "EA", "SÖZ", "DİL"):
        w = yuzde[pt]; mP, Nc = ortP(pt)
        diger = [k for k in w if k not in TYT4]
        if pt == "DİL":
            Ny = sum(t[k]["aday"] for k in YDT)
            dil_tum = sum(t[k]["aday"] * sp(k, t[k]["tum"]["ort"]) for k in YDT) / Ny
            dil_sifir = sum(t[k]["aday"] * sp(k, 0) for k in YDT) / Ny
            diger_ort = ortalama(diger, w, True, Ny, Nc, dil=(dil_tum, dil_sifir))
            Af_dig = w["ydt"] / 100 * sum(t[k]["aday"] * sp(k, t[k]["soru"]) for k in YDT) / Ny  # dillerin aday ağırlıklı ortalaması
        else:
            N = t["ayt_edb"]["aday"]; dil_sifir = 0
            diger_ort = ortalama(diger, w, True, N, Nc)
            Af_dig = sum(w[k] / 100 * sp(k, t[k]["soru"]) for k in diger)
        pay = sum(w[k] for k in TYT4) / 100
        alt = pay * tyt_tum
        ust = pay * (ustOrt("TYT", Nc) - bT) / aT
        Af = sum(w[k] / 100 * sp(k, t[k]["soru"]) for k in TYT4) + Af_dig
        A0 = sum(w[k] / 100 * sp(k, 0) for k in TYT4) + sum(w[k] / 100 * (sp(k, 0) if k != "ydt" else dil_sifir) for k in diger)

        def ab(tyt, m=mP):
            a = (500 - m) / (Af - (tyt + diger_ort)); return [a, 500 - a * Af]
        # Üçüncü dayanak (sınama): hiç neti olmayan adayın puanı en küçük puan olan 100'e yakın olmalı; TYT'de bu 111,7 çıkıyor
        # ve s.12'de 120 altında yalnız 20 aday var. Aralıktaki TYT payı değerlerinden bu sınamayı geçen (100 ≤ P(0) ≤ 125) olanlar alınır.
        adaylar = [alt + (ust - alt) * i / 40 for i in range(41)]
        gecen = [x for x in adaylar if 100 <= ab(x)[0] * A0 + ab(x)[1] <= 125]
        if not gecen:
            print(f"tahmini ölçek {pt}: üç dayanak tutarlı değil (P(0) {ab(alt)[0] * A0 + ab(alt)[1]:.1f}…{ab(ust)[0] * A0 + ab(ust)[1]:.1f}); bu puan türü kapalı kalır")
            continue
        lo, hi = min(gecen), max(gecen); orta = (lo + hi) / 2
        out[pt] = dict(a=ab(orta)[0], b=ab(orta)[1], aralik=[ab(hi, mP - PAY), ab(lo, mP + PAY)],
                       dayanak=dict(ortalamaPuan=round(mP, 2), tytPayAralik=[round(alt, 3), round(ust, 3)], tytPaySecilen=[round(lo, 3), round(hi, 3)],
                                    tamA=round(Af, 3), sifirPuan=round(ab(orta)[0] * A0 + ab(orta)[1], 1)))
    return out


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    d = fitz.open(SB)
    t = testler(hucreler(d[2]))
    assert len(t) == len(TESTLER), sorted(set(TESTLER.values()) - t.keys())
    bolumler = []
    for sayfa, ad, keys in BOLUMLER:
        k = kitapcik(d[sayfa])
        gecerli = sum(t[x]["soru"] for x in keys)
        assert 0 <= k - gecerli <= 3, (ad, k, gecerli)
        bolumler.append(dict(ad=ad, kitapcik=k, gecerli=gecerli, iptal=k - gecerli, testler=keys))
    sinav, yer = dagilim(hucreler(d[11])), dagilim(hucreler(d[12]))
    out = dict(
        kaynak=f"ÖSYM, {HESAP_YILI}-YKS Sayısal Bilgiler ({SB_TARIHI})",
        yil=HESAP_YILI, testler=t, bolumler=bolumler, sinavDagilim=sinav, yerlestirmeDagilim=yer,
        agirlik=None, standartGrup="sonSinif",
    )
    if KILAVUZ.exists():
        y = agirlik_yuzde()
        out["agirlikYuzde"] = y
        out["agirlikKaynak"] = f"ÖSYM {HESAP_YILI}-YKS Kılavuzu, Tablo 1C ve 1E (s.47-48); yöntem 3.10.1 (s.29)"
        ol = olcek(y, t)
        tah = tahmini_olcek(y, t, sinav)
        for pt, o in tah.items():
            if pt not in ol:  # gerçek belgeyle ölçeklenen türler her zaman önce gelir
                ol[pt] = dict(o, yontem="tahmin")
                print(f"tahmini ölçek {pt}: a={o['a']:.4f} b={o['b']:.2f} aralık a {o['aralik'][0][0]:.4f}–{o['aralik'][1][0]:.4f}")
        if ol:
            # ham puan = b + Σ a·(w/100)·SP  →  hesap.ts biçimi: sabit + Σ katsayı × standart puan
            out["agirlik"] = {pt: dict(sabit=o["b"], katsayi={k: o["a"] * v / 100 for k, v in y[pt].items()}) for pt, o in ol.items()}
            # Aralığın iki ucu da aynı biçimde: arayüz sonucu "≈ X (alt–üst)" gösterir
            out["agirlikAralik"] = {pt: [dict(sabit=b, katsayi={k: a * v / 100 for k, v in y[pt].items()}) for a, b in o["aralik"]]
                                    for pt, o in ol.items() if "aralik" in o}
            out["olcek"] = ol
        print("ağırlıklar:", y)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print("testler", len(t), "| sınav dağılımı satır", len(sinav["TYT"]), "| yerleştirme", len(yer["TYT"]))
    print("iptal:", {b["ad"]: b["iptal"] for b in bolumler if b["iptal"]})
    print("TYT 300+:", dict(sinav["TYT"])[300], "SAY 400+:", dict(sinav["SAY"])[400])


if __name__ == "__main__":
    main()
