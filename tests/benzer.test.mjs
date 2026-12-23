// Arama sonucunu "adı eşleşen" ve "yalnız fakülte adından eşleşen" diye ayırma (lib/suzgec.ts adaGoreAyir), gerçek veriyle
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sozcukler } from "../src/lib/arama.ts";
import { adaGoreAyir } from "../src/lib/suzgec.ts";
import { sade } from "../src/lib/data.ts";

const oku = (ad) => JSON.parse(readFileSync(new URL(`../public/data/${ad}.json`, import.meta.url), "utf8"));
const o = oku("ortak");
// Uygulamadaki anahtar düzeni: sade(ad uni sehir fak kod)
const VERI = oku("say").map((x) => {
  const [ad, uni, sehir, fak] = [x[3], o.universiteler[x[1]][0], o.universiteler[x[1]][2], o.fakulteler[x[2]]];
  return { kod: x[0], ad, uni, sehir, fak, ara: sade(`${ad} ${uni} ${sehir} ${fak} ${x[0]}`) };
});
const ara = (q) => { const s = sozcukler(q, VERI); const r = VERI.filter((p) => s.every((x) => x.test(p))); return { r, ...adaGoreAyir(r, q, VERI) }; };
const kok = (ad) => ad.replace(/ \(.*$/, "");

test("“bilgisayar mühendisliği”: adı eşleşenler önde, Yapay Zeka / Siber Güvenlik ayrı; toplam değişmez", () => {
  const { r, ad, fakulte } = ara("bilgisayar mühendisliği");
  assert.equal(ad.length + fakulte.length, r.length);
  assert.ok(ad.length > 300);
  assert.ok(ad.every((p) => /bilgisayar/i.test(sade(p.ad)) && /muhendisligi/.test(sade(p.ad))), "önde yalnız adında iki sözcük de geçenler");
  const fk = new Set(fakulte.map((p) => kok(p.ad)));
  for (const x of ["Yapay Zeka Mühendisliği", "Siber Güvenlik Mühendisliği", "Yazılım Mühendisliği"]) assert.ok(fk.has(x), x);
  assert.ok(fakulte.every((p) => /bilgisayar/.test(sade(p.fak))), "ayrılanların fakülte adında 'bilgisayar' geçiyor");
});
test("ayırma sırayı her grupta korur", () => {
  const { r, ad, fakulte } = ara("bilgisayar mühendisliği");
  const yer = new Map(r.map((p, i) => [p.kod, i]));
  for (const g of [ad, fakulte]) for (let i = 1; i < g.length; i++) assert.ok(yer.get(g[i - 1].kod) < yer.get(g[i].kod));
});
test("“yapay zeka”: fakültesi Yapay Zeka olan Bilgisayar Mühendisliği ayrı grupta", () => {
  const { ad, fakulte } = ara("yapay zeka");
  assert.ok(ad.every((p) => /yapay zeka/.test(sade(p.ad))));
  assert.ok(fakulte.some((p) => kok(p.ad) === "Bilgisayar Mühendisliği"));
});
test("tam ad eşleşmesinde ayrım yok: “siber güvenlik”, üniversite ve şehir sözcükleri", () => {
  assert.equal(ara("siber güvenlik").fakulte.length, 0);
  const { ad, fakulte } = ara("ankara bilgisayar mühendisliği");
  assert.ok(ad.length > 0 && ad.every((p) => /bilgisayar muhendisligi/.test(sade(p.ad))));
  assert.ok(fakulte.every((p) => !/bilgisayar muhendisligi/.test(sade(p.ad))));
});
test("sorguda “fakülte” geçiyorsa ayrılmaz; program kodu adla eşleşmiş sayılır", () => {
  assert.equal(ara("bilgisayar ve bilişim fakültesi").fakulte.length, 0);
  const kod = VERI[0].kod, k = ara(kod);
  assert.deepEqual([k.ad.map((p) => p.kod), k.fakulte.length], [[kod], 0]);
});
test("yazım hatalı aramada da ayrım çalışır", () => {
  const { ad, fakulte } = ara("bilgisyar mühendisliği");
  assert.ok(ad.length > 300 && fakulte.length > 0);
});
test("boş aramada her şey önde", () => {
  const r = VERI.slice(0, 50);
  assert.deepEqual(adaGoreAyir(r, "", VERI), { ad: r, fakulte: [] });
});
