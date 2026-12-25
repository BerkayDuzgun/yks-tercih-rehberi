/**
 * Statik açılış sayfalarının verisi. Yalnızca derlemede çalışır (public/data'yı diskten okur); istemciye taşınmaz.
 * Her sayı public/data'daki resmî değerdir; burada tahmin ya da ek bilgi üretilmez.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PUAN_TURLERI, PUAN_YILI, SIRA_YILI, dolmadi, type PuanTuru, type Yil } from "./data";
import { puan, sayi } from "./bicim";
import { SITE } from "./site";
import { programIli } from "./il";
import { bolumAdi, slug } from "./slug";
import { kac } from "./baglanti";

/** sehir: üniversitenin merkezi; il: programın şehri (lib/il.ts) */
export interface Kayit { kod: string; uni: string; tur: string; sehir: string; il: string; ad: string; bolum: string; ek: string; pt: PuanTuru; sure: number; /** ÖSYM ücret etiketi (Burslu, %50 İndirimli …); devlette etiketsizler "Ücretsiz" */ ucret: string | null; yillar: Yil[]; sira: number | null; baraj: number | null; yeni: boolean }
export interface Grup { ad: string; slug: string; kayitlar: Kayit[] }
const DOSYA: Record<PuanTuru, string> = { TYT: "tyt", SAY: "say", EA: "ea", "SÖZ": "soz", "DİL": "dil" };
type Satir = [string, number, number, string, string | null, string | null, number, number[], [number, number, number, number | null, number | null, number | null][], number | null, number | null, boolean?];
const oku = <T,>(ad: string) => JSON.parse(readFileSync(join(process.cwd(), "public", "data", `${ad}.json`), "utf8")) as T;

let bellek: { uniler: Grup[]; bolumler: Grup[]; iller: Grup[] } | null = null;
export function gruplar() {
  if (bellek) return bellek;
  const o = oku<{ universiteler: [string, string, string][]; fakulteler: string[] }>("ortak");
  const hepsi = PUAN_TURLERI.flatMap((pt) => oku<Satir[]>(DOSYA[pt]).map(([kod, u, f, ad, ucret, , sure, , y, baraj, sira, yeni]): Kayit => {
    const [uni, tur, sehir] = o.universiteler[u]!, bolum = bolumAdi(ad);
    return { kod, uni, tur, sehir, il: programIli(sehir, o.fakulteler[f]!, ad), ad, bolum, ek: ad.slice(bolum.length).trim(), pt, sure, ucret, sira, baraj, yeni: yeni === true,
      yillar: y.map(([yil, kont, yer, min, max, s]) => ({ yil, kont, yer, min, max, sira: s })) };
  }));
  const grupla = (al: (k: Kayit) => string): Grup[] => {
    const m = new Map<string, Kayit[]>();
    for (const k of hepsi) { const a = al(k); (m.get(a) ?? m.set(a, []).get(a)!).push(k); }
    const g = [...m].map(([ad, kayitlar]) => ({ ad, slug: slug(ad), kayitlar: kayitlar.sort(siraya) })).sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
    if (new Set(g.map((x) => x.slug)).size !== g.length) throw new Error("Açılış sayfası adresleri çakışıyor");
    return g;
  };
  return (bellek = { uniler: grupla((k) => k.uni), bolumler: grupla((k) => k.bolum), iller: grupla((k) => k.il) });
}
export const enSon = (k: Kayit) => k.yillar.find((y) => y.yil === PUAN_YILI);
const siraya = (a: Kayit, b: Kayit) => (a.sira ?? Infinity) - (b.sira ?? Infinity) || (enSon(b)?.min ?? 0) - (enSon(a)?.min ?? 0) || a.kod.localeCompare(b.kod);

/** Bir iki programlık bölüm sayfası tek başına zayıf içeriktir: açılır ama dizine ve sitemap'e girmez */
const DIZIN_ESIGI = 3;
export const dizine = (g: Grup) => g.kayitlar.length >= DIZIN_ESIGI;

/**
 * Şehir + bölüm sayfası yalnızca gerçek bir karşılaştırma varsa açılır: o şehirde en az 3 üniversitede toplam en az 5 program.
 * Daha azı üniversite sayfasının alt kümesi olur (ince içerik); böyle kesişimler hiç üretilmez.
 */
const IL_BOLUM_PROGRAM = 5, IL_BOLUM_UNI = 3;
let ilBellek: Map<string, Grup[]> | null = null;
/** Bir şehrin eşiği geçen bölümleri (çok programlıdan aza); anahtar şehir slug'ı */
export function ilBolumleri(il: Grup): Grup[] {
  if (!ilBellek) {
    ilBellek = new Map();
    for (const i of gruplar().iller) {
      const m = new Map<string, Kayit[]>();
      for (const k of i.kayitlar) (m.get(k.bolum) ?? m.set(k.bolum, []).get(k.bolum)!).push(k);
      ilBellek.set(i.slug, [...m].filter(([, k]) => k.length >= IL_BOLUM_PROGRAM && new Set(k.map((x) => x.uni)).size >= IL_BOLUM_UNI)
        .map(([ad, kayitlar]) => ({ ad, slug: slug(ad), kayitlar })).sort((a, b) => b.kayitlar.length - a.kayitlar.length || a.ad.localeCompare(b.ad, "tr")));
    }
  }
  return ilBellek.get(il.slug) ?? [];
}
/** Bir bölümün kendi sayfası olan şehirleri */
export const bolumIlleri = (b: Grup) => gruplar().iller.map((il) => [il, ilBolumleri(il).find((x) => x.ad === b.ad)] as const)
  .filter((x): x is readonly [Grup, Grup] => !!x[1]).sort((a, b2) => b2[1].kayitlar.length - a[1].kayitlar.length);
