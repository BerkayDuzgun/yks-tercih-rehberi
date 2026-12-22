// Süzgeç ve sayım mantığı: node --import ./tests/ts-yukle.mjs --test tests/suzgec.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { barajGizli, kurallar, ozetSay, rakam } from "../src/lib/suzgec.ts";
import { sade } from "../src/lib/data.ts";

let n = 0;
const P = (ad, sehir, ek = {}) => ({ kod: String(100000000 + ++n), ad, uni: `${sehir} Üniversitesi`, sehir, fak: "Fakülte", tur: "Devlet", pt: "SAY", ucret: null, dil: null, sure: 4,
  kosul: [], yillar: [], son: { yil: 2026, kont: 10, yer: 10, min: 400, max: 450, sira: null }, sira: 100000, baraj: null, yeni: false, ...ek,
  ara: sade(`${ad} ${sehir} Üniversitesi ${sehir} Fakülte`) });
const BOS = { q: "", tur: [], ucret: [], dil: [], sure: [], sehir: [], haric: [], aralik: "tumu", enAz: "", enCok: "", dol: "goster" };
const suz = (veri, f, sira = null) => { const k = kurallar({ ...BOS, ...f }, sira, veri); return veri.filter((p) => k.every((x) => x.test(p))); };

const VERI = [
  P("Tıp", "İstanbul"), P("Hukuk", "İstanbul"), P("Tıp", "Ankara"), P("Hukuk", "Iğdır"), P("Fizik", "İzmir"), P("Fizik", "Isparta"),
];

test("şehir hariç: tek şehir, birden çok şehir, büyük İ/I ile şehir adları", () => {
  assert.deepEqual(suz(VERI, { haric: ["İstanbul"] }).map((p) => p.sehir), ["Ankara", "Iğdır", "İzmir", "Isparta"]);
  assert.deepEqual(suz(VERI, { haric: ["İstanbul", "Iğdır", "Isparta"] }).map((p) => p.sehir), ["Ankara", "İzmir"]);
  // Tam ad eşleşmesi: "Istanbul" (noktasız I) adresten bozuk gelirse hiçbir şeyi dışlamaz, sessizce yanlış şehri de dışlamaz
  assert.equal(suz(VERI, { haric: ["Istanbul"] }).length, VERI.length);
  assert.deepEqual(suz(VERI, { haric: ["İzmir"] }).map((p) => p.sehir).includes("Isparta"), true, "İzmir hariç Isparta'yı etkilemez");
});

test("şehir hariç diğer süzgeçlerle birlikte; tüm şehirler hariçse sonuç boş", () => {
  assert.deepEqual(suz(VERI, { haric: ["İstanbul"], q: "tıp" }).map((p) => p.sehir), ["Ankara"]);
  assert.deepEqual(suz(VERI, { sehir: ["İstanbul", "Ankara"], haric: ["İstanbul"] }).map((p) => p.sehir), ["Ankara"]);
  assert.equal(suz(VERI, { haric: [...new Set(VERI.map((p) => p.sehir))] }).length, 0);
  const k = kurallar({ ...BOS, haric: ["İstanbul"] }, null, VERI).find((x) => x.id === "haric");
  assert.deepEqual(k.kaldir, { haric: [] }, "çip tek dokunuşla kaldırır");
});

test("özet toplamı tutar: güvenli + hedef + iddialı + baraj dışı + sırası olmayan", () => {
  const v = [
    P("A", "Ankara", { sira: 50000 }),                      // 50000/40000 = 1,25 → güvenli
    P("B", "Ankara", { sira: 40000 }),                      // 1,0 → hedef
    P("C", "Ankara", { sira: 20000 }),                      // 0,5 → iddialı
    P("D", "Ankara", { sira: 90000, baraj: 30000 }),        // 40000 > 30000 → baraj dışı (sırası olsa da)
    P("E", "Ankara", { sira: null }),                       // sırası yok
    P("F", "Ankara", { sira: null, baraj: 300000 }),        // baraj geçiliyor ama sıra yok
  ];
  const o = ozetSay(v, 40000);
  assert.deepEqual(o, { toplam: 6, guvenli: 1, hedef: 1, surpriz: 1, baraj: 1, sirasiz: 2 });
  assert.equal(o.guvenli + o.hedef + o.surpriz + o.baraj + o.sirasiz, o.toplam);
  assert.deepEqual(ozetSay(v, null), { toplam: 6, guvenli: 0, hedef: 0, surpriz: 0, baraj: 0, sirasiz: 0 }, "sıra yoksa yalnız toplam");
  assert.deepEqual(ozetSay([], 40000), { toplam: 0, guvenli: 0, hedef: 0, surpriz: 0, baraj: 0, sirasiz: 0 });
});

test("özet sınırları: tam %115 güvenli, tam %95 hedef, baraj eşitliği geçer", () => {
  const v = [P("G", "Ankara", { sira: 115000 }), P("H", "Ankara", { sira: 95000 }), P("I", "Ankara", { sira: 94999 }), P("J", "Ankara", { sira: 1, baraj: 100000 })];
  const o = ozetSay(v, 100000);
  assert.deepEqual([o.guvenli, o.hedef, o.surpriz, o.baraj], [1, 1, 2, 0], "sıra = baraj: barajın içinde");
  assert.equal(ozetSay(v, 100001).baraj, 1, "bir sıra geride: baraj dışı");
});

test("baraj yüzünden gizlenen programlar: yalnızca 'Bana uygun'da, diğer süzgeçlerle birlikte", () => {
  const v = [P("Bilgisayar Mühendisliği", "Ankara", { sira: 250000, baraj: 300000 }), P("Makine Mühendisliği", "İstanbul", { sira: 280000, baraj: 300000 }),
    P("Tıp", "Ankara", { sira: 20000, baraj: 50000 }), P("Fizik", "Ankara", { sira: 400000 })];
  const f = { ...BOS, aralik: "akilli", haric: ["İstanbul"] };
  const g = barajGizli(v, kurallar(f, 380000, v), 380000, "akilli");
  assert.deepEqual(g, { n: 2, barajlar: [50000, 300000] }, "İstanbul hariç: Makine sayılmaz");
  assert.equal(barajGizli(v, kurallar({ ...f, aralik: "tumu" }, 380000, v), 380000, "tumu"), null, "Tümü'nde gizlenen yok");
  assert.equal(barajGizli(v, kurallar(f, 40000, v), 40000, "akilli"), null, "barajların içinde");
  assert.equal(barajGizli(v, [], null, "akilli"), null, "sıra yok");
});

test("rakam: noktalı, boşluklu, sıfır ve aşırı uzun girişler", () => {
  assert.equal(rakam("85.000"), 85000);
  assert.equal(rakam(" 1 200 "), 1200);
  assert.equal(rakam("0"), null);
  assert.equal(rakam(""), null);
  assert.equal(rakam("123456789"), 1234567, "en çok 7 hane");
});
