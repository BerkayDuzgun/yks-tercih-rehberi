import { sade, type Program } from "./data";
import { kisaltma, kisaltmaTesti, type Kisaltma } from "./kisaltma";

/**
 * Arama: aksan ve büyük/küçük harf duyarsız (data.ts sade()), kısaltma tablosu (kisaltma.ts) ve
 * hafif yazım hatası toleransı. ≥5 harfli bir sözcük hiçbir kayıtta alt dize olarak geçmiyorsa,
 * verinin sözcük kümesinde 1 düzenleme (ekleme, silme, değiştirme, komşu yer değiştirme) uzaklığındaki
 * sözcüklerle (ya da yazılmakta olan sözcüğün başıyla) eşleşir: "bilgisyar" → "bilgisayar".
 */
interface Dizin { hepsi: string; sozcuk: string[] }
const dizinler = new WeakMap<readonly Program[], Dizin>();

function dizin(veri: readonly Program[]): Dizin {
  let d = dizinler.get(veri);
  if (!d) {
    const s = new Set<string>();
    for (const p of veri) for (const w of p.ara.split(/[^\p{L}\p{N}]+/u)) if (w.length >= 4 && !/^\d+$/.test(w)) s.add(w);
    // Tüm kayıtları tek metinde tutmak "hiçbir kayıtta geçmiyor mu?" sorusunu tek includes ile yanıtlar
    d = { hepsi: veri.map((p) => p.ara).join("\n"), sozcuk: [...s] };
    dizinler.set(veri, d);
  }
  return d;
}

/** Dizini boşta önceden kurar (~30–50 ms): ilk yazım hatalı aramada gecikme olmasın */
export const dizinHazirla = (veri: readonly Program[]) => { dizin(veri); };

