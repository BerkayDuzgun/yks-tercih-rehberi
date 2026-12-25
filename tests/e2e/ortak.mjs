// Tarayıcı testlerinin ortak parçaları: out/ için küçük statik sunucu ve playwright-core yükleyici.
// playwright-core yoksa testler atlanır; başka bir kurulumu kullanmak için PLAYWRIGHT_CORE=<playwright-core klasörü> ver.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { pathToFileURL } from "node:url";

export const OUT = path.resolve("out");
export const outVar = () => fs.existsSync(path.join(OUT, "index.html"));

export async function playwrightAc() {
  const yol = process.env.PLAYWRIGHT_CORE;
  try { return yol ? await import(pathToFileURL(path.join(yol, "index.mjs")).href) : await import("playwright-core"); }
  catch { return null; }
}

const TUR = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
/** out/ klasörünü rastgele bir yerel portta sunar; { kok, kapat } döner */
export function sunucu() {
  return new Promise((coz) => {
    const s = http.createServer((q, r) => {
      const p = decodeURIComponent(q.url.split("?")[0]);
      let f = path.join(OUT, p);
      if (p.endsWith("/")) f = path.join(f, "index.html");
      else if (!path.extname(p) && fs.existsSync(f + ".html")) f += ".html";
      if (!f.startsWith(OUT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { f = path.join(OUT, "404.html"); r.statusCode = 404; }
      r.setHeader("content-type", TUR[path.extname(f)] || "application/octet-stream");
      r.end(fs.readFileSync(f));
    }).listen(0, "127.0.0.1", () => coz({ kok: `http://127.0.0.1:${s.address().port}`, kapat: () => s.close() }));
  });
}

/** Test başında: out/ ve playwright yoksa atla; varsa { pw, kok, kapat, tarayici } */
export async function hazirla(t) {
  if (!outVar()) { t.skip("out/ yok: önce npm run build"); return null; }
  const pw = await playwrightAc();
  if (!pw) { t.skip("playwright-core bulunamadı (PLAYWRIGHT_CORE ile yol ver)"); return null; }
  const { kok, kapat } = await sunucu();
  const tarayici = await pw.chromium.launch({ channel: "msedge" });
  return { pw, kok, tarayici, kapat: async () => { await tarayici.close(); kapat(); } };
}
