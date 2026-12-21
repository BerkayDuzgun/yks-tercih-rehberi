// Hesap motoru birim testleri: node --test tests/hesap.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { agirlikliStandart, hamAraligi, siraAraligi, netDegerleri, ptAgirliklari, standartPuan, bolumleriKur, bolumTasiyor, hamPuan, hedefeNet, kitapcikNeti, net, obp, obpKatkisi, puandanSira, siradanPuan, standartGrubu, yerlestirmePuani } from "../src/lib/hesap.ts";

const H = JSON.parse(readFileSync(new URL("../public/data/hesap.json", import.meta.url), "utf8"));
const Y = H.yerlestirmeDagilim, S = H.sinavDagilim;

test("net = doğru − yanlış/4, geçersiz girişte null", () => {
  assert.equal(net(30, 8, 40), 28);
  assert.equal(net(0, 0, 40), 0);
  assert.equal(net(39, 1, 40), 38.75);
  assert.equal(net(30, 11, 40), null); // soru sayısını aşıyor
  assert.equal(net(-1, 0, 40), null);
});

test("OBP ve katkısı (kılavuz s.15)", () => {
  assert.equal(obp(85), 425);
  assert.equal(obp(49), null);
  assert.equal(obp(101), null);
  assert.equal(obpKatkisi(425), 51);
  assert.equal(obpKatkisi(425, true), 25.5);
  assert.equal(yerlestirmePuani(400, 85), 451);
  assert.equal(yerlestirmePuani(400, 85, true), 425.5);
  assert.equal(yerlestirmePuani(400, null), 400);
});

test("kaynak tablodaki noktalar birebir: dilim sınırında sıra = tablodaki sayı", () => {
  for (const [pt, d] of Object.entries(Y)) for (const [p, n] of d) {
    const s = puandanSira(d, p);
    assert.equal(s.tahmin, n, `${pt} ${p}`); assert.equal(s.alt, n); assert.equal(s.ust, n); assert.equal(s.kesin, true);
  }
  // Elle seçilmiş üç nokta (hesap.json'dan; ÖSYM 2026-YKS Sayısal Bilgiler s.13)
  assert.equal(puandanSira(Y.SAY, 450).tahmin, 63669);
  assert.equal(puandanSira(Y.TYT, 350).tahmin, 412011);
  assert.equal(puandanSira(Y.EA, 510).tahmin, 394);
  assert.equal(puandanSira(S.SAY, 400).tahmin, 58728);
});

test("dilim içi: aralık iki komşu eşiğin arasında, tahmin aralığın içinde, puan arttıkça sıra iyileşir", () => {
  for (const [pt, d] of Object.entries(Y)) for (let i = 0; i < d.length - 1; i++) {
    const [p1, n1] = d[i], [p2, n2] = d[i + 1], orta = (p1 + p2) / 2;
    const s = puandanSira(d, orta);
    assert.ok(s.alt >= n1 && s.ust <= n2, `${pt} ${orta}`);
    assert.ok(s.alt <= s.tahmin && s.tahmin <= s.ust);
    assert.ok(puandanSira(d, orta + 1).tahmin <= s.tahmin);
  }
});

test("tablo dışı puanlar", () => {
  const ust = puandanSira(Y.SAY, 560);
  assert.equal(ust.disarida, "ustte"); assert.equal(ust.ust, 154); assert.equal(ust.alt, 1);
  assert.equal(puandanSira(Y.SAY, 100).disarida, "altta");
  assert.equal(puandanSira(Y.SAY, Number.NaN), null);
});

test("sıradan puana ters dönüşüm eşiklerde tabloyla aynı ve puandanSira ile tutarlı", () => {
  assert.equal(siradanPuan(Y.SAY, 63669), 450);
  const p = siradanPuan(Y.SAY, 85000);
  assert.ok(p < 430 && p > 410);
  const s = puandanSira(Y.SAY, p);
  assert.ok(s.alt <= 85000 * 1.01 && s.ust >= 85000 * 0.99);
});

