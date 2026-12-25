// Klavye ve ekran okuyucu akışı (Yenileme 21): yalnız klavyeyle ara → süz → ayrıntı aç → listeye ekle → listeyi sırala → yazdır.
// Her odakta görünür odak göstergesi aranır; pencere açılınca odak içeri girer, kapanınca açan düğmeye döner;
// sonuç sayısı ve liste değişiklikleri aria-live bölgesinden duyurulur.
// Çalıştırma: npm run build && npm run test:klavye
import { test } from "node:test";
import assert from "node:assert/strict";
import { hazirla } from "./ortak.mjs";

/** Odaktaki öğe: kısa ad ve görünür odak göstergesi (outline ya da box-shadow) var mı */
function odakBilgisi() {
  const e = document.activeElement;
  if (!e || e === document.body) return { ad: "body", gorunur: true };
  const s = getComputedStyle(e);
  const cizgi = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
  const golge = s.boxShadow && s.boxShadow !== "none";
  // Satırın tamamını tıklanır yapan kartlarda halka ::after katmanına çizilir
  const katman = ["::after", "::before"].some((k) => { const x = getComputedStyle(e, k); return x.outlineStyle !== "none" && parseFloat(x.outlineWidth) > 0; });
  const ad = (e.getAttribute("aria-label") || e.textContent || e.tagName).trim().replace(/\s+/g, " ").slice(0, 50);
  return { ad, etiket: e.tagName, gorunur: cizgi || golge || katman };
}

/** Tab'a en fazla `en` kez basarak koşul sağlanana dek ilerler; her odakta göstergeyi denetler */
async function tabla(sayfa, kosul, arg, hatalar, en = 120, geri = false) {
  for (let i = 0; i < en; i++) {
    await sayfa.keyboard.press(geri ? "Shift+Tab" : "Tab");
    const o = await sayfa.evaluate(odakBilgisi);
    if (!o.gorunur) hatalar.push(`odak halkası görünmüyor: ${o.etiket} "${o.ad}"`);
    if (await sayfa.evaluate(kosul, arg)) return i + 1;
  }
  throw new Error(`Tab ile ulaşılamadı: ${kosul.toString().slice(0, 120)}`);
}
const odakta = (sec) => !!document.activeElement?.matches(sec);
const etiketli = (bas) => !!document.activeElement?.getAttribute("aria-label")?.startsWith(bas);
const metinli = (m) => (document.activeElement?.textContent ?? "").trim().startsWith(m);

