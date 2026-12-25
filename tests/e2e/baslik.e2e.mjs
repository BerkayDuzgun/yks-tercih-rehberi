// Başlık, menü ve alt bilgi denetimi (Yenileme 20): derlenmiş out/ klasörü tarayıcıda 9 genişlik × 2 temada açılır.
// Her genişlikte: menü öğeleri tek satır (kelime içinde kırılma yok), logo kesilmemiş ve sıkışmamış,
// dokunma hedefleri ≥44 px, yatay taşma 0.
// Çalıştırma: npm run build && npm run test:baslik
// Tarayıcı: Microsoft Edge (channel "msedge"). playwright-core yoksa test atlanır;
// başka bir kurulumu kullanmak için PLAYWRIGHT_CORE=<playwright-core klasörü> ver.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { pathToFileURL } from "node:url";

const OUT = path.resolve("out");
const ONEK = "yks";
const SAYFALAR = ["/", "/tercihlerim/", "/bolum/bilgisayar-muhendisligi/"];
const GENISLIKLER = [320, 360, 400, 430, 480, 600, 768, 1024, 1280];
const TEMALAR = ["acik", "koyu"];

async function playwrightAc() {
  const yol = process.env.PLAYWRIGHT_CORE;
  try { return yol ? await import(pathToFileURL(path.join(yol, "index.mjs")).href) : await import("playwright-core"); }
  catch { return null; }
}

function sunucu() {
  const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
  return new Promise((coz) => {
    const s = http.createServer((q, r) => {
      const p = decodeURIComponent(q.url.split("?")[0]);
      let f = path.join(OUT, p);
      if (p.endsWith("/")) f = path.join(f, "index.html");
      else if (!path.extname(p) && fs.existsSync(f + ".html")) f += ".html";
      if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { f = path.join(OUT, "404.html"); r.statusCode = 404; }
      r.setHeader("content-type", TUR[path.extname(f)] || "application/octet-stream");
      r.end(fs.readFileSync(f));
    }).listen(0, "127.0.0.1", () => coz(s));
  });
}

// Sayfada çalışır: başlık, menüler ve alt bilgideki görünür bağlantı/düğmeleri ölçer
function olc() {
  const gorunur = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none"; };
  const satir = (e) => {
    const merkezler = [];
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.textContent.trim() || !gorunur(n.parentElement)) continue;
      const a = document.createRange(); a.selectNodeContents(n);
      for (const r of a.getClientRects()) if (r.width > 0.5) merkezler.push([r.top + r.height / 2, r.height]);
    }
    merkezler.sort((x, y) => x[0] - y[0]);
    let say = 0, son = -1e9;
    for (const [m, h] of merkezler) if (m - son > h * 0.6) { say++; son = m; }
    return say;
  };
  const ad = (e) => (e.getAttribute("aria-label") || e.textContent).trim().replace(/\s+/g, " ").slice(0, 40);
  const sorun = [];
  const W = innerWidth;
  if (document.documentElement.scrollWidth > W) sorun.push(`yatay taşma ${document.documentElement.scrollWidth}>${W}`);
  const alanlar = [...document.querySelectorAll("header, nav, footer")];
  const ogeler = new Set(alanlar.flatMap((k) => [...k.querySelectorAll("a, button")]));
  let olculen = 0;
  for (const e of ogeler) {
    if (!gorunur(e) || e.closest(".sr-only")) continue;
    olculen++;
    const r = e.getBoundingClientRect();
    const kayan = e.closest("nav") && getComputedStyle(e.closest("nav")).overflowX === "auto";
    const s = satir(e);
    if (s > 1) sorun.push(`"${ad(e)}" ${s} satır`);
    if (r.height < 44 - 0.5 || r.width < 44 - 0.5) sorun.push(`"${ad(e)}" hedef ${r.width.toFixed(0)}×${r.height.toFixed(0)}`);
    if (!kayan && (r.left < -0.5 || r.right > W + 0.5)) sorun.push(`"${ad(e)}" ekran dışında`);
  }
  // Logo: ana sayfa bağlantısındaki amblem kare ve 32 px, yazı tek satır ve kesilmemiş
  const logo = document.querySelector('header a[href="/"]');
  if (!logo) sorun.push("logo bağlantısı yok");
  else {
    const lr = logo.getBoundingClientRect();
    if (lr.left < 0 || lr.right > W) sorun.push("logo ekran dışında");
    const svg = [...logo.querySelectorAll("svg")].find(gorunur);
    const sr = svg?.getBoundingClientRect();
    if (!sr || Math.abs(sr.width - 32) > 0.5 || Math.abs(sr.height - 32) > 0.5) sorun.push(`amblem ${sr?.width}×${sr?.height}`);
    for (const t of logo.querySelectorAll("span span")) {
      if (!gorunur(t)) continue;
      if (t.scrollWidth > t.clientWidth + 1) sorun.push(`logo yazısı kesik: ${t.textContent}`);
      const tr = t.getBoundingClientRect();
      if (tr.right > W) sorun.push(`logo yazısı taşıyor: ${t.textContent}`);
    }
    if (satir(logo) > 1) sorun.push("logo iki satır");
  }
  return { sorun, olculen };
}

test("başlık, menü ve alt bilgi 320–1280 px'te tek satır, ≥44 px, taşmasız", { timeout: 300_000 }, async (t) => {
  if (!fs.existsSync(path.join(OUT, "index.html"))) return t.skip("out/ yok: önce npm run build");
  const pw = await playwrightAc();
  if (!pw) return t.skip("playwright-core bulunamadı (PLAYWRIGHT_CORE ile yol ver)");
  const s = await sunucu();
  const kok = `http://127.0.0.1:${s.address().port}`;
  const tarayici = await pw.chromium.launch({ channel: "msedge" });
  const hatalar = [];
  let toplam = 0;
  try {
    for (const tema of TEMALAR) {
      const bag = await tarayici.newContext();
      await bag.addInitScript(([o, t]) => localStorage.setItem(`${o}:tema`, JSON.stringify(t)), [ONEK, tema]);
      const sayfa = await bag.newPage();
      for (const g of GENISLIKLER) {
        await sayfa.setViewportSize({ width: g, height: 800 });
        for (const yol of SAYFALAR) {
          await sayfa.goto(kok + yol, { waitUntil: "load" });
          await sayfa.evaluate(() => document.fonts.ready);
          const { sorun, olculen } = await sayfa.evaluate(olc);
          toplam += olculen;
          for (const x of sorun) hatalar.push(`${g}px ${tema} ${yol}: ${x}`);
        }
      }
      await bag.close();
    }
  } finally { await tarayici.close(); s.close(); }
  t.diagnostic(`${GENISLIKLER.length} genişlik × ${TEMALAR.length} tema × ${SAYFALAR.length} sayfa, ${toplam} öğe ölçüldü`);
  assert.deepEqual(hatalar, []);
});
