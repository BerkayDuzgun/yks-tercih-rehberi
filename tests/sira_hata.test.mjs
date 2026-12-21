// Puan → sıra aralığının hata payı: node --test tests/sira_hata.test.mjs
// Yöntem: hesap.json'daki her yığınsal dağılımda bir iç eşik çıkarılır (40 puanlık dilim kalır), o eşiğin
// puanı için puandanSira çağrılır ve tablodaki gerçek sayıyla karşılaştırılır. Sonuçlar data/DOGRULAMA.md'de.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { puandanSira } from "../src/lib/hesap.ts";
import { siraHataPayi } from "../scripts/dogrula_bagimsiz.mjs";

const H = JSON.parse(readFileSync(new URL("../public/data/hesap.json", import.meta.url), "utf8"));
const TABLOLAR = { sinavDagilim: H.sinavDagilim, yerlestirmeDagilim: H.yerlestirmeDagilim };
const yz = (x) => (x * 100).toFixed(1) + " %";

test("eşik noktalarında sıra tablodaki sayıya birebir eşit (iki dağılım, beş puan türü)", () => {
  let n = 0;
  for (const [ad, t] of Object.entries(TABLOLAR)) for (const [pt, d] of Object.entries(t)) for (const [p, sayi] of d) {
    const s = puandanSira(d, p);
    assert.equal(s.tahmin, sayi, `${ad} ${pt} ${p}`);
    assert.equal(s.alt, sayi); assert.equal(s.ust, sayi); assert.equal(s.kesin, true);
    n++;
  }
  assert.equal(n, Object.values(TABLOLAR).flatMap((t) => Object.values(t)).reduce((s, d) => s + d.length, 0));
});

test("dilim içinde: komşu eşikler arasında, alt ≤ tahmin ≤ üst", () => {
  for (const [ad, t] of Object.entries(TABLOLAR)) for (const [pt, d] of Object.entries(t)) for (let i = 0; i < d.length - 1; i++) {
    const [p1, n1] = d[i], [p2, n2] = d[i + 1];
    for (const q of [0.1, 0.25, 0.5, 0.75, 0.9]) {
      const s = puandanSira(d, p1 - q * (p1 - p2));
      assert.ok(s.alt >= n1 && s.ust <= n2, `${ad} ${pt} ${p1}-${p2} q=${q}`);
      assert.ok(s.alt <= s.tahmin && s.tahmin <= s.ust, `${ad} ${pt} ${p1}-${p2} q=${q}`);
      assert.equal(s.kesin, false);
    }
  }
});

test("bir eşik çıkarılınca (40 puanlık dilim) tahmin hatası ve aralık kapsaması", (t) => {
  const { vakalar, ozet } = siraHataPayi(H, puandanSira);
  const beklenen = Object.values(TABLOLAR).flatMap((x) => Object.values(x)).reduce((s, d) => s + d.length - 2, 0);
  assert.equal(vakalar.length, beklenen);
  const o = ozet(vakalar);
  t.diagnostic(`vaka ${o.n}; [alt, üst] kapsadı ${o.kapsanan} (${yz(o.kapsanan / o.n)}); %5 payla ${yz(o.kapsama[0.05] / o.n)}, %10 payla ${yz(o.kapsama[0.1] / o.n)}`);
  t.diagnostic(`tahmin göreli hata: medyan ${yz(o.medyan)}, %90 ${yz(o.p90)}, en kötü ${yz(o.enKotu)}; gereken pay %90 ${yz(o.pay90)}, %95 ${yz(o.pay95)}, en kötü ${yz(o.payMax)}`);
  for (const v of vakalar) {
    assert.ok(Number.isFinite(v.gorHata) && v.gorHata >= 0);
    assert.ok(v.alt <= v.tahmin && v.tahmin <= v.ust, `${v.grup} ${v.pt} ${v.puan}`);
  }
  // Gerileme bekçileri (2026 verisiyle ölçülen: medyan %1,8; %5 payla kapsama %99,0)
  assert.ok(o.medyan < 0.05, `medyan göreli hata ${yz(o.medyan)}`);
  assert.ok(o.kapsama[0.05] / o.n >= 0.95, `%5 payla kapsama ${yz(o.kapsama[0.05] / o.n)}`);
  // puandanSira artık ARALIK_PAYI (%5) ile genişletiyor: yerleşik aralığın kendisi de en az %95 kapsamalı
  assert.ok(o.kapsanan / o.n >= 0.95, `yerleşik aralık kapsaması ${yz(o.kapsanan / o.n)}`);
  const buyuk = ozet(vakalar.filter((v) => v.gercek >= 1000));
  t.diagnostic(`gerçek sıra ≥ 1.000: ${buyuk.n} vaka, medyan ${yz(buyuk.medyan)}, %90 ${yz(buyuk.p90)}, en kötü ${yz(buyuk.enKotu)}, %5 payla kapsama ${yz(buyuk.kapsama[0.05] / buyuk.n)}`);
  assert.ok(buyuk.p90 < 0.15, `sıra ≥ 1.000 için %90 göreli hata ${yz(buyuk.p90)}`);
});
