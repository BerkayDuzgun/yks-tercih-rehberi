// Puan–taban kıyası ve "Önce güvenliler" dizilimi: node --import ./tests/ts-yukle.mjs --test tests/puanKiyas.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { celiskili, dizimDurumu, gecerliPuan, puanFarki } from "../src/lib/puanKiyas.ts";
import { sirala } from "../src/lib/arama.ts";

let n = 0;
const P = (sira, min, ek = {}) => ({ kod: String(200000000 + ++n), ad: `P${n}`, uni: "U", sehir: "Ankara", fak: "F", tur: "Devlet", pt: "SAY", ucret: null, dil: null, sure: 4,
  kosul: [], yillar: [], son: { yil: 2026, kont: 10, yer: 10, min, max: null, sira: null }, sira, baraj: null, yeni: false, ara: "", ...ek });
const A = (puan, sira = 100000) => ({ puan, sira });

test("puanFarki: yüksek, düşük, eşit, ondalık yuvarlama; taban ya da puan yoksa null", () => {
  assert.equal(puanFarki(P(1, 398.54321), A(395.2)), -3.34);
  assert.equal(puanFarki(P(1, 380), A(395.256)), 15.26);
  assert.equal(puanFarki(P(1, 0.1 + 0.2 + 399.7), A(400.01)), 0.01, "kayan nokta: ekrandaki 400,00 ile 400,01");
  assert.equal(puanFarki(P(1, 400), A(400)), 0);
  assert.equal(puanFarki(P(1, null), A(400)), null, "taban yok (ör. kimse yerleşmedi)");
  assert.equal(puanFarki(P(1, 400), null), null, "kesin puan yok");
});

test("gecerliPuan: yalnızca kaydedildiği sırayla birlikte", () => {
  assert.deepEqual(gecerliPuan(A(400, 120000), 120000), A(400, 120000));
  assert.equal(gecerliPuan(A(400, 120000), 119999), null, "sıra elle değişti");
  assert.equal(gecerliPuan(A(400, 120000), null), null);
  assert.equal(gecerliPuan(undefined, 120000), null);
});

test("çelişki yalnızca Güvenli + puan tabanın altında; etiket değişmez", () => {
  const aday = A(395.2, 122948);
  assert.equal(celiskili(P(141495, 398.54), 122948, aday), true, "veli örneği: Güvenli ama taban 398,54 > 395,2");
  assert.equal(celiskili(P(141495, 390), 122948, aday), false, "puan tabanın üstünde");
  assert.equal(celiskili(P(141495, 395.2), 122948, aday), false, "eşit: çelişki değil");
  assert.equal(celiskili(P(120000, 398.54), 122948, aday), false, "Hedef: uyarı yok");
  assert.equal(celiskili(P(141495, 398.54), 122948, null), false, "puan bilinmiyor");
  assert.equal(celiskili(P(141495, 398.54, { baraj: 100000 }), 122948, aday), false, "baraj dışı Güvenli değildir");
});

test("'Önce güvenliler': çelişkili güvenliler güvenlilerin sonunda, hedeflerden önce", () => {
  const aday = A(395.2, 100000);
  const g1 = P(130000, 380), g2 = P(140000, 399), g3 = P(150000, 390), h = P(100000, 400), s = P(50000, 450), b = P(200000, 300, { baraj: 50000 });
  const ctx = { geride: () => false, durum: (p) => dizimDurumu(p, 100000, aday) };
  assert.deepEqual(sirala([s, h, g2, b, g3, g1], "durum", "artan", ctx).map((p) => p.kod), [g1, g3, g2, h, s, b].map((p) => p.kod));
  // Puan yoksa eski dizilim: güvenliler kendi aralarında sıraya göre
  const yok = { geride: () => false, durum: (p) => dizimDurumu(p, 100000, null) };
  assert.deepEqual(sirala([g3, g2, g1, h], "durum", "artan", yok).map((p) => p.kod), [g1, g2, g3, h].map((p) => p.kod));
  assert.equal(dizimDurumu(g2, 100000, aday), "guvenliUyari");
  assert.equal(dizimDurumu(h, 100000, aday), "hedef");
});
