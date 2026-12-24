// Liste dengesi notları (lib/denge.ts): node --import ./tests/ts-yukle.mjs --test tests/denge.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { dengeAnalizi } from "../src/lib/denge.ts";

const son = { yil: 2026, kont: 50, yer: 50, min: 400, max: 450, sira: null };
const g = (no, sira, aday = 50000) => ({ no, pt: "SAY", aday, p: { ad: `P${no}`, sira, baraj: null, yeni: false, son } });
const kodlar = (x) => dengeAnalizi(x).map((n) => n.kod);

test("tamamı Güvenli (en az 3 tercih) bilgi notu verir", () => {
  assert.deepEqual(kodlar([g(1, 60000), g(2, 70000), g(3, 90000)]), ["hepsi-guvenli"]);
  assert.equal(dengeAnalizi([g(1, 60000), g(2, 70000), g(3, 90000)])[0].derece, "bilgi");
});
test("iki Güvenli tercihte not yok; bir Hedef varsa not yok", () => {
  assert.deepEqual(kodlar([g(1, 60000), g(2, 70000)]), []);
  assert.deepEqual(kodlar([g(1, 50000), g(2, 70000), g(3, 90000)]), []);
});
test("Güvenli yoksa eski uyarılar aynen", () => {
  assert.deepEqual(kodlar([g(1, 40000), g(2, 45000)]), ["hepsi-ustte"]);
  assert.deepEqual(kodlar([g(1, 40000), g(2, 52000)]), ["guvenli-yok"]);
});

test("Güvenli tercihin altında kalan Hedef / İddialı tercih uyarı verir; doğru sırada not yok", () => {
  // aday 50.000: 60.000 Güvenli, 50.000 Hedef, 40.000 İddialı
  assert.deepEqual(kodlar([g(1, 40000), g(2, 50000), g(3, 60000)]), []);
  const n = dengeAnalizi([g(1, 40000), g(2, 60000), g(3, 50000), g(4, 70000)]);
  assert.deepEqual(n.map((x) => x.kod), ["sira-ters"]);
  assert.equal(n[0].derece, "uyari");
  assert.match(n[0].baslik, /^3\. tercihin Güvenli/);
  assert.match(n[0].metin, /2\. tercihin Güvenli/);
  assert.match(dengeAnalizi([g(1, 60000), g(2, 50000), g(3, 40000)])[0].baslik, /^2\. ve 3\. tercihlerin/);
});
