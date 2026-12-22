// Arama niyeti sayfaları (lib/kume.ts): node --import ./tests/ts-yukle.mjs --test tests/kume.test.mjs
// Sayılar public/data'nın ham satırlarından ayrıca sayılır ve kümelerle karşılaştırılır.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { KUME_BOLUM, KUME_PROGRAM, KUME_UNI, TAM_BURSLU, UNI_TURLERI, bolumSatirlari, kumeBasligi, kumeler, kumeOzeti, olcutuGecer, turSayfalari } from "../src/lib/kume.ts";
import { tabloCoz, tabloSikistir } from "../src/lib/baglanti.ts";
import sitemap from "../src/app/sitemap.ts";

const oku = (ad) => JSON.parse(readFileSync(new URL(`../public/data/${ad}.json`, import.meta.url), "utf8"));
const ORTAK = oku("ortak"), DOSYA = { SAY: "say", EA: "ea", "SÖZ": "soz", "DİL": "dil", TYT: "tyt" };
/** Ham satırlar: [kod, uni, tür, ücret, bölüm, süre] */
const HAM = Object.fromEntries(Object.entries(DOSYA).map(([pt, f]) => [pt, oku(f).map((r) => ({ kod: r[0], uni: r[1], tur: ORTAK.universiteler[r[1]][1], ucret: r[4], bolum: r[3].replace(/\s*\(.*$/, "").trim(), sure: r[6] }))]));
const HAM_KAPSAM = { devlet: (x) => x.tur === "Devlet", vakif: (x) => x.tur === "Vakıf", kktc: (x) => x.tur === "KKTC", "yurt-disi": (x) => x.tur === "Yurt Dışı", "tam-burslu": (x) => x.tur === "Vakıf" && x.ucret === "Burslu" };
const say = (r) => ({ program: r.length, uni: new Set(r.map((x) => x.uni)).size, bolum: new Set(r.map((x) => x.bolum)).size });
const gecer = (s) => s.program >= KUME_PROGRAM && s.bolum >= KUME_BOLUM && s.uni >= KUME_UNI;

test("her küme sayfasının sayıları ham veriyle aynı ve ölçütü geçiyor", () => {
  for (const k of kumeler()) {
    const ham = HAM[k.pt].filter(k.kapsam ? HAM_KAPSAM[k.kapsam.slug] : () => true), o = kumeOzeti(k.kayitlar);
    assert.deepEqual({ program: o.program, uni: o.uni, bolum: o.bolum }, say(ham), k.adres);
    assert.deepEqual(new Set(k.kayitlar.map((x) => x.kod)), new Set(ham.map((x) => x.kod)), k.adres);
    if (k.kapsam) assert.ok(olcutuGecer(k.kayitlar) && gecer(say(ham)), k.adres);
  }
});

test("ölçüt altı kesişim üretilmiyor; ölçütü geçen her kesişim üretiliyor", () => {
  const adresler = new Set(kumeler().map((k) => k.adres));
  let atlanan = 0;
  for (const pt of Object.keys(DOSYA)) for (const [slug, f] of Object.entries(HAM_KAPSAM)) {
    const adres = `/puan-turu/${{ SAY: "say", EA: "ea", "SÖZ": "soz", "DİL": "dil", TYT: "tyt" }[pt]}/${slug}/`;
    const g = gecer(say(HAM[pt].filter(f)));
    assert.equal(adresler.has(adres), g, adres);
    if (!g) atlanan++;
  }
  assert.ok(atlanan > 0, "veride ölçüt altı en az bir kesişim beklenir (ör. TYT yurt dışı: 1 program)");
});

test("üniversite türü ve tam burslu sayfaları ham veriyle aynı", () => {
  const t = turSayfalari();
  assert.deepEqual(t.map((x) => x.adres), [...UNI_TURLERI.map((c) => `/universite-turu/${c.slug}/`), "/tam-burslu/"]);
  for (const x of t) {
    const ham = Object.values(HAM).flat().filter(HAM_KAPSAM[x.kapsam.slug]);
    assert.equal(x.kayitlar.length, ham.length, x.adres);
    assert.equal(kumeOzeti(x.kayitlar).uni, say(ham).uni, x.adres);
  }
  assert.equal(t.find((x) => x.kapsam === TAM_BURSLU).kayitlar.every((k) => k.ucret === "Burslu" && k.tur === "Vakıf"), true);
});

test("TYT tanımı veriyle uyumlu: TYT programlarının hepsi 2 yıllık", () => {
  assert.ok(HAM.TYT.length > 0 && HAM.TYT.every((x) => x.sure === 2));
});

test("başlıklar en çok 60 karakter ve tekil; bölüm tablosu her bölümü bir kez içerir", () => {
  const b = kumeler().map((k) => kumeBasligi(k));
  for (const x of b) assert.ok(x.title.length <= 60, x.title);
  assert.equal(new Set(b.map((x) => x.title)).size, b.length);
  assert.equal(new Set(b.map((x) => x.h1)).size, b.length);
  for (const k of kumeler()) assert.equal(tabloCoz(bolumSatirlari(k.kayitlar), "/bolum/").length, kumeOzeti(k.kayitlar).bolum, k.adres);
});

test("site haritası yeni sayfaların hepsini bir kez içerir", () => {
  const h = sitemap().map((x) => new URL(x.url).pathname);
  assert.equal(new Set(h).size, h.length, "haritada tekrar yok");
  for (const a of ["/puan-turu/", ...kumeler().map((k) => k.adres), ...turSayfalari().map((t) => t.adres)]) assert.ok(h.includes(a), a);
});

test("sıkı tablo: sıkıştırılıp çözülen satırlar aynı; varsayılan adres yazılmaz", () => {
  const s = [["Bilgisayar Mühendisliği", "/bolum/bilgisayar-muhendisligi/", "12", "1.234", "500,12 – 300,00"], ["Özel Ad", "/bolum/baska/", "1", "5", "—"]];
  const v = tabloSikistir(s, "/bolum/");
  assert.ok(!v.includes("/bolum/bilgisayar-muhendisligi/") && v.includes("/bolum/baska/"));
  assert.deepEqual(tabloCoz(v, "/bolum/"), s);
  assert.throws(() => tabloSikistir([["A|B", "/x/"]], "/"));
});
