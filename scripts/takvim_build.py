"""2027-YKS takvimini ÖSYM sınav takvimi sayfasından okuyup src/lib/takvim2027.json üretir.

Girdi: data/raw/osym_sinav_takvimi_20261224.htm (https://www.osym.gov.tr/TR,8797/takvim.html; koordinatör 24.12.2026'da kaydetti).
Sayfada her oturum üç ayrı gösterimde geçer:
  (L) olay listesi: etiket, "Başvuru Tarihi:" b0 b1 / "Geç Başvuru Tarihi:" g0 g1 / "Sınav Tarihi:" s / "Sonuç Tarihi:" r
  (A) tablo: etiket, -, b0, b1, g0, g1, s, -, r
  (B) tablo: etiket, s, b0, b1, g0, g1, r
Üçü de tam bir kez bulunmalı ve aynı olmalı; değilse betik durur (değer uydurulmaz).
Çalıştırma: py -3 -I scripts/takvim_build.py
"""
from __future__ import annotations

import hashlib
import html
import json
import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
KOK = Path(__file__).resolve().parent.parent
HAM = KOK / "data" / "raw" / "osym_sinav_takvimi_20261224.htm"
CIKTI = KOK / "src" / "lib" / "takvim2027.json"
OTURUMLAR = [("TYT", "2027-YKS 1. Oturum (TYT)"), ("AYT", "2027-YKS 2. Oturum (AYT)"), ("YDT", "2027-YKS 3. Oturum (YDT)")]
G = r"\d\d\.\d\d\.\d{4}"
GS = G + r" \d\d:\d\d"


def dur(m: str) -> None:
    sys.exit(f"HATA: {m}")


def iso(x: str) -> str:
    """'16.03.2027 10:00' → '2027-03-16T10:00', '19.06.2027' → '2027-06-19'"""
    g = f"{x[6:10]}-{x[3:5]}-{x[0:2]}"
    return g + ("T" + x[11:16] if len(x) > 10 else "")


def hucreler() -> list[str]:
    s = HAM.read_text(encoding="utf-8")
    s = re.sub(r"(?is)<(script|style)\b.*?</\1>", " ", s)
    h = [re.sub(r"\s+", " ", html.unescape(x)).strip() for x in re.sub(r"<[^>]+>", "\n", s).splitlines()]
    return [x for x in h if x]


def uy(x: list[str], desen: list[str]) -> bool:
    return len(x) == len(desen) and all(re.fullmatch(d, v) for d, v in zip(desen, x))


def main() -> None:
    h = hucreler()
    oturumlar = []
    for ad, etiket in OTURUMLAR:
        L: dict[str, list[tuple]] = {"b": [], "g": [], "s": [], "r": []}
        A, B = [], []
        for i, x in enumerate(h):
            if x != etiket:
                continue
            n = h[i + 1:i + 10]
            if n[:1] == ["Başvuru Tarihi:"] and uy(n[1:3], [G, G]):
                L["b"].append(tuple(n[1:3]))
            elif n[:1] == ["Geç Başvuru Tarihi:"] and uy(n[1:3], [GS, GS]):
                L["g"].append(tuple(n[1:3]))
            elif n[:1] == ["Sınav Tarihi:"] and uy(n[1:2], [G]):
                L["s"].append(n[1])
            elif n[:1] == ["Sonuç Tarihi:"] and uy(n[1:2], [G]):
                L["r"].append(n[1])
            elif uy(n[:8], ["-", G, G, GS, GS, G, "-", G]):
                A.append((n[5], (n[1], n[2]), (n[3], n[4]), n[7]))
            elif uy(n[:6], [G, G, G, GS, GS, G]):
                B.append((n[0], (n[1], n[2]), (n[3], n[4]), n[5]))
        if any(len(v) != 1 for v in L.values()) or len(A) != 1 or len(B) != 1:
            dur(f"{etiket}: liste {L}, tablo A {A}, tablo B {B}")
        liste = (L["s"][0], L["b"][0], L["g"][0], L["r"][0])
        if not (liste == A[0] == B[0]):
            dur(f"{etiket}: gösterimler farklı: {liste} / {A[0]} / {B[0]}")
        s, b, g, r = liste
        oturumlar.append({"ad": ad, "etiket": etiket, "sinav": iso(s), "basvuru": [iso(b[0]), iso(b[1])], "gecBasvuru": [iso(g[0]), iso(g[1])], "sonuc": iso(r)})
    for alan in ("basvuru", "gecBasvuru", "sonuc"):
        if len({json.dumps(o[alan]) for o in oturumlar}) != 1:
            dur(f"oturumlar arasında {alan} farklı")
    o = oturumlar[0]
    veri = {
        "kaynak": "https://www.osym.gov.tr/TR,8797/takvim.html",
        "dosya": HAM.name,
        "sha256": hashlib.sha256(HAM.read_bytes()).hexdigest(),
        "okundu": "2026-12-24",
        "basvuru": o["basvuru"], "gecBasvuru": o["gecBasvuru"], "sonuc": o["sonuc"],
        "oturumlar": [{"ad": x["ad"], "etiket": x["etiket"], "sinav": x["sinav"]} for x in oturumlar],
    }
    CIKTI.write_text(json.dumps(veri, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(json.dumps(veri, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