/** Başlıkta kısa şehir adı: "KKTC – Girne" → "Girne", "Bakü – Azerbaycan" → "Bakü" */
export const slugSehir = (s: string) => slug(s);
export const IL_KURALI = "Programlar, ÖSYM kaydında fakülte ya da program adında açıkça yazan ile; yazmıyorsa üniversitenin merkezinin bulunduğu şehre göre sayılır.";
/** Şehir ile merkez farkı: [üniversite, merkez, bu şehirdeki program] (dışarıdan gelen) ve [üniversite, başka şehirdeki program] (dışarı giden) */
export function yerleskeFarki(il: Grup) {
  const gelen = new Map<string, [string, number]>();
  for (const x of il.kayitlar) if (x.sehir !== il.ad) { const v = gelen.get(x.uni) ?? [x.sehir, 0]; v[1]++; gelen.set(x.uni, v); }
  const giden = new Map<string, number>();
  for (const u of gruplar().uniler) for (const x of u.kayitlar) if (x.sehir === il.ad && x.il !== il.ad) giden.set(x.uni, (giden.get(x.uni) ?? 0) + 1);
  return { gelen: [...gelen].map(([u, [m, n]]) => ({ uni: u, merkez: m, n })), giden: [...giden].map(([uni, n]) => ({ uni, n })) };
}
/** Üniversitenin başka şehirlerdeki programları (fakülte/program adına göre): [şehir, adet] */
export const digerIller = (u: Grup) => [...u.kayitlar.reduce((m, x) => (x.il !== x.sehir ? m.set(x.il, (m.get(x.il) ?? 0) + 1) : m), new Map<string, number>())];
export const sehirAdi = (s: string) => s.replace(/^KKTC – /, "").replace(/ – .*$/, "");

/** 60 karaktere sığan en açıklayıcı başlık */
export function baslikSec(ad: string) {
  const kisa = ad.replace(/ Üniversitesi$/, " Üni.").replace(/ Meslek Yüksekokulu$/, " MYO");
  // Arama kalıbı: "<ad> taban puanları 2026", "<ad> başarı sıralaması"
  const aday = [ad, kisa].flatMap((x) => [`${x} taban puanları ${PUAN_YILI} ve başarı sıralaması – ${SITE.name}`, `${x} taban puanları ${PUAN_YILI} ve başarı sıralaması`,
    `${x} taban puanları ${PUAN_YILI}, başarı sıralaması`, `${x} taban puanları ${PUAN_YILI} – ${SITE.name}`, `${x} taban puanları ${PUAN_YILI}`, `${x} taban puanları`]);
  return aday.find((x) => x.length <= 60) ?? ad;
}
/** 155 karaktere sığana kadar sondaki cümleleri bırakır */
export function aciklamaSec(...cumle: string[]) {
  let s = "";
  for (const c of cumle) if ((s ? s.length + 1 : 0) + c.length <= 155) s = s ? `${s} ${c}` : c;
  return s;
}

/** Adında "KKTC Uyruklu" ya da "M.T.O.K." geçen programlar yalnızca belirli adaylara açıktır: sıra ve taban aralıklarının uçlarına katılmaz */
export const ozelProgram = (k: Kayit) => /\((KKTC Uyruklu|M\.T\.O\.K\.)\)/.test(k.ek);
export const OZEL_NOTU = "Adında “KKTC Uyruklu” ya da “M.T.O.K.” geçen programlar program ve kontenjan sayılarında var, sıra ve taban aralıklarına katılmadı.";
export interface Ozet { program: number; kontenjan: number; enIyi: Kayit | null; enGenis: Kayit | null; siraYok: number; dolmayan: number }
export function ozet(k: Kayit[]): Ozet {
  const s = k.filter((x) => x.sira != null), u = s.filter((x) => !ozelProgram(x));
  return { program: k.length, kontenjan: k.reduce((t, x) => t + (enSon(x)?.kont ?? 0), 0), enIyi: u[0] ?? null, enGenis: u.length > 1 ? u[u.length - 1]! : null,
    siraYok: k.length - s.length, dolmayan: k.filter((x) => { const y = enSon(x); return !!y && dolmadi(y); }).length };
}
export const turler = (k: Kayit[]) => PUAN_TURLERI.map((pt) => [pt, k.filter((x) => x.pt === pt)] as const).filter(([, x]) => x.length);

