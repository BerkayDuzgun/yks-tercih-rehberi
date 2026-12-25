// Yapısal veri denetimi: build çıktısındaki (out/) bütün HTML'lerin JSON-LD'si ayrıştırılır.
// Kurallar: geçerli JSON; @context https://schema.org; BreadcrumbList 1..n sıralı, ana sayfadan başlar, canonical ile biter;
// sitenin kendi adresleri canonical biçiminde (sonda /) ve out/'ta karşılığı var; sayfa kendini anlatan url = canonical;
// aggregateRating/review yok; FAQPage soru ve cevapları sayfada görünen metinde birebir var.
// out/ yoksa (build alınmamış) atlanır: npm run build sonrası çalışır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const OUT = new URL("../out/", import.meta.url);
const KOKDIZIN = decodeURIComponent(OUT.pathname).replace(/^\/([A-Za-z]:)/, "$1");
const VARLIK = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const coz = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, v) => (v[0] === "#" ? String.fromCodePoint(v[1] === "x" || v[1] === "X" ? parseInt(v.slice(2), 16) : +v.slice(1)) : VARLIK[v] ?? m));
const bosluksuz = (s) => s.replace(/\s+/g, "");

function* htmller(d) {
  for (const a of readdirSync(d)) {
    const p = path.join(d, a);
    if (statSync(p).isDirectory()) yield* htmller(p);
    else if (a.endsWith(".html")) yield p;
  }
}
/** Nesnedeki bütün düğümler (iç içe) */
function* dugumler(x) {
  if (Array.isArray(x)) for (const v of x) yield* dugumler(v);
  else if (x && typeof x === "object") { yield x; for (const v of Object.values(x)) yield* dugumler(v); }
}

test("JSON-LD: bütün sayfalar", { skip: !existsSync(OUT) && "out/ yok (önce npm run build)" }, () => {
  const hatalar = [], turler = {};
  let sayfa = 0, blok = 0, kok = "";
  const dosyalar = [...htmller(KOKDIZIN)];
  const varMi = (yol) => existsSync(path.join(KOKDIZIN, yol, "index.html")) || existsSync(path.join(KOKDIZIN, yol.replace(/\/$/, "") + ".html")) || yol === "/";
  for (const f of dosyalar) {
    const html = readFileSync(f, "utf8");
    const canon = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const bloklar = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
    if (!bloklar.length) continue;
    sayfa++;
    const ad = path.relative(KOKDIZIN, f);
    if (!canon) { hatalar.push(`${ad}: JSON-LD var, canonical yok`); continue; }
    const host = new URL(canon).origin;
    kok ||= host;
    const gorunen = bosluksuz(coz(html.replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "")));
    for (const b of bloklar) {
      blok++;
      let v;
      try { v = JSON.parse(b); } catch (e) { hatalar.push(`${ad}: geçersiz JSON (${e.message})`); continue; }
      for (const ust of [v].flat()) if (ust["@context"] !== "https://schema.org") hatalar.push(`${ad}: @context ${ust["@context"]}`);
      for (const n of dugumler(v)) {
        const tur = n["@type"];
        if (tur) turler[tur] = (turler[tur] ?? 0) + 1;
        // Yalnız @id içeren başvuru (ör. publisher: {"@id": …#kurum}) aynı sayfada tanımlı olmalı
        if (Object.keys(n).length === 1 && n["@id"] && !b.includes(`"@id":"${n["@id"]}","`) && !bloklar.some((x) => x.includes(`"@id":"${n["@id"]}","`))) hatalar.push(`${ad}: ${n["@id"]} sayfada tanımlı değil`);
        for (const k of ["aggregateRating", "review", "reviews"]) if (k in n) hatalar.push(`${ad}: ${k} var`);
        for (const k of ["url", "item", "@id", "mainEntityOfPage"]) {
          const u = n[k];
          if (typeof u !== "string" || !u.startsWith("http")) continue;
          const U = new URL(u);
          if (U.origin !== host) continue;
          if (U.search || (!U.hash && !U.pathname.endsWith("/") && !/\.\w+$/.test(U.pathname))) hatalar.push(`${ad}: ${k} canonical biçiminde değil: ${u}`);
          else if (!/\.\w+$/.test(U.pathname) && !varMi(decodeURIComponent(U.pathname))) hatalar.push(`${ad}: ${k} sayfası yok: ${u}`);
        }
        if (["Article", "WebPage", "Dataset", "CollectionPage"].includes(tur) && n.url && n.url !== canon) hatalar.push(`${ad}: ${tur}.url ${n.url} ≠ canonical ${canon}`);
        if (tur === "BreadcrumbList") {
          const l = n.itemListElement ?? [];
          l.forEach((x, i) => { if (x.position !== i + 1) hatalar.push(`${ad}: kırıntı sırası ${x.position} (beklenen ${i + 1})`); if (!x.name) hatalar.push(`${ad}: kırıntı adı boş`); });
          if (l[0]?.item !== `${host}/`) hatalar.push(`${ad}: kırıntı ana sayfadan başlamıyor: ${l[0]?.item}`);
          if (l.at(-1)?.item !== canon) hatalar.push(`${ad}: kırıntı sonu ${l.at(-1)?.item} ≠ canonical ${canon}`);
        }
        if (tur === "FAQPage") for (const q of n.mainEntity ?? []) {
          if (!gorunen.includes(bosluksuz(q.name))) hatalar.push(`${ad}: SSS sorusu sayfada yok: ${q.name}`);
          if (!gorunen.includes(bosluksuz(q.acceptedAnswer?.text ?? ""))) hatalar.push(`${ad}: SSS cevabı sayfadakiyle aynı değil: ${q.name}`);
        }
        if (tur === "Event") {
          if (!n.name || !/^\d{4}-\d\d-\d\d/.test(n.startDate ?? "")) hatalar.push(`${ad}: Event adı/tarihi eksik`);
          if (n.organizer?.name !== "ÖSYM") hatalar.push(`${ad}: Event düzenleyeni ÖSYM değil`);
        }
      }
    }
  }
  console.log(`JSON-LD: ${dosyalar.length} HTML, ${sayfa} sayfada ${blok} blok; türler ${JSON.stringify(turler)}; hata ${hatalar.length}`);
  assert.deepEqual(hatalar.slice(0, 30), []);
});