/** a ile b arasında en çok 1 düzenleme var mı (Damerau: komşu harf yer değişimi de 1 sayılır) */
function birFark(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

/** Yazım hatalı sözcüğe yakın gerçek sözcükler; sözcüğün başı da sayılır (yazılırken "bilgisy" → "bilgisayar") */
function yakinlar(w: string, d: Dizin): string[] {
  const r: string[] = [];
  for (const x of d.sozcuk) {
    if (x.length < w.length - 1) continue;
    if (birFark(w, x)) { r.push(x); continue; }
    // Önek: sözcüğün w uzunluğu ±1 kadar başı
    if (x.length > w.length + 1 && (birFark(w, x.slice(0, w.length)) || birFark(w, x.slice(0, w.length + 1)) || birFark(w, x.slice(0, w.length - 1)))) r.push(x);
  }
  return r.slice(0, 12);
}

/** Arama anahtarının fakülte ve koddan önceki kısmı: program, üniversite, şehir (data.ts: sade(ad uni sehir fak kod); sade uzunluğu korur) */
export const adKismi = (p: Pick<Program, "ara" | "ad" | "uni" | "sehir">) => p.ara.slice(0, p.ad.length + p.uni.length + p.sehir.length + 2);

export interface Sozcuk {
  /** Sade biçimli sorgu sözcüğü */ w: string;
  /** Kısaltmaysa karşılığı */ k: Kisaltma | null;
  /** Yazım hatası düzeltmesiyle eşleştiyse önerilen sözcükler */ duzeltme: string[];
  test: (p: Program) => boolean;
  /** Fakülte adı dışında (program adı, üniversite, şehir, kod) eşleşiyor mu: yalnız fakülte adından gelenler ayrı gösterilir */
  adda: (p: Program) => boolean;
}

/** Fakülte adı çıkarılmış arama metni: program + üniversite + şehir + kod */
const adMetni = (p: Program) => `${adKismi(p)} ${p.kod}`;

/** Sorgudaki her sözcük: kısaltmaysa (odtü, ceng, tıp…) karşılığıyla, değilse metin içinde aranır; gerekirse yazım toleransı */
/** Aramayı daraltmayan dolgu sözcükleri ("Ankara'da hemşirelik bölümü"); veride geçmiyorlarsa atlanır */
const DOLGU = new Set(["bolum", "bolumu", "bolumleri", "programi", "programlari", "taban", "tabani", "puan", "puani", "puanlari", "siralama", "siralamasi", "basari", "sirasi", "okumak", "istiyorum", "nerede", "hangi", "ve", "ile", "icin"]);
/**
 * Ad tamlaması: "mühendislik" ↔ "mühendisliği", "öğretmenlik" ↔ "öğretmenliği". Program adı hep tamlama ekiyle
 * yazılır ("Bilgisayar Mühendisliği"); yalın biçim yalnızca fakülte adında geçer ("Mühendislik Fakültesi").
 * İki biçim birlikte aranır: tek ek yüzünden mühendislik programları kaybolmasın.
 */
export function tamlama(w: string): string | null {
  const m = /^(\p{L}{3,})(lik|luk)$/u.exec(w);
  if (m) return `${m[1]}${m[2] === "lik" ? "ligi" : "lugu"}`;
  const n = /^(\p{L}{3,})(ligi|lugu)$/u.exec(w);
  return n ? `${n[1]}${n[2] === "ligi" ? "lik" : "luk"}` : null;
}
/** "izmirde", "ankaradan": bulunma/ayrılma eki; kök veride geçiyorsa kök aranır */
const EK = /^(\p{L}{3,}?)(?:da|de|ta|te|dan|den|tan|ten)$/u;

export function sozcukler(q: string, veri: readonly Program[] | null): Sozcuk[] {
  // Kesme işaretinden sonraki ek atılır ("Ankara'da" → ankara); noktalama sözcük ayırır ("odtü," "tıp." "elektrik-elektronik"); % korunur ("%50 indirimli")
  // Boş aramada dizin kurulmaz: açılışta ana iş parçacığını yormasın (sonuç zaten boş)
  if (!/[\p{L}\p{N}%]/u.test(q)) return [];
  const d = veri ? dizin(veri) : null;
  const fakulteAraniyor = /fakulte/.test(sade(q));
  return sade(q.replace(/['’‘`´]\p{L}*/gu, "")).split(/[^\p{L}\p{N}%]+/u).filter(Boolean)
    .filter((w, _, hepsi) => hepsi.length === 1 || !DOLGU.has(w) || !!d?.hepsi.includes(w))
    .map((w0) => {
    const kok = d && !d.hepsi.includes(w0) ? EK.exec(w0)?.[1] : undefined;
    const w = kok && d!.hepsi.includes(kok) ? kok : w0;
    const k = kisaltma(w), kt = kisaltmaTesti(w);
    if (kt) return { w, k, duzeltme: [], test: kt, adda: kt };
    const es = tamlama(w), esVar = !!es && (!d || d.hepsi.includes(es));
    // Tamlamalı sözcük ("mühendislik") fakülte adında aranmaz: "Mühendislik ve Doğa Bilimleri Fakültesi"ndeki Fizik gelmesin.
    // Sorguda "fakülte" geçiyorsa kullanıcı fakülteyi arıyordur: tüm anahtar
    const alan = esVar && !fakulteAraniyor ? adKismi : (p: Program) => p.ara;
    const duz = esVar ? (p: Program) => alan(p).includes(w) || alan(p).includes(es!) : (p: Program) => p.ara.includes(w);
    // Sorguda "fakülte" varsa fakülte adı aranan şeydir: ayrı gösterilmez
    const adda = fakulteAraniyor ? duz : esVar ? (p: Program) => adMetni(p).includes(w) || adMetni(p).includes(es!) : (p: Program) => adMetni(p).includes(w);
    if (!d || w.length < 5 || !/^\p{L}+$/u.test(w)) return { w, k, duzeltme: [], test: duz, adda };
    if (d.hepsi.includes(w) || esVar) return { w, k, duzeltme: [], test: duz, adda };
    const y = yakinlar(w, d);
    if (!y.length) return { w, k, duzeltme: [], test: duz, adda };
    return { w, k, duzeltme: y, test: (p: Program) => y.some((x) => p.ara.includes(x)),
      adda: fakulteAraniyor ? (p: Program) => y.some((x) => p.ara.includes(x)) : (p: Program) => y.some((x) => adMetni(p).includes(x)) };
  });
}

// ── Sıralama: kart görünümündeki seçim ve tablo başlıkları aynı ölçütleri kullanır ──
export const SIRALAMA_OLCUTLERI = ["sira", "puan", "uni", "ad", "sehir", "tur", "kont", "durum"] as const;
export type Sirala = (typeof SIRALAMA_OLCUTLERI)[number];
export type Yon = "artan" | "azalan";
/** Ölçütün doğal yönü: puan ve kontenjan büyükten küçüğe, diğerleri küçükten büyüğe / A→Z */
export const dogalYon = (k: Sirala): Yon => (k === "puan" || k === "kont" ? "azalan" : "artan");

const TR = new Intl.Collator("tr");
/** guvenliUyari: sıra Güvenli ama puan aynı yılın tabanının altında (puanKiyas.ts) — güvenlilerin sonunda */
const DURUM_SIRA = { guvenli: 0, guvenliUyari: 0.5, hedef: 1, surpriz: 2, baraj: 3 } as const;

/**
 * Kararlı sıralama. Kontenjanı dolmayan / yeni açılan programlar (geride) ve değeri bilinmeyenler
 * her yönde en altta kalır.
 */
export function sirala(veri: readonly Program[], k: Sirala, yon: Yon, ctx: {
  geride: (p: Program) => boolean; durum: (p: Program) => keyof typeof DURUM_SIRA | null;
}): Program[] {
  const t = yon === "artan" ? 1 : -1;
  const g = (p: Program) => (ctx.geride(p) ? 1 : 0);
  const sayisal = (al: (p: Program) => number | null) => (a: Program, b: Program) => {
    const x = al(a), y = al(b);
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
    return (x - y) * t;
  };
  const metin = (al: (p: Program) => string) => (a: Program, b: Program) => TR.compare(al(a), al(b)) * t;
  const sonSira = sayisal((p) => p.sira);
  // Eşitlik bozucu: yönden bağımsız, son yerleşen sırası küçükten büyüğe, bilinmeyen sonda
  const bozucu = (a: Program, b: Program) => (a.sira ?? Number.MAX_SAFE_INTEGER) - (b.sira ?? Number.MAX_SAFE_INTEGER);
  const ana: Record<Sirala, (a: Program, b: Program) => number> = {
    sira: sonSira,
    puan: sayisal((p) => p.son.min),
    kont: sayisal((p) => p.son.kont),
    uni: (a, b) => metin((p) => p.uni)(a, b) || TR.compare(a.ad, b.ad),
    ad: (a, b) => metin((p) => p.ad)(a, b) || TR.compare(a.uni, b.uni),
    sehir: (a, b) => metin((p) => p.sehir)(a, b) || TR.compare(a.uni, b.uni),
    tur: (a, b) => metin((p) => p.tur)(a, b) || TR.compare(a.uni, b.uni),
    durum: (a, b) => {
      const x = ctx.durum(a), y = ctx.durum(b);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      return (DURUM_SIRA[x] - DURUM_SIRA[y]) * t;
    },
  };
  const f = ana[k];
  // Ölçüt eşitse son yerleşen sırası belirler (kararlı ve öngörülebilir)
  return [...veri].sort((a, b) => g(a) - g(b) || f(a, b) || bozucu(a, b));
}
