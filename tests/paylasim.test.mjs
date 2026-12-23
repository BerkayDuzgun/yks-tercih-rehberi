// Paylaşılabilir liste bağlantısı (lib/paylasim.ts): node --import ./tests/ts-yukle.mjs --test tests/paylasim.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { listeAktar, listeCoz, listeKodla } from "../src/lib/paylasim.ts";

const PT = ["SAY", "EA", "SÖZ", "DİL", "TYT"];
const liste = (n, bas = 102110233) => Array.from({ length: n }, (_, i) => ({ kod: String(bas + i * 7919), pt: PT[i % PT.length] }));

test("gidiş-dönüş: aynı kodlar, aynı sıra, aynı puan türleri", () => {
  const l = liste(24);
  const c = listeCoz(listeKodla(l), 24);
  assert.deepEqual(c.kayitlar, l);
  assert.deepEqual([c.bozuk, c.yinelenen, c.kirpilan], [0, 0, 0]);
});
test("uç kodlar ve ters sıra korunur", () => {
  const l = [{ kod: "999999999", pt: "TYT" }, { kod: "100000000", pt: "DİL" }, { kod: "409900346", pt: "SÖZ" }];
  assert.deepEqual(listeCoz(listeKodla(l), 24).kayitlar, l);
});
test("bağlantı kısa ve yalnızca kod taşır (ASCII, sayı/puan yok)", () => {
  const k = listeKodla(liste(24));
  assert.match(k, /^[a-z0-9.]+$/);
  assert.ok(k.length <= 24 * 8, `uzunluk ${k.length}`);
  assert.equal(listeKodla([]), "");
});
test("bozuk parçalar atlanır ve sayılır", () => {
  const iyi = listeKodla([{ kod: "102110233", pt: "SAY" }]);
  const c = listeCoz(`${iyi}.x123.s.szzzzzzz.s!!.q1abc.s1`, 24);
  assert.deepEqual(c.kayitlar, [{ kod: "102110233", pt: "SAY" }]);
  assert.equal(c.bozuk, 6);
});
test("yinelenen kod bir kez alınır", () => {
  const iyi = listeKodla([{ kod: "102110233", pt: "SAY" }]);
  const c = listeCoz(`${iyi}.${iyi}`, 24);
  assert.equal(c.kayitlar.length, 1);
  assert.equal(c.yinelenen, 1);
});
test("sınırı aşan bağlantı kırpılır ve kırpılan sayılır", () => {
  const c = listeCoz(listeKodla(liste(30)), 24);
  assert.equal(c.kayitlar.length, 24);
  assert.equal(c.kirpilan, 6);
  assert.deepEqual(c.kayitlar, liste(30).slice(0, 24));
});
test("boş / eksik parametre", () => {
  for (const h of [null, undefined, "", "...", " "]) assert.deepEqual(listeCoz(h, 24), { kayitlar: [], bozuk: 0, yinelenen: 0, kirpilan: 0 });
});
test("büyük harfli (elle yazılmış) parça da okunur", () => {
  const k = listeKodla([{ kod: "102110233", pt: "EA" }]);
  assert.deepEqual(listeCoz(k.toUpperCase(), 24).kayitlar, [{ kod: "102110233", pt: "EA" }]);
});
test("sona ekle: kendi listesi ezilmez, var olan atlanır, sınır aşılmaz", () => {
  const kendi = liste(20, 200000000), gelen = [kendi[3], ...liste(6, 300000000)];
  const s = listeAktar(kendi, gelen, "sona", 24);
  assert.deepEqual(s.liste.slice(0, 20), kendi);
  assert.equal(s.liste.length, 24);
  assert.deepEqual([s.eklenen, s.zatenVar, s.sigmadi], [4, 1, 2]);
});
test("yerine koy: liste paylaşılanla aynı olur", () => {
  const s = listeAktar(liste(5, 200000000), liste(3), "yerine", 24);
  assert.deepEqual(s.liste, liste(3));
  assert.equal(s.eklenen, 3);
});
test("aktarma girdiyi değiştirmez", () => {
  const kendi = liste(2, 200000000), kopya = structuredClone(kendi);
  listeAktar(kendi, liste(3), "sona", 24);
  assert.deepEqual(kendi, kopya);
});
