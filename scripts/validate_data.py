"""İşlenmiş YKS verisini doğrular; hata varsa 1 ile çıkar."""
import collections
import json
import pathlib
import random
import re
import sys

from parse_and_build import PROVINCES, ek_farki, guide, same_name, scores

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")
errors = []


def check(ok, msg):
    print("GEÇTİ" if ok else "KALDI", msg)
    if not ok:
        errors.append(msg)


# Yıllar elle yazılmaz: parse_and_build.py'nin ürettiği src/lib/yillar.json (Y = puan yılı, Y1 = sıra yılı, Y2)
yil = json.loads((ROOT / "src/lib/yillar.json").read_text("utf-8"))
Y = yil["puanYili"]; Y1, Y2 = Y - 1, Y - 2
raw = (ROOT / "data/processed/programlar.json").read_bytes().decode("utf-8", errors="strict")
rows = json.loads(raw, parse_constant=lambda c: errors.append(f"geçersiz sayı {c}"))
check(len(rows) >= 18000, f"kayıt sayısı {len(rows)}")
check(len({r["kod"] for r in rows}) == len(rows), "program kodları tekil")
check(not re.search("\ufffd|Ã.|Ä.|Å.|\u0307", raw) and all(c in raw for c in "ğüşıİöç"), "Türkçe karakterler sağlam")
counts = collections.Counter(r["pt"] for r in rows)
check(set(counts) == {"TYT", "SAY", "EA", "SÖZ", "DİL"}, f"puan türleri {dict(counts)}")
bad = []
for r in rows:
    if not (r["uni"] and r["ad"] and r["fak"] and r["sehir"] and r["sure"] in range(1, 8)):
        bad.append((r["kod"], "boş alan"))
    for y, v in r["yil"].items():
        lo, hi = v["min"], v["max"]
        if (lo is None) != (hi is None) or lo is not None and not 100 <= lo <= hi <= 600:
            bad.append((r["kod"], y, lo, hi))
        if v["kont"] is None or v["kont"] < 0 or v["yer"] is None or (v["yer"] > 0) != (lo is not None):
            bad.append((r["kod"], y, "kontenjan/yerleşen", v))
        if v["sira"] is not None and not 1 <= v["sira"] <= 3_500_000:
            bad.append((r["kod"], y, "sıra", v["sira"]))
check(not bad, f"puan, sıra ve kontenjan aralıkları (sorunlu {len(bad)}) {bad[:5]}")
check(all(r["sehir"] in PROVINCES for r in rows if r["tur"] in ("Devlet", "Vakıf")), "yurt içi şehirler 81 il içinde")
# İki bağımsız ÖSYM dosyası aynı Y1 taban puanını vermeli (Y1 puan tablosu ve Y kılavuzu)
s25, g26 = scores(Y1), guide(Y)
both = [(c, s25[c]["min"], g["puan"]) for c, g in g26.items() if c in s25 and s25[c]["min"] and g["puan"]]
diff = [b for b in both if abs(b[1] - b[2]) > 0.001]
check(len(both) > 15000 and len(diff) <= len(both) * 0.01, f"{Y1} puanı iki kaynakta: {len(both)} karşılaştırma, {len(diff)} fark {diff[:4]}")
check(all(r["sira"] == g26[r["kod"]]["sira"] for r in rows), "başarı sırası kılavuzdaki değerle aynı (her kod)")
check(all(v["sira"] in (None, r["sira"]) for r in rows for y, v in r["yil"].items() if y == str(Y1)), f"yıl kaydındaki {Y1} sırası kılavuzla tutarlı")
# Kılavuz (- - - -) işareti: yeni açılan program. Geçen yıl sırası olamaz, Y1 puan listesinde (neredeyse) bulunmaz.
yeni = [r for r in rows if r["yeni"]]
eski = [r["kod"] for r in yeni if r["kod"] in s25]
print("      yeni açılan", len(yeni), f"| {Y1} puan listesinde de olan", len(eski), eski[:5])
check(800 <= len(yeni) <= 3000 and all(r["sira"] is None for r in yeni) and len(eski) <= 5,
      f"yeni açılan işareti: sayı makul, hiçbirinde {Y1} sırası yok, {Y1} listesiyle çakışma ≤ 5")
cond = json.loads((ROOT / "public/data/kosullar.json").read_text("utf-8"))
miss = sorted({k for r in rows for k in r["kosul"]} - {int(k) for k in cond})
check(len(miss) <= 5 and all(len(v) > 15 for v in cond.values()), f"koşul metni {len(cond)}, metni bulunamayan no: {miss}")
lim = collections.defaultdict(collections.Counter)
for r in rows:
    if r["tur"] in ("Devlet", "Vakıf"):
        for name in ("Tıp", "Hukuk", "Diş Hekimliği", "Eczacılık", "Mimarlık"):
            if re.sub(r" \(.*", "", r["ad"]) == name:
                lim[name][r["baraj"]] += 1
