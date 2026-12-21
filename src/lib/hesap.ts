/**
 * YKS hesap motoru: saf işlevler, tarayıcı veya React bağımlılığı yok (birim testi: tests/hesap.test.mjs).
 * Tüm sayılar resmî kaynaktan gelir: public/data/hesap.json (ÖSYM 2026-YKS Sayısal Bilgiler).
 * Başka sitelerin katsayıları kullanılmaz. Sonuçlar "yaklaşık"tır; neden yaklaşık olduğu SAPMA_NOTU'nda yazar.
 */

export type HesapPuanTuru = "TYT" | "SAY" | "EA" | "SÖZ" | "DİL";
/** [puan eşiği, bu puan ve üstündeki aday sayısı]; eşikler büyükten küçüğe */
export type Dagilim = [number, number][];
export interface TestBilgisi { ad: string; soru: number; sonSinif: { ort: number; ss: number }; tum: { ort: number; ss: number } }
/** Kılavuzdaki puan türü ağırlıkları: ham puan = sabit + Σ katsayı × standart puan. Kılavuz gelene kadar null. */
export interface Agirlik { sabit: number; katsayi: Record<string, number> }
export interface HesapVerisi {
  kaynak: string; yil: number;
  testler: Record<string, TestBilgisi>;
  sinavDagilim: Record<HesapPuanTuru, Dagilim>;
  yerlestirmeDagilim: Record<HesapPuanTuru, Dagilim>;
  agirlik: Partial<Record<HesapPuanTuru, Agirlik>> | null;
  /** Standart puanda kullanılan ortalama/sapma grubu (kılavuzdaki tanıma göre koordinatör yazar) */
  standartGrup?: StandartGrup;
  /** Kılavuz Tablo 1C/1E: puan türü → test → yüzde ağırlık (DİL'de "ydt" seçilen dile karşılık gelir) */
  agirlikYuzde?: Partial<Record<HesapPuanTuru, Record<string, number>>>;
  agirlikKaynak?: string;
  /** Ölçek kesin değilse ağırlığın iki ucu (alt, üst): aynı hesapla iki puan verir. Gerçek belgeyle kalibre edilince yok. */
  agirlikAralik?: Partial<Record<HesapPuanTuru, [Agirlik, Agirlik]>>;
  /** 100–500 ölçeği P = a·A + b ve dayanakları; yontem "tahmin" ise sonuç tahmindir */
  olcek?: Partial<Record<HesapPuanTuru, Olcek>>;
  /** Oturumdaki test kitapçıkları: kitapçıktaki soru, geçerli soru, iptal edilen soru (SB doğru cevap grafiklerinden) */
  bolumler?: Bolum[];
}
export interface Olcek {
  a: number; b: number; aralik?: [[number, number], [number, number]]; yontem?: string;
  dayanak?: { ortalamaPuan?: number; tamA?: number; sifirPuan?: number; [k: string]: unknown };
}
export interface Bolum { ad: string; kitapcik: number; gecerli: number; iptal: number; testler: string[] }

/** Veride bölüm yoksa her test kendi kitapçığıdır (iptal yok). Bölümde olmayan testler (YDT) de böyle eklenir. */
export function bolumleriKur(v: Pick<HesapVerisi, "testler" | "bolumler">): Bolum[] {
  const b = [...(v.bolumler ?? [])];
  const icinde = new Set(b.flatMap((x) => x.testler));
  for (const [k, t] of Object.entries(v.testler)) if (!icinde.has(k)) b.push({ ad: t.ad, kitapcik: t.soru, gecerli: t.soru, iptal: 0, testler: [k] });
  return b;
}

/**
 * Kitapçık sınırıyla net. Bir testte en fazla (geçerli soru + bölümdeki iptal) cevap girilebilir, çünkü iptalin
 * hangi alt testte olduğu her zaman bilinmez; net ise ÖSYM hesabındaki gibi geçerli soru sayısını aşamaz.
 */
export function kitapcikNeti(dogru: number, yanlis: number, gecerli: number, iptal = 0): { net: number; sinirli: boolean } | null {
  const n = net(dogru, yanlis, gecerli + iptal);
  if (n == null) return null;
  return n > gecerli ? { net: gecerli, sinirli: true } : { net: n, sinirli: false };
}

/** Bölümdeki tüm testlerin doğru + yanlış toplamı kitapçıktaki soru sayısını aşıyorsa true */
export const bolumTasiyor = (b: Bolum, dy: Record<string, [number, number] | undefined>) =>
  b.testler.reduce((s, k) => s + (dy[k]?.[0] ?? 0) + (dy[k]?.[1] ?? 0), 0) > b.kitapcik;
