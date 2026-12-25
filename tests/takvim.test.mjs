// 2027 takvimi: src/lib/takvim2027.json ham ÖSYM sayfasından (data/raw) bağımsız olarak yeniden okunur ve karşılaştırılır.
// node --import ./tests/ts-yukle.mjs --test tests/takvim.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { ACIKLAMA, ADIMLAR, SSS_BAGLANTI, SSS_CEVAP, TAKVIM, siradaki } from "../src/lib/takvim.ts";
import sitemap from "../src/app/sitemap.ts";

const ham = readFileSync(new URL(`../data/raw/${TAKVIM.dosya}`, import.meta.url));
const VARLIK = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
const metin = ham.toString("utf8").replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, "\n")
  .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, v) => (v[0] === "#" ? String.fromCodePoint(v[1] === "x" ? parseInt(v.slice(2), 16) : +v.slice(1)) : VARLIK[v] ?? m));
const hucre = metin.split("\n").map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
const iso = (x) => `${x.slice(6, 10)}-${x.slice(3, 5)}-${x.slice(0, 2)}${x.length > 10 ? "T" + x.slice(11, 16) : ""}`;
/** Olay listesinden: etiketten sonra gelen "<tür> Tarihi:" ve tarihleri (her tür tam bir kez) */
function olay(etiket, tur) {
  const b = [];
  hucre.forEach((h, i) => { if (h === etiket && hucre[i + 1] === tur) b.push(hucre.slice(i + 2, i + 4).filter((x) => /^\d\d\.\d\d\.\d{4}( \d\d:\d\d)?$/.test(x)).map(iso)); });
  assert.equal(b.length, 1, `${etiket} ${tur}: ${b.length} kez`);
  return b[0];
}

test("ham dosya değişmemiş (SHA-256)", () => {
  assert.equal(createHash("sha256").update(ham).digest("hex"), TAKVIM.sha256);
});

test("tarihler ham ÖSYM sayfasından yeniden okununca aynı", () => {
  assert.equal(TAKVIM.oturumlar.length, 3);
  for (const o of TAKVIM.oturumlar) {
    assert.deepEqual(olay(o.etiket, "Başvuru Tarihi:"), TAKVIM.basvuru, o.etiket);
    assert.deepEqual(olay(o.etiket, "Geç Başvuru Tarihi:"), TAKVIM.gecBasvuru, o.etiket);
    assert.deepEqual(olay(o.etiket, "Sınav Tarihi:"), [o.sinav], o.etiket);
    assert.deepEqual(olay(o.etiket, "Sonuç Tarihi:").slice(0, 1), [TAKVIM.sonuc], o.etiket);
  }
});

test("adımlar sıralı; sıradaki adım doğru", () => {
  for (let i = 1; i < ADIMLAR.length; i++) assert.ok(ADIMLAR[i].bas >= ADIMLAR[i - 1].bit.slice(0, 10), ADIMLAR[i].ad);
  assert.deepEqual([siradaki("2026-12-25T12:00").adim.ad, siradaki("2026-12-25T12:00").durum, siradaki("2026-12-25T12:00").gun], ["Başvuru", "gelecek", 41]);
  assert.equal(siradaki("2027-03-02T23:00").durum, "suruyor");
  assert.equal(siradaki("2027-03-16T09:59").adim.ad, "Geç başvuru");
  assert.equal(siradaki("2027-03-16T09:59").durum, "gelecek");
  assert.equal(siradaki("2027-03-16T10:00").durum, "suruyor");
  assert.equal(siradaki("2027-06-20T08:00").adim.ad, "AYT ve YDT oturumları");
  assert.equal(siradaki("2027-07-22T00:00"), null);
});

test("açıklama ≤155, SSS cevabı bağlantı ifadesini içerir, sayfa sitemap'te", () => {
  assert.ok(ACIKLAMA.length <= 155, ACIKLAMA.length);
  assert.ok(SSS_CEVAP.includes(SSS_BAGLANTI));
  assert.ok(sitemap().some((x) => new URL(x.url).pathname === "/takvim/"));
});
