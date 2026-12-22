// Arama sözcük mantığı: node --import ./tests/ts-yukle.mjs --test tests/arama.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { adKismi, sozcukler, tamlama } from "../src/lib/arama.ts";
import { sade } from "../src/lib/data.ts";

/** Sınama için en küçük program kaydı: arama anahtarı uygulamadaki gibi kurulur */
const P = (ad, uni, sehir, fak, ek = {}) => ({ kod: String(Math.random()).slice(2, 11), ad, uni, sehir, fak, tur: "Devlet", pt: "SAY", ucret: null, dil: null, sure: 4, kosul: [],
  yillar: [], son: { yil: 2026, kont: 10, yer: 10, min: 400, max: 450, sira: null }, sira: 100000, baraj: null, yeni: false, ...ek,
  ara: sade(`${ad} ${uni} ${sehir} ${fak}`) });
const VERI = [
  P("Bilgisayar Mühendisliği", "Ankara Üniversitesi", "Ankara", "Mühendislik Fakültesi"),
  P("Matematik", "Gebze Teknik Üniversitesi", "Kocaeli", "Mühendislik ve Doğa Bilimleri Fakültesi"),
  P("Biyomühendislik", "Yıldız Teknik Üniversitesi", "İstanbul", "Kimya-Metalurji Fakültesi"),
  P("Sınıf Öğretmenliği", "Gazi Üniversitesi", "Ankara", "Gazi Eğitim Fakültesi"),
  P("Hemşirelik", "Iğdır Üniversitesi", "Iğdır", "Sağlık Bilimleri Fakültesi"),
  P("Hukuk", "Isparta Uygulamalı Bilimler Üniversitesi", "Isparta", "Hukuk Fakültesi"),
  P("İşletme", "İzmir Ekonomi Üniversitesi", "İzmir", "İşletme Fakültesi"),
  P("Halkla İlişkiler", "Ankara Üniversitesi", "Ankara", "İletişim Fakültesi"),
];
const bul = (q) => { const s = sozcukler(q, VERI); return VERI.filter((p) => s.every((x) => x.test(p))).map((p) => p.ad); };

test("tamlama: -lik/-luk ↔ -liği/-luğu (sade biçimde), kenar durumlar", () => {
  assert.equal(tamlama("muhendislik"), "muhendisligi");
  assert.equal(tamlama("muhendisligi"), "muhendislik");
  assert.equal(tamlama("ogretmenligi"), "ogretmenlik");
  assert.equal(tamlama("hukuk"), null, "kök 'hu' + 'kuk': ek değil");
  assert.equal(tamlama("lik"), null, "yalnız ek");
  assert.equal(tamlama("ilik"), null, "kök üç harften kısa");
  assert.equal(tamlama("bilgisayar"), null);
});

test("mühendislik ve mühendisliği aynı programları bulur; büyük İ/ı farkı yok", () => {
  const a = bul("mühendislik"), b = bul("mühendisliği");
  assert.deepEqual(a.sort(), b.sort());
  assert.ok(a.includes("Bilgisayar Mühendisliği") && a.includes("Biyomühendislik"));
  assert.ok(!a.includes("Matematik"), "fakülte adındaki Mühendislik sayılmaz (Mühendislik ve Doğa Bilimleri Fakültesi)");
  assert.ok(bul("mühendislik fakültesi").includes("Matematik"), "fakülte aranıyorsa fakülte adı da aranır");
  assert.deepEqual(bul("Bilgisayar"), ["Bilgisayar Mühendisliği"], "tamlamasız sözcük eskisi gibi");
  assert.deepEqual(bul("MÜHENDİSLİĞİ").sort(), a.sort(), "büyük harf ve noktalı İ");
  assert.deepEqual(bul("MUHENDISLIGI").sort(), a.sort(), "şapkasız ve noktasız I");
  assert.deepEqual(bul("öğretmenlik"), ["Sınıf Öğretmenliği"], "yalın biçim tamlamalı adı bulur");
});

test("bulunma/ayrılma eki sökülür: Ankara'da, ANKARADAN, Iğdır'da, ısparta'da", () => {
  assert.deepEqual(bul("hemşirelik Iğdır'da"), ["Hemşirelik"]);
  assert.deepEqual(bul("ANKARADAN hukuk"), [], "Ankara'da hukuk yok");
  assert.deepEqual(bul("Ankara'da mühendislik"), ["Bilgisayar Mühendisliği"]);
  assert.deepEqual(bul("ankarada").sort(), ["Bilgisayar Mühendisliği", "Halkla İlişkiler", "Sınıf Öğretmenliği"]);
  assert.deepEqual(bul("ıspartada hukuk"), ["Hukuk"], "küçük ı ile başlayan şehir adı");
  assert.deepEqual(bul("İZMİR’DE"), ["İşletme"], "tipografik kesme işareti ve büyük İ");
});

test("ek sökme kökü veride yoksa sözcüğe dokunmaz; dolgu sözcükleri atılır", () => {
  // "ilişkilerde" → kök "ilişkiler" veride var; "aydede" → kök "ayde" yok: sözcük olduğu gibi aranır (sonuç boş)
  assert.deepEqual(bul("ilişkilerde"), ["Halkla İlişkiler"]);
  assert.deepEqual(bul("aydede"), []);
  assert.deepEqual(bul("hukuk bölümü taban puanları"), ["Hukuk"]);
});

test("adKismi gerçek veride program + üniversite + şehir kısmını keser (sade uzunluğu korur)", () => {
  const o = JSON.parse(readFileSync(new URL("../public/data/ortak.json", import.meta.url), "utf8"));
  let n = 0;
  for (const pt of ["say", "ea", "soz", "dil", "tyt"]) for (const x of JSON.parse(readFileSync(new URL(`../public/data/${pt}.json`, import.meta.url), "utf8"))) {
    const [ad, uni, fak] = [x[3], o.universiteler[x[1]][0], o.fakulteler[x[2]]];
    for (const sehir of [o.universiteler[x[1]][2], "Iğdır", "İstanbul"]) {
      const p = { ad, uni, sehir, ara: sade(`${ad} ${uni} ${sehir} ${fak} ${x[0]}`) };
      assert.equal(adKismi(p), sade(`${ad} ${uni} ${sehir}`)); n++;
    }
  }
  assert.ok(n > 60000);
});