export type StandartGrup = "sonSinif" | "tum";
/** Veride standartGrup yoksa ya da tanınmıyorsa son sınıf adayların istatistiği */
export const standartGrubu = (v: Pick<HesapVerisi, "standartGrup"> | null | undefined): StandartGrup =>
  v?.standartGrup === "tum" ? "tum" : "sonSinif";

export const SAPMA_NOTU =
  "ÖSYM aday sayılarını 20 puanlık dilimler hâlinde yayımlar. Dilim içindeki puanların sırası tahmin edilir; " +
  "bu yüzden sıra tek sayı değil, bir aralık olarak verilir. Dilim sınırındaki puanlarda sıra resmî tablodaki sayının aynısıdır.";

// ---------- Net ve OBP ----------

/** Net = doğru − yanlış / 4. Geçersiz girişte (negatif, soru sayısını aşan) null. */
export function net(dogru: number, yanlis: number, soru: number): number | null {
  if (![dogru, yanlis, soru].every(Number.isFinite) || dogru < 0 || yanlis < 0 || dogru + yanlis > soru) return null;
  return dogru - yanlis / 4;
}

/** OBP = diploma notu × 5 (diploma 50–100 → OBP 250–500). */
export function obp(diploma: number): number | null {
  if (!Number.isFinite(diploma) || diploma < 50 || diploma > 100) return null;
  return diploma * 5;
}

/** OBP katkısı (ÖSYM 2026-YKS Kılavuzu): OBP × 0,12; önceki yıl bir programa yerleştiyse katsayı yarıya iner, OBP × 0,06 (2026 tercih kılavuzu s.3, md. 1.3). */
export function obpKatkisi(o: number, oncekiYilYerlesti = false): number {
  return o * (oncekiYilYerlesti ? 0.06 : 0.12);
}

/** Yerleştirme puanı = ham puan + OBP katkısı */
export function yerlestirmePuani(ham: number, diploma: number | null, oncekiYilYerlesti = false): number {
  const o = diploma == null ? null : obp(diploma);
  return ham + (o == null ? 0 : obpKatkisi(o, oncekiYilYerlesti));
}

// ---------- Puan → sıra ----------

/** Sıra aralığının göreli genişletme payı (ölçüm: data/DOGRULAMA.md) */
export const ARALIK_PAYI = 1.05;

export interface SiraTahmini {
  /** En olası sıra (doğrusal ve log-doğrusal tahminin ortası) */ tahmin: number;
  /** Aralık: iki enterpolasyon yönteminin verdiği küçük ve büyük değer */ alt: number; ust: number;
  /** Puan tam bir eşikteyse true: sıra tablodaki sayıdır */ kesin: boolean;
  /** Puan tablonun dışında mı: "ustte" = en yüksek eşiğin üstü (sıra ≤ ilk eşikteki sayı) */ disarida: "ustte" | "altta" | null;
  /** Kullanılan dilim [üst eşik, alt eşik] */ dilim: [number, number] | null;
}

/**
 * "X ve üstü" yığınsal dağılımından puanın başarı sırasını tahmin eder.
 * Dilim içinde aday sayısı puanla hem doğrusal hem log-doğrusal değişebilir; ikisi aralığın uçlarıdır.
 */
export function puandanSira(d: Dagilim, puan: number): SiraTahmini | null {
  if (!d.length || !Number.isFinite(puan)) return null;
  const [ilkP, ilkN] = d[0]!, [sonP, sonN] = d[d.length - 1]!;
  if (puan >= ilkP) {
    const kesin = puan === ilkP;
    return { tahmin: ilkN, alt: kesin ? ilkN : 1, ust: ilkN, kesin, disarida: kesin ? null : "ustte", dilim: null };
  }
  if (puan < sonP) return { tahmin: sonN, alt: sonN, ust: sonN, kesin: false, disarida: "altta", dilim: null };
  for (let i = 0; i < d.length - 1; i++) {
    const [p1, n1] = d[i]!, [p2, n2] = d[i + 1]!; // p1 > p2, n1 <= n2
    if (puan > p1 || puan < p2) continue;
    if (puan === p2) return { tahmin: n2, alt: n2, ust: n2, kesin: true, disarida: null, dilim: [p1, p2] };
    if (puan === p1) return { tahmin: n1, alt: n1, ust: n1, kesin: true, disarida: null, dilim: [p1, p2] };
    const t = (p1 - puan) / (p1 - p2); // 0 → üst eşik, 1 → alt eşik
    const dogrusal = n1 + t * (n2 - n1);
    const logd = Math.exp(Math.log(Math.max(n1, 1)) + t * (Math.log(Math.max(n2, 1)) - Math.log(Math.max(n1, 1))));
    // İki yöntemin uçları %5 genişletilir (dilim sınırlarını aşmadan): 40 puanlık dilimde sınamada kapsama %65 → %99
    // (tests/sira_hata.test.mjs, data/DOGRULAMA.md). Gerçek sıra yığınsal tablonun iki eşiği arasında olmak zorundadır.
    const alt = Math.round(Math.max(n1, Math.min(dogrusal, logd) / ARALIK_PAYI)), ust = Math.round(Math.min(n2, Math.max(dogrusal, logd) * ARALIK_PAYI));
    return { tahmin: Math.round((dogrusal + logd) / 2), alt, ust, kesin: false, disarida: null, dilim: [p1, p2] };
  }
  return null;
}