print("      baraj dağılımı", {k: dict(v) for k, v in lim.items()})
check(len(lim) == 5 and all(None not in v for v in lim.values()), "barajlı mesleklerin hepsinde başarı sırası şartı var")
ort = json.loads((ROOT / "public/data/ortak.json").read_text("utf-8"))
yillar_veride = sorted({y[0] for p in (ROOT / "public/data").glob("*.json") if p.name not in ("ortak.json", "kosullar.json", "hesap.json") for r in json.loads(p.read_text("utf-8")) for y in r[8]})
check(yil["puanYili"] == ort["yil"] and yil["siraYili"] == ort["siraYili"] and yil["puanYillari"] == yillar_veride,
      f"src/lib/yillar.json ortak.json ve veriyle aynı ({yil})")
# Yenileme 9 örneklemi: sabit çekirdekli 40 kayıt, her yılın kontenjan/yerleşen/taban/tavanı ham puan tablosuyla alan alan
sc = {Y2: scores(Y2), Y1: s25, Y: scores(Y)}
orn, fark = random.Random(9).sample(rows, 40), []
for r in orn:
    if r["ad"] != " ".join(sc[Y][r["kod"]]["name"].split()):
        fark.append((r["kod"], "ad"))
    for y, v in r["yil"].items():
        o = sc[int(y)].get(r["kod"]) or {}
        fark += [(r["kod"], y, a) for a in ("kont", "yer", "min", "max") if o.get(a) != v[a]]
check(not fark, f"40 kayıtlık örneklem ham puan tablolarıyla aynı (çekirdek 9) {fark[:4]}")
check(all(r["ad"] == " ".join(r["ad"].split()) for r in rows), "program adlarında fazla boşluk yok (ham tablodaki çift boşluk sadeleşir)")
# Bir yıl atlandıysa gerekçesi olmalı: kod o yıl başka puan türünde ya da başka adla başka programa verilmiş
atla = [(r["kod"], y) for r in rows for y in (Y2, Y1) if str(y) not in r["yil"] and r["kod"] in sc[y]
        and sc[y][r["kod"]]["pt"] == r["pt"] and same_name(sc[y][r["kod"]]["name"], r["ad"])]
bosluk = [r["kod"] for r in rows if str(Y2) in r["yil"] and str(Y1) not in r["yil"]]
print(f"      ara yılı boş ({Y}+{Y2} var, {Y1} yok):", len(bosluk), f"| kod {Y1} puan tablosunda yok:", sum(k not in sc[Y1] for k in bosluk),
      f"| {Y1} tablosunda başka adla var (bağlanmadı):", [k for k in bosluk if k in sc[Y1]])
check(not atla, f"ham tabloda aynı ad ve puan türüyle olan yıl atlanmamış {atla[:4]}")
# Mevcut yıl değerleri değişmez: önceden bağlı her (kod, yıl) korunur ve her yıl değeri ham puan tablosuyla birebir aynıdır
onceki = json.loads((ROOT / "data/bagli_yillar.json").read_text("utf-8"))
# bagli_yillar.json yalnız bugünkü veri yıllarıyla karşılaştırılır (yeni yılda eski anahtarlar atlanır, README)
eski_yillar = [y for y in (str(Y1), str(Y2)) if y in onceki]
kayip = [(k, y) for y in eski_yillar for k in onceki[y] if y not in next((r["yil"] for r in [kodla.get(k)] if r), {})] if (kodla := {r["kod"]: r for r in rows}) else []
check(not kayip, f"önceden bağlı yıl kaybolmadı ({sum(len(onceki[y]) for y in eski_yillar)} kayıt-yıl) {kayip[:4]}")
ham_fark = [(r["kod"], y, a) for r in rows for y, v in r["yil"].items() for a in ("kont", "yer", "min", "max")
            if (sc[int(y)].get(r["kod"]) or {}).get(a) != v[a]]
check(not ham_fark, f"tüm yıl değerleri ham puan tablosuyla aynı ({sum(len(r['yil']) for r in rows)} kayıt-yıl) {ham_fark[:4]}")
# Her bağlantının gerekçesi: aynı puan türü ve üniversite; ad Y adıyla aynı, ya kılavuz aynı taban puanını veriyor
# ya da ad bağlı komşu yılınkiyle aynı/yalnız bilinen ek farkı (ikinci geçiş)
g25 = guide(Y1)
def gerekce(r, y):
    o, a = sc[y][r["kod"]], sc[Y][r["kod"]]
    if o["pt"] != a["pt"]:
        return False
    kil = (g26 if y == Y1 else g25).get(r["kod"])
    if same_name(o["name"], a["name"]) or (kil and kil["puan"] is not None and kil["puan"] == o["min"]):
        return True
    return o["uni"] == a["uni"] and any(ek_farki(o["name"], sc[k][r["kod"]]["name"]) for k in (y - 1, y + 1) if str(k) in r["yil"] and r["kod"] in sc.get(k, {}))