test("ağırlık yokken net → puan pasif; örnek ağırlıkla ters hesap hedefi tutturur", () => {
  assert.equal(hamPuan({ tyt_mat: 20 }, H.testler, H.agirlik?.SAY ?? null), H.agirlik ? hamPuan({ tyt_mat: 20 }, H.testler, H.agirlik.SAY) : null);
  // Yalnızca motorun matematiğini sınayan YAPAY ağırlık (arayüzde kullanılmaz, resmî değil)
  const a = { sabit: 100, katsayi: { tyt_mat: 1, ayt_mat: 2, ayt_fiz: 1 } };
  const netler = { tyt_mat: 20, ayt_mat: 15, ayt_fiz: 5 };
  const simdi = hamPuan(netler, H.testler, a);
  const oneriler = hedefeNet(netler, simdi + 25, H.testler, a);
  assert.ok(oneriler.length >= 2);
  for (const o of oneriler) {
    assert.ok(o.yeniPuan >= simdi + 25 - 1e-9);
    for (const [k, v] of Object.entries(o.artis)) assert.ok(netler[k] + v <= H.testler[k].soru);
  }
  assert.deepEqual(hedefeNet(netler, simdi - 1, H.testler, a)[0].artis, {});
});

test("standartGrup: alan yoksa sonSinif, 'tum' yazılırsa tum", () => {
  assert.equal(standartGrubu(null), "sonSinif");
  assert.equal(standartGrubu({}), "sonSinif");
  assert.equal(standartGrubu({ standartGrup: "tum" }), "tum");
  assert.equal(standartGrubu({ standartGrup: "baska" }), "sonSinif");
  assert.equal(standartGrubu(H), H.standartGrup === "tum" ? "tum" : "sonSinif");
});

// Resmî ağırlıklar hesap.json'a eklenince çalışır: gerçek bir programın tabanına ters hesap tutarlı olmalı
test("ters hesap gerçek kayıtta tutarlı (resmî ağırlık gelince)", { skip: !H.agirlik?.SAY && "agirlik henüz null" }, () => {
  const satir = JSON.parse(readFileSync(new URL("../public/data/say.json", import.meta.url), "utf8")).find((x) => x[0] === "102410198");
  const taban = satir[8][0][3]; // 2026 en küçük puan (yerleştirme puanı)
  const a = H.agirlik.SAY, g = standartGrubu(H);
  const netler = Object.fromEntries(Object.keys(a.katsayi).map((k) => [k, Math.floor(H.testler[k].soru * 0.4)]));
  const diploma = 80, katki = obpKatkisi(obp(diploma), false);
  const oneriler = hedefeNet(netler, taban - katki, H.testler, a, g);
  assert.ok(oneriler.length > 0, "en az bir öneri");
  for (const o of oneriler) {
    const yeni = Object.fromEntries(Object.entries(netler).map(([k, x]) => [k, x + (o.artis[k] ?? 0)]));
    assert.ok(yerlestirmePuani(hamPuan(yeni, H.testler, a, g), diploma, false) >= taban - 1e-9);
  }
});

test("iptal edilen soru: giriş kitapçığa göre, net geçerli soruyla sınırlı (AYT Mat 40 / 39)", () => {
  const b = bolumleriKur(H), mat = b.find((x) => x.testler.includes("ayt_mat"));
  assert.equal(mat.kitapcik, 40); assert.equal(mat.gecerli, 39); assert.equal(mat.iptal, 1);
  assert.equal(H.testler.ayt_mat.soru, 39);
  assert.deepEqual(kitapcikNeti(40, 0, 39, 1), { net: 39, sinirli: true });
  assert.deepEqual(kitapcikNeti(38, 2, 39, 1), { net: 37.5, sinirli: false });
  assert.equal(kitapcikNeti(40, 1, 39, 1), null); // 41 > 40
  assert.equal(bolumTasiyor(mat, { ayt_mat: [36, 4] }), false);
  assert.equal(bolumTasiyor(mat, { ayt_mat: [37, 4] }), true);
  // Çok testli kitapçık: toplam 40'ı geçemez
  const edb = b.find((x) => x.testler.includes("ayt_edb"));
  assert.equal(bolumTasiyor(edb, { ayt_edb: [24, 0], ayt_tar1: [10, 0], ayt_cog1: [6, 0] }), false);
  assert.equal(bolumTasiyor(edb, { ayt_edb: [24, 0], ayt_tar1: [10, 0], ayt_cog1: [6, 1] }), true);
  // YDT bölümlerde yok: kendi testiyle eklenir
  assert.ok(b.some((x) => x.testler.length === 1 && x.testler[0] === "ydt_ing" && x.kitapcik === 80));
  assert.equal(new Set(b.flatMap((x) => x.testler)).size, Object.keys(H.testler).length);
});