/**
 * Tablo gövdesi düz HTML dizgesi: yüzlerce satır React öğesi olarak yazılsa sayfa birkaç kat büyür.
 * Sütunlar: program/üniversite, kod, kontenjan, taban ×3, sıra ×2. Kapanış etiketleri HTML'de isteğe bağlıdır.
 */
export function satirlar(k: Kayit[], sayfa: "universite" | "bolum" | "il"): string {
  return k.map((x) => {
    const y = (n: number) => x.yillar.find((v) => v.yil === n);
    const son = y(PUAN_YILI);
    const bol = `<a href=${SITE.base}/bolum/${slug(x.bolum)}/>${kac(x.bolum)}</a>${x.ek ? ` ${kac(x.ek)}` : ""}`;
    const ana = sayfa === "universite" ? bol
      : sayfa === "il" ? `${bol}<br><a href=${SITE.base}/universite/${slug(x.uni)}/>${kac(x.uni)}</a>`
      : `<a href=${SITE.base}/universite/${slug(x.uni)}/>${kac(x.uni)}</a> ${kac([x.il, x.ek].filter(Boolean).join(" "))}`;
    const h = [`<a rel=nofollow href=${SITE.base}/?ayrinti=${x.kod}>${x.kod}</a>`, sayi(son?.kont) + (son && dolmadi(son) ? "*" : ""),
      puan(son?.min), puan(y(PUAN_YILI - 1)?.min), puan(y(PUAN_YILI - 2)?.min), sayi(x.sira), sayi(y(SIRA_YILI - 1)?.sira)];
    return `<tr><th scope=row>${ana}${h.map((v) => `<td>${v}`).join("")}`;
  }).join("");
}

/**
 * Sayfa başına en çok satır (HTML ≤ 150 KB): aşan sayfada her puan türü payı kadar gösterilir, kalanına aramadan ulaşılır.
 * Satırlar sıraya göre dizili olduğu için dışarıda kalanlar en geniş sıralı ya da sırası olmayan programlardır.
 */
const SATIR_SINIRI = 170;
export const pay = (x: Kayit[], toplam: number, sinir = SATIR_SINIRI) => (toplam <= sinir ? x : x.slice(0, Math.max(5, Math.floor((x.length / toplam) * sinir))));
/** Şehir sayfası özet sayfasıdır (satırı iki bağlantılı): daha az satır, en çok bu kadar bölüm bağlantısı. Tamamı şehir+bölüm sayfalarında ve aramada. */
export const IL_SATIR = 80, IL_BOLUM_BAGLANTI = 40;
export { baglantilar } from "./baglanti";

/** Bir bölümün 2025 sıralarının ortancası: "yakın sıradaki bölümler" bağlantıları için */
function ortanca(k: Kayit[]) { const s = k.map((x) => x.sira).filter((x): x is number => x != null); return s.length ? s[Math.floor(s.length / 2)]! : null; }
/** En çok programı olan puan türünde ortancası en yakın n bölüm; ortanca ile birlikte (bağlantıda veri olarak gösterilir) */
export function yakinBolumler(g: Grup, n = 8): { pt: PuanTuru; m: number | null; ogeler: (readonly [Grup, number])[] } {
  const pt = turler(g.kayitlar).sort((a, b) => b[1].length - a[1].length)[0]![0], m = ortanca(g.kayitlar.filter((x) => x.pt === pt));
  if (m == null) return { pt, m, ogeler: [] };
  const y = gruplar().bolumler.filter((x) => x !== g && dizine(x)).map((x) => [x, ortanca(x.kayitlar.filter((v) => v.pt === pt))] as const)
    .filter((x): x is readonly [Grup, number] => x[1] != null).sort((a, b) => Math.abs(Math.log(a[1] / m)) - Math.abs(Math.log(b[1] / m)) || a[0].ad.localeCompare(b[0].ad, "tr")).slice(0, n);
  return { pt, m, ogeler: y };
}
export function ayniSehir(g: Grup, n = 8): Grup[] {
  const s = g.kayitlar[0]!.sehir;
  return gruplar().uniler.filter((x) => x !== g && x.kayitlar[0]!.sehir === s).sort((a, b) => b.kayitlar.length - a.kayitlar.length || a.ad.localeCompare(b.ad, "tr")).slice(0, n);
}
/** Şehir sayfasındaki üniversite tablosunun gövdesi: ad, tür, program sayısı, son yıl kontenjanı (program sayısına göre) */
export function uniSatirlari(k: Kayit[]): string {
  const m = new Map<string, { tur: string; n: number; kont: number }>();
  for (const x of k) { const v = m.get(x.uni) ?? m.set(x.uni, { tur: x.tur, n: 0, kont: 0 }).get(x.uni)!; v.n++; v.kont += enSon(x)?.kont ?? 0; }
  return [...m].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], "tr"))
    .map(([u, v]) => `<tr><th scope=row><a href=${SITE.base}/universite/${slug(u)}/>${kac(u)}</a><td>${kac(v.tur)}<td>${sayi(v.n)}<td>${sayi(v.kont)}`).join("");
}
