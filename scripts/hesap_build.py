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
SB = ROOT / "data/raw/sb/yks2026_sayisal_bilgiler.pdf"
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
            if len(vals) == 6:
                vals = [vals[1], vals[2], vals[4], vals[5]]
            elif len(vals) == 4:
                vals = [vals[0], vals[1], vals[2], vals[3]]
            else:
                raise SystemExit(f"{ad}: beklenmeyen hücre sayısı {vals}")
            o1, s1, o2, s2 = map(sayi, vals)
            assert 0 < s1 and 0 < s2, ad
            out[TESTLER[ad]] = dict(ad=ad, soru=int(c[i + 1]), sonSinif=dict(ort=o1, ss=s1), tum=dict(ort=o2, ss=s2))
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
        kaynak="ÖSYM, 2026-YKS Sayısal Bilgiler (21.07.2026)",
        yil=2026, testler=t, bolumler=bolumler, sinavDagilim=sinav, yerlestirmeDagilim=yer,
        agirlik=None,  # ÖSYM 2026-YKS Kılavuzu gelince doldurulur
    )
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print("testler", len(t), "| sınav dağılımı satır", len(sinav["TYT"]), "| yerleştirme", len(yer["TYT"]))
    print("iptal:", {b["ad"]: b["iptal"] for b in bolumler if b["iptal"]})
    print("TYT 300+:", dict(sinav["TYT"])[300], "SAY 400+:", dict(sinav["SAY"])[400])


if __name__ == "__main__":
    main()