test("kılavuz ağırlıkları (Tablo 1C/1E): her puan türünde toplam %100, A-PT ve 1 netin değeri", () => {
  for (const [pt, a] of Object.entries(H.agirlikYuzde)) assert.ok(Math.abs(Object.values(a).reduce((s, x) => s + x, 0) - 100) < 1e-9, pt);
  const w = ptAgirliklari(H, "SAY");
  // Her test ortalamada: her SP = 50 → A-PT = 50
  const ort = Object.fromEntries(Object.keys(w).map((k) => [k, H.testler[k].sonSinif.ort]));
  assert.ok(Math.abs(agirlikliStandart(ort, H.testler, w) - 50) < 1e-9);
  // Tek testte +1 net: A-PT artışı = netDegerleri'ndeki etki
  const d = netDegerleri(H.testler, w);
  assert.equal(d.length, 8);
  for (let i = 1; i < d.length; i++) assert.ok(d[i - 1].etki >= d[i].etki);
  const art = agirlikliStandart({ ...ort, ayt_mat: ort.ayt_mat + 1 }, H.testler, w) - 50;
  assert.ok(Math.abs(art - d.find((x) => x.test === "ayt_mat").etki) < 1e-9);
  assert.ok(Math.abs(standartPuan(ort.ayt_mat + 1, H.testler.ayt_mat) - 50 - 10 / H.testler.ayt_mat.sonSinif.ss) < 1e-9);
  // DİL: "ydt" seçilen dile çevrilir
  assert.ok("ydt_alm" in ptAgirliklari(H, "DİL", "ydt_alm") && !("ydt" in ptAgirliklari(H, "DİL", "ydt_alm")));
  assert.equal(agirlikliStandart({}, H.testler, null), null);
  assert.equal(H.standartGrup ?? "sonSinif", "sonSinif");
});

test("tahmini ölçek: koordinatör örneği, aralık ve tam net", { skip: !H.agirlikAralik?.SAY && "ölçek aralığı yok" }, () => {
  const n = { tyt_tr: 30, tyt_sos: 12, tyt_mat: 25, tyt_fen: 10, ayt_mat: 20, ayt_fiz: 6, ayt_kim: 6, ayt_biy: 6, ayt_edb: 15, ayt_tar1: 6, ayt_cog1: 4 };
  const bekle = { TYT: [362.1, 360.5, 363.8], SAY: [324.7, 320.5, 328.8], EA: [343.9, 340.8, 346.8] };
  for (const [pt, [o, a, u]] of Object.entries(bekle)) {
    const r = hamAraligi(n, H.testler, H.agirlikAralik[pt], H.standartGrup);
    assert.equal(Math.round(hamPuan(n, H.testler, H.agirlik[pt], H.standartGrup) * 10) / 10, o, pt);
    assert.deepEqual(r.map((x) => Math.round(x * 10) / 10), [a, u], pt);
    const tam = Object.fromEntries(Object.keys(H.agirlik[pt].katsayi).map((k) => [k, H.testler[k].soru]));
    assert.ok(Math.abs(hamPuan(tam, H.testler, H.agirlik[pt], H.standartGrup) - 500) < 0.5, pt + " tam net 500");
  }
  // sıra aralığı orta tahmini ve iki ucun sıralarını kapsar
  const r = hamAraligi(n, H.testler, H.agirlikAralik.SAY, H.standartGrup), o = hamPuan(n, H.testler, H.agirlik.SAY, H.standartGrup);
  const s = siraAraligi(S.SAY, o, r);
  for (const p of [o, ...r]) { const x = puandanSira(S.SAY, p); assert.ok(s.alt <= x.alt && s.ust >= x.ust); }
  assert.ok(s.alt <= s.tahmin && s.tahmin <= s.ust && !s.kesin);
  assert.equal(hamAraligi(n, H.testler, null), null);
});