test("klavye: ara, süz, ayrıntı, listeye ekle, sırala, yazdır", { timeout: 180_000 }, async (t) => {
  const h = await hazirla(t);
  if (!h) return;
  const hatalar = [];
  try {
    const bag = await h.tarayici.newContext({ viewport: { width: 1280, height: 900 } });
    await bag.addInitScript(() => { localStorage.setItem("yks:cerez", '"gerekli"'); window.__yazdir = 0; window.print = () => { window.__yazdir++; }; });
    const s = await bag.newPage();
    await s.goto(`${h.kok}/?pt=SAY&sira=85000`, { waitUntil: "load" });
    await s.waitForSelector('[aria-label="Filtreler"] select');

    // 1. Ara
    await tabla(s, odakta, 'input[type="search"]', hatalar);
    const CANLI = 'section[aria-label="Sonuçlar"] [aria-live="polite"]';
    const canli = () => s.evaluate((c) => document.querySelector(c)?.textContent ?? "", CANLI);
    const degisti = (o) => s.waitForFunction(([c, o]) => (document.querySelector(c)?.textContent ?? "") !== o, [CANLI, o]);
    const once = await canli();
    await s.keyboard.type("mühendislik");
    await degisti(once); // sonuç sayısı aria-live bölgesinde değişti

    // 2. Süz: şehir seçimi (yerel select, ok tuşuyla)
    await tabla(s, (sec) => !!document.activeElement?.closest(sec) && document.activeElement.tagName === "SELECT", '[aria-label="Filtreler"]', hatalar);
    const oncekiMetin = await canli();
    await s.keyboard.press("ArrowDown");
    await degisti(oncekiMetin);
    assert.ok(await s.locator('button[aria-label$="şehrini kaldır"]').count() > 0, "şehir süzgeci çip olarak görünmeli");

    // 3. Ayrıntı aç: odak pencereye girer
    await tabla(s, (b) => (document.activeElement?.getAttribute("aria-label") ?? "").endsWith(b), " ayrıntıları", hatalar, 200);
    const acan = await s.evaluate(() => document.activeElement.getAttribute("aria-label"));
    await s.keyboard.press("Enter");
    await s.waitForSelector("dialog[open]");
    assert.ok(await s.evaluate(() => !!document.activeElement?.closest("dialog[open]")), "pencere açılınca odak içinde olmalı");

    // 4. Listeye ekle (pencere içinde), sonra Escape: odak açan düğmeye döner
    await tabla(s, metinli, "Listeye ekle", hatalar, 60);
    assert.ok(await s.evaluate(() => !!document.activeElement?.closest("dialog[open]")), "Tab pencereden çıkmamalı (odak pencerede kalmalı)");
    await s.keyboard.press("Enter");
    await s.waitForFunction(() => (JSON.parse(localStorage.getItem("yks:liste") || "[]")).length === 1);
    await s.keyboard.press("Escape");
    await s.waitForSelector("dialog[open]", { state: "detached" }).catch(() => s.waitForFunction(() => !document.querySelector("dialog[open]")));
    assert.equal(await s.evaluate(() => document.activeElement?.getAttribute("aria-label")), acan, "pencere kapanınca odak açan düğmeye dönmeli");

    // İkinci program: kart üzerindeki "Listeye ekle"
    await tabla(s, (a) => (document.activeElement?.textContent ?? "").trim().startsWith("Listeye ekle") && document.activeElement.closest("section")?.getAttribute("aria-label") === a, "Sonuçlar", hatalar, 60);
    await s.keyboard.press("Enter");
    await s.waitForFunction(() => (JSON.parse(localStorage.getItem("yks:liste") || "[]")).length === 2);

    // 5. Listeyi sırala: başlıktaki menüden Tercihlerim'e git, 2. tercihi yukarı taşı
    await tabla(s, (h) => document.activeElement?.getAttribute("href") === h && !!document.activeElement.closest("header"), "/tercihlerim/", hatalar, 300, true);
    await s.keyboard.press("Enter");
    await s.waitForURL(/\/tercihlerim\/$/);
    await s.waitForSelector('[aria-label="2. tercihi yukarı taşı"]');
    const ilk = await s.evaluate(() => JSON.parse(localStorage.getItem("yks:liste"))[0].kod);
    await tabla(s, etiketli, "2. tercihi yukarı taşı", hatalar, 80);
    await s.keyboard.press("Enter");
    await s.waitForFunction((k) => JSON.parse(localStorage.getItem("yks:liste"))[1].kod === k, ilk);
    const duyuru = await s.locator('[aria-live="polite"]').filter({ hasText: /./ }).first().textContent();
    assert.ok(duyuru && duyuru.trim().length > 0, "taşıma canlı bölgede duyurulmalı");
    assert.ok(await s.evaluate(() => document.activeElement && document.activeElement !== document.body), "taşıdıktan sonra odak kaybolmamalı");

    // 6. Yazdır
    await tabla(s, metinli, "PDF / Yazdır", hatalar, 40);
    await s.keyboard.press("Enter");
    assert.equal(await s.evaluate(() => window.__yazdir), 1, "yazdır düğmesi klavyeyle çalışmalı");
    await bag.close();
  } finally { await h.kapat(); }
  assert.deepEqual([...new Set(hatalar)], []);
});
