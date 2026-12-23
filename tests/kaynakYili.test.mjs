// Yıl geçişi: metin yer tutucuları ve kaynak yılı ile veri yılı eşitliği (lib/kaynakYili.ts)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KAYNAK_YILI, yilMetni, yillariCoz } from "../src/lib/kaynakYili.ts";
import { yilda, yile } from "../src/lib/bicim.ts";

const yillar = JSON.parse(readFileSync(new URL("../src/lib/yillar.json", import.meta.url), "utf8"));

test("kaynak yılı veri yılıyla aynı: yeni yıl verisi geldiyse rehber/SSS metinleri yeni kılavuzla doğrulanıp KAYNAK_YILI artırılmalı", () => {
  assert.equal(KAYNAK_YILI, yillar.puanYili,
    `src/lib/yillar.json puanYili=${yillar.puanYili} ama KAYNAK_YILI=${KAYNAK_YILI}. README "Yeni yıl verisi geldiğinde" adımlarına bak.`);
});
test("yer tutucular bugünkü metni birebir verir", () => {
  assert.equal(yilMetni("{Y}-YKS, {Y-1} sırası, {Y-2}–{Y} seyri", 2026), "2026-YKS, 2025 sırası, 2024–2026 seyri");
  assert.equal(yilMetni("{Y:da} açıldı, {Y-1:da}ki sıra, {Y+1:e} kadar, {Y+1:da} sınav", 2026), "2026'da açıldı, 2025'teki sıra, 2027'ye kadar, 2027'de sınav");
  assert.equal(yilMetni("kabulü 16.07.2026; {Y}-{Y+1} öğretim yılı", 2026), "kabulü 16.07.2026; 2026-2027 öğretim yılı");
});
test("yeni yılda ekler doğru çekimlenir", () => {
  assert.equal(yilMetni("{Y:da} · {Y-1:da} · {Y+1:e}", 2027), "2027'de · 2026'da · 2028'e");
  assert.equal(yilMetni("{Y:da} · {Y+1:e}", 2029), "2029'da · 2030'a");
  assert.deepEqual([2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030, 2040, 2050, 2060, 2070, 2080, 2090, 2000].map(yile),
    ["2020'ye", "2021'e", "2022'ye", "2023'e", "2024'e", "2025'e", "2026'ya", "2027'ye", "2028'e", "2029'a", "2030'a", "2040'a", "2050'ye", "2060'a", "2070'e", "2080'e", "2090'a", "2000'e"]);
  assert.deepEqual([2026, 2025, 2027, 2030].map(yilda), ["2026'da", "2025'te", "2027'de", "2030'da"]);
});
test("iç içe yapılar çözülür, metin olmayan değerler korunur", () => {
  assert.deepEqual(yillariCoz({ a: ["{Y}", 3, null], b: { c: "{Y-1:da}" } }, 2026), { a: ["2026", 3, null], b: { c: "2025'te" } });
});
test("rehber ve SSS metinlerinde çözülmemiş yer tutucu kalmaz", async () => {
  const { YAZILAR, BELGE } = await import("../src/lib/rehber.ts");
  const hepsi = JSON.stringify([YAZILAR, BELGE]);
  assert.ok(!/\{Y[^}]*\}/.test(hepsi));
  assert.match(BELGE.K, new RegExp(`^${KAYNAK_YILI}-YKS`));
});