gerekcesiz = [(r["kod"], y) for r in rows for y in (Y1, Y2) if str(y) in r["yil"] and not gerekce(r, y)]
check(not gerekcesiz, f"her geçmiş yıl bağlantısının gerekçesi var {gerekcesiz[:4]}")
# Hesaplayıcı verisi: ÖSYM Sayısal Bilgiler (scripts/hesap_build.py)
YARDIMCI = ("ortak.json", "kosullar.json", "hesap.json")
h = json.loads((ROOT / "public/data/hesap.json").read_text("utf-8"))
check(len(h["testler"]) == 20 and all(t["sonSinif"]["ss"] > 0 and 0 <= t["sonSinif"]["ort"] <= t["soru"] for t in h["testler"].values()),
      "hesap.json: 20 testin ortalama/standart sapması geçerli")
check(all(len(v) >= 15 and [x[1] for x in v] == sorted(x[1] for x in v) for k in ("sinavDagilim", "yerlestirmeDagilim") for v in h[k].values()),
      "hesap.json: yığınsal dağılımlar monoton")
check(dict(h["sinavDagilim"]["TYT"])[300] == 417_935 and dict(h["yerlestirmeDagilim"]["SAY"])[450] == 63_669,
      "hesap.json: ÖSYM tablosundan iki nokta birebir")
ay = h.get("agirlikYuzde") or {}
check(sorted(ay) == sorted(["TYT", "SAY", "EA", "SÖZ", "DİL"]) and all(abs(sum(v.values()) - 100) < 1e-9 for v in ay.values())
      and ay["SAY"]["ayt_mat"] == 30 and ay["TYT"]["tyt_tr"] == 33 and ay["SÖZ"]["ayt_fel"] == 9,
      "hesap.json: kılavuz Tablo 1C/1E ağırlıkları (her puan türünde toplam %100)")
check(h.get("agirlik") is None or all(pt in h.get("olcek", {}) for pt in h["agirlik"]),
      "hesap.json: net→puan yalnızca ölçeği (belge ya da sınanmış tahmin) olan puan türlerinde açık")
def _p(ag, nets):
    return ag["sabit"] + sum(w * (50 + 10 * (nets.get(k, 0) - h["testler"][k]["sonSinif"]["ort"]) / h["testler"][k]["sonSinif"]["ss"]) for k, w in ag["katsayi"].items())
if h.get("agirlik"):
    tam = {k: v["soru"] for k, v in h["testler"].items()}
    check(all(abs(_p(ag, tam) - 500) < 0.01 for ag in h["agirlik"].values()), "hesap.json: tam net her açık puan türünde 500 verir")
    check(all(len(h["agirlikAralik"][pt]) == 2 and _p(h["agirlikAralik"][pt][0], {}) <= _p(h["agirlik"][pt], {}) + 1e-6 <= _p(h["agirlikAralik"][pt][1], {}) + 2e-6
              for pt in h["agirlik"] if h["olcek"][pt].get("yontem") == "tahmin"), "hesap.json: tahmini ölçeklerde aralık tahmini kapsıyor")
    check(all(100 <= h["olcek"][pt]["dayanak"].get("sifirPuan", 112) <= 125 for pt in h["agirlik"]), "hesap.json: tahminler üçüncü dayanakla (0 net ≈ en küçük puan) tutarlı")
_hk = re.search(r'HESAP_KAYNAGI = "([^"]+)"', (ROOT / "src/components/Hesaplayici.tsx").read_text("utf-8"))
check(bool(_hk) and _hk.group(1) == h.get("kaynak"), "hesap.json kaynak satırı ile hesap sayfasının ilk ekranındaki kaynak aynı")
bol = {b["ad"]: b for b in h["bolumler"]}
check(len(bol) == 8 and sorted(x for b in bol.values() for x in b["testler"]) == sorted(k for k in h["testler"] if not k.startswith("ydt"))
      and bol["AYT Matematik"]["kitapcik"] == 40 and bol["AYT Matematik"]["iptal"] == 1 and bol["TYT Türkçe"]["iptal"] == 0,
      "hesap.json: kitapçık soru sayıları (AYT Mat 40, 1 iptal) ve test eşlemesi")
n = 0
for p in (ROOT / "public/data").glob("*.json"):
    size = p.stat().st_size
    n += len(json.loads(p.read_text("utf-8"))) if p.name not in YARDIMCI else 0
    if p.name not in YARDIMCI:
        check(all(len(x) == 12 and isinstance(x[11], bool) for x in json.loads(p.read_text("utf-8"))), f"{p.name} satırları 12 alanlı (son alan yeni açılan)")
    check(0 < size < 25_000_000, f"{p.name} {size / 1e6:.2f} MB")
check(n == len(rows), "public toplamı işlenmiş veriyle eşit")
print("SONUÇ:", "BAŞARILI" if not errors else f"{len(errors)} HATA")
sys.exit(bool(errors))
