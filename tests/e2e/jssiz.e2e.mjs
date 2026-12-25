// JavaScript kapalıyken görünüm (Yenileme 21): her sayfa türünden bir örnek, 360 ve 1280 px.
// Asıl içerik okunmalı (tek h1, yeterli metin, tablo ya da liste, kaynak notu); etkileşimli araçlarda
// "JavaScript gerektirir" notu görünmeli; sonsuz "yükleniyor" yazısı ve yatay taşma olmamalı.
// Çalıştırma: npm run build && npm run test:jssiz
import { test } from "node:test";
import assert from "node:assert/strict";
import { hazirla } from "./ortak.mjs";

// arac: JS gerektiren araç (not görünmeli); veri: tablo ya da liste ve kaynak notu beklenir
const SAYFALAR = [
  { yol: "/", arac: true },
  { yol: "/hesapla/", arac: true },
  { yol: "/tercihlerim/", arac: true },
  { yol: "/karsilastir/", arac: true },
  { yol: "/bolum/", veri: true },
  { yol: "/bolum/bilgisayar-muhendisligi/", veri: true },
  { yol: "/universite/abdullah-gul-universitesi/", veri: true },
  { yol: "/il/ankara/", veri: true },
  { yol: "/il/ankara/bilgisayar-muhendisligi/", veri: true },
  { yol: "/puan-turu/say/", veri: true },
  { yol: "/takvim/", veri: true },
  { yol: "/rehber/" },
  { yol: "/rehber/24-tercih-nasil-siralanir/" },
  { yol: "/sss/" },
  { yol: "/hakkinda/" },
];

function denetle({ arac, veri }) {
  const sorun = [];
  const gorunur = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const h1 = [...document.querySelectorAll('h1, [role="heading"][aria-level="1"]')].filter(gorunur);
  if (h1.length !== 1) sorun.push(`${h1.length} görünür h1`);
  const metin = (document.querySelector("main") ?? document.body).innerText;
  if (metin.trim().length < 200) sorun.push(`ana içerik kısa (${metin.trim().length} karakter)`);
  const yuk = document.body.innerText.match(/[^\n]{0,30}yükleniyor[^\n]{0,20}/i);
  if (yuk) sorun.push(`yükleniyor yazısı: "${yuk[0]}"`);
  if (document.documentElement.scrollWidth > innerWidth) sorun.push(`yatay taşma ${document.documentElement.scrollWidth - innerWidth}px`);
  const not = [...document.querySelectorAll("[data-js-gerekli]")].filter(gorunur);
  if (arac && !not.length) sorun.push("'JavaScript gerektirir' notu yok");
  if (!arac && not.length) sorun.push("araç olmayan sayfada JavaScript notu var");
  if (veri) {
    if (![...document.querySelectorAll("main table tbody tr, main ul li, main ol li")].some(gorunur)) sorun.push("görünür tablo ya da liste yok");
    if (!/kaynak/i.test(metin)) sorun.push("kaynak notu yok");
  }
  return sorun;
}

test("JavaScript kapalıyken asıl içerik okunur, araçlarda not var", { timeout: 180_000 }, async (t) => {
  const h = await hazirla(t);
  if (!h) return;
  const hatalar = [];
  try {
    for (const g of [360, 1280]) {
      const bag = await h.tarayici.newContext({ javaScriptEnabled: false, viewport: { width: g, height: 800 } });
      const s = await bag.newPage();
      for (const p of SAYFALAR) {
        const yanit = await s.goto(h.kok + p.yol, { waitUntil: "load" });
        if (yanit.status() !== 200) { hatalar.push(`${g}px ${p.yol}: HTTP ${yanit.status()}`); continue; }
        for (const x of await s.evaluate(denetle, p)) hatalar.push(`${g}px ${p.yol}: ${x}`);
      }
      await bag.close();
    }
  } finally { await h.kapat(); }
  t.diagnostic(`${SAYFALAR.length} sayfa × 2 genişlik`);
  assert.deepEqual(hatalar, []);
});