/** Sıradan puana ters dönüşüm (doğrusal): hedef sıraya karşılık gelen yaklaşık puan */
export function siradanPuan(d: Dagilim, sira: number): number | null {
  if (!d.length || !(sira > 0)) return null;
  if (sira <= d[0]![1]) return d[0]![0];
  for (let i = 0; i < d.length - 1; i++) {
    const [p1, n1] = d[i]!, [p2, n2] = d[i + 1]!;
    if (sira >= n1 && sira <= n2) return n2 === n1 ? p2 : p1 - ((sira - n1) / (n2 - n1)) * (p1 - p2);
  }
  return d[d.length - 1]![0];
}

// ---------- Net → ham puan (ağırlıklar kılavuzdan gelince) ----------

/** Standart puan = 50 + 10 × (net − ortalama) / standart sapma. Hangi aday grubunun istatistiği kullanılacağı kılavuza göre seçilir. */
export function standartPuan(n: number, t: TestBilgisi, grup: "sonSinif" | "tum" = "sonSinif"): number {
  const { ort, ss } = t[grup];
  return 50 + (10 * (n - ort)) / ss;
}

/** Ağırlık yoksa null döner: arayüz "resmî ağırlıklar bekleniyor" der. */
export function hamPuan(netler: Record<string, number>, testler: Record<string, TestBilgisi>, a: Agirlik | null | undefined,
  grup: "sonSinif" | "tum" = "sonSinif"): number | null {
  if (!a) return null;
  let p = a.sabit;
  for (const [k, w] of Object.entries(a.katsayi)) {
    const t = testler[k];
    if (!t) return null;
    p += w * standartPuan(netler[k] ?? 0, t, grup);
  }
  return p;
}

/** Ağırlık aralığının iki ucuyla ham puan aralığı [küçük, büyük]; aralık yoksa null */
export function hamAraligi(netler: Record<string, number>, testler: Record<string, TestBilgisi>, uclar: [Agirlik, Agirlik] | null | undefined,
  grup: StandartGrup = "sonSinif"): [number, number] | null {
  if (!uclar) return null;
  const x = hamPuan(netler, testler, uclar[0], grup), y = hamPuan(netler, testler, uclar[1], grup);
  return x == null || y == null ? null : [Math.min(x, y), Math.max(x, y)];
}

/** Puan aralığının iki ucundan gelen sıraları ortadaki tahminle birleştirir: aralık her üçünü de kapsar. */
export function siraAraligi(d: Dagilim, orta: number, uclar: [number, number]): SiraTahmini | null {
  const m = puandanSira(d, orta), a = puandanSira(d, uclar[1]), b = puandanSira(d, uclar[0]);
  if (!m || !a || !b) return m;
  return { ...m, alt: Math.min(m.alt, a.alt, b.alt), ust: Math.max(m.ust, a.ust, b.ust), kesin: false };
}

export interface NetOnerisi { artis: Record<string, number>; yeniPuan: number }
/**
 * "Hedefe kaç net?": mevcut netlerle hedef puan arasındaki farkı kapatan birkaç somut seçenek.
 * Önce tek test (kalan soru sayısına sığıyorsa), sonra iki testin dengeli birleşimi. Artışlar 0,25 net adımlıdır.
 */
