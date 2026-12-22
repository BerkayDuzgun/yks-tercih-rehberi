// Rehber yazıları (lib/rehber.ts): node --import ./tests/ts-yukle.mjs --test tests/rehber.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { BELGE, YAZILAR } from "../src/lib/rehber.ts";
import sitemap from "../src/app/sitemap.ts";

test("başlık ≤60, açıklama ≤155, adres ve başlıklar tekil", () => {
  for (const y of YAZILAR) {
    assert.ok(y.baslik.length <= 60, y.baslik);
    assert.ok(y.aciklama.length <= 155, `${y.slug}: ${y.aciklama.length}`);
    assert.match(y.slug, /^[a-z0-9-]+$/);
  }
  for (const k of ["slug", "baslik", "h1", "aciklama"]) assert.equal(new Set(YAZILAR.map((y) => y[k])).size, YAZILAR.length, k);
});

test("her bölümün kaynağı bilinen bir ÖSYM belgesi ve sayfa; kaynaksız bölüm yazı başına en çok bir (sitenin kendi notu)", () => {
  for (const y of YAZILAR) {
    let kaynaksiz = 0;
    for (const b of y.bolumler) {
      if (!b.kaynak.length) { kaynaksiz++; continue; }
      for (const [k, s] of b.kaynak) { assert.ok(k in BELGE, `${y.slug}/${b.baslik}: ${k}`); assert.match(s, /s\.\s?\d|Tablo/, `${y.slug}/${b.baslik}: ${s}`); }
    }
    assert.ok(kaynaksiz <= 1, `${y.slug}: ${kaynaksiz} kaynaksız bölüm`);
  }
});

test("kısa cevaplar (FAQPage) dolu ve her cevap kaynağını anar", () => {
  for (const y of YAZILAR) {
    assert.ok(y.sorular.length >= 2, y.slug);
    for (const [q, a] of y.sorular) { assert.ok(q.endsWith("?"), q); assert.match(a, /kılavuz|Sayısal Bilgiler|ÖSYM/i, `${y.slug}: ${q}`); }
  }
});

test("site haritası her rehber yazısını içerir", () => {
  const h = new Set(sitemap().map((x) => new URL(x.url).pathname));
  for (const y of YAZILAR) assert.ok(h.has(`/rehber/${y.slug}/`), y.slug);
});