export function hedefeNet(netler: Record<string, number>, hedef: number, testler: Record<string, TestBilgisi>,
  a: Agirlik | null | undefined, grup: "sonSinif" | "tum" = "sonSinif", enFazla = 4): NetOnerisi[] {
  const simdi = hamPuan(netler, testler, a, grup);
  if (simdi == null || !a) return [];
  const fark = hedef - simdi;
  if (fark <= 0) return [{ artis: {}, yeniPuan: simdi }];
  const verim = (k: string) => (a.katsayi[k]! * 10) / testler[k]![grup].ss; // 1 netin puana etkisi
  const kalan = (k: string) => testler[k]!.soru - (netler[k] ?? 0);
  const yukari = (x: number) => Math.ceil(x * 4) / 4;
  const puanla = (artis: Record<string, number>) =>
    hamPuan(Object.fromEntries(Object.keys(testler).map((k) => [k, (netler[k] ?? 0) + (artis[k] ?? 0)])), testler, a, grup)!;
  const aday = Object.keys(a.katsayi).filter((k) => a.katsayi[k]! > 0 && testler[k]).sort((x, y) => verim(y) - verim(x));
  const sonuc: NetOnerisi[] = [];
  for (const k of aday) {
    const g = yukari(fark / verim(k));
    if (g <= kalan(k)) sonuc.push({ artis: { [k]: g }, yeniPuan: puanla({ [k]: g }) });
  }
  for (let i = 0; i < aday.length; i++) for (let j = i + 1; j < aday.length; j++) {
    const x = aday[i]!, y = aday[j]!, v = verim(x) + verim(y);
    const g1 = yukari((fark / v)), g2 = g1; // eşit net artışı
    if (g1 <= kalan(x) && g2 <= kalan(y)) sonuc.push({ artis: { [x]: g1, [y]: g2 }, yeniPuan: puanla({ [x]: g1, [y]: g2 }) });
  }
  // Tek ya da iki test yetmiyorsa: tüm testlerde kalan sorunun aynı oranı (0,25 adım), ikiye bölerek en küçük oran
  if (!sonuc.some((s) => s.yeniPuan >= hedef - 1e-9)) {
    const dagit = (r: number) => Object.fromEntries(aday.map((k) => [k, Math.min(kalan(k), yukari(kalan(k) * r))]).filter(([, x]) => (x as number) > 0));
    if (puanla(dagit(1)) >= hedef - 1e-9) {
      let lo = 0, hi = 1;
      for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (puanla(dagit(m)) >= hedef - 1e-9) hi = m; else lo = m; }
      const artis = dagit(hi); sonuc.push({ artis, yeniPuan: puanla(artis) });
    }
  }
  return sonuc.filter((s) => s.yeniPuan >= hedef - 1e-9)
    .sort((p, q) => Object.values(p.artis).reduce((s, v) => s + v, 0) - Object.values(q.artis).reduce((s, v) => s + v, 0))
    .slice(0, enFazla);
}

// ---------- Kılavuzun ara değeri: ağırlıklı standart puan (A-PT) ----------

/** Puan türünün yüzde ağırlıkları, "ydt" anahtarı seçilen dilin testine çevrilmiş olarak */
export function ptAgirliklari(v: Pick<HesapVerisi, "agirlikYuzde">, pt: HesapPuanTuru, dil = "ydt_ing"): Record<string, number> | null {
  const a = v.agirlikYuzde?.[pt];
  return a ? Object.fromEntries(Object.entries(a).map(([k, w]) => [k === "ydt" ? dil : k, w])) : null;
}

/**
 * A-PT = Σ (yüzde ağırlık ÷ 100) × standart puan (2026-YKS Kılavuzu 3.10.1). ÖSYM bu değeri 100–500 aralığına
 * doğrusal dönüştürür; sabitleri yayımlanmadığı için A-PT puan değildir, yalnızca ara değerdir. Eksik test varsa null.
 */
export function agirlikliStandart(netler: Record<string, number>, testler: Record<string, TestBilgisi>, w: Record<string, number> | null,
  grup: StandartGrup = "sonSinif"): number | null {
  if (!w) return null;
  let t = 0;
  for (const [k, y] of Object.entries(w)) {
    const x = testler[k];
    if (!x) return null;
    t += (y / 100) * standartPuan(netler[k] ?? 0, x, grup);
  }
  return t;
}

/** 1 fazla netin A-PT'ye etkisi = (ağırlık ÷ 100) × 10 ÷ standart sapma; büyükten küçüğe. Dönüşüm doğrusal olduğu için sıralama puanda da aynıdır. */
export function netDegerleri(testler: Record<string, TestBilgisi>, w: Record<string, number> | null, grup: StandartGrup = "sonSinif") {
  if (!w) return [];
  return Object.entries(w).filter(([k]) => testler[k]).map(([k, y]) => ({ test: k, etki: ((y / 100) * 10) / testler[k]![grup].ss }))
    .sort((a, b) => b.etki - a.etki);
}
