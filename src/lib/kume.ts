/**
 * Arama niyeti sayfaları: puan türü, üniversite türü ve tam burslu vakıf programları kümeleri.
 * Yalnızca derlemede çalışır (acilis.ts üzerinden public/data'yı okur). Bütün sayılar veriden; tahmin yok.
 *
 * Ölçüt (README "Liste sayfaları"): bir küme sayfası ancak en az KUME_PROGRAM program, KUME_BOLUM bölüm ve
 * KUME_UNI üniversite içeriyorsa üretilir. Altındaki kesişim hiç üretilmez ve haritaya girmez.
 */
import { PUAN_TURLERI, PUAN_YILI, SIRA_YILI, type PuanTuru } from "./data";
import { puan, sayi } from "./bicim";
import { enSon, gruplar, type Kayit } from "./acilis";
import { tabloSikistir, type TabloSatiri } from "./baglanti";
import { slug } from "./slug";

export const KUME_PROGRAM = 30, KUME_BOLUM = 5, KUME_UNI = 3;

/** Puan türünün sayfa adı (yalın, çoğul ek almadan) ve kısa adı */
export const PT_AD: Record<PuanTuru, string> = { SAY: "Sayısal (SAY)", EA: "Eşit ağırlık (EA)", "SÖZ": "Sözel (SÖZ)", "DİL": "Yabancı dil (DİL)", TYT: "2 yıllık (önlisans, TYT)" };
const PT_KISA: Record<PuanTuru, string> = { SAY: "SAY", EA: "EA", "SÖZ": "SÖZ", "DİL": "DİL", TYT: "2 yıllık" };
/** Puan türlerindeki test ağırlıkları: 2026-YKS Kılavuzu s.47–48 (Tablo 1C, 1E); rehberdeki tabloyla aynı */
export const PT_TANIM: Record<PuanTuru, string> = {
  SAY: "SAY puanında testlerin ağırlığı: TYT %40, Matematik %30, Fizik, Kimya ve Biyoloji %10'ar (2026-YKS Kılavuzu).",
  EA: "EA puanında testlerin ağırlığı: TYT %40, Matematik %30, Türk Dili ve Edebiyatı %18, Tarih-1 %7, Coğrafya-1 %5 (2026-YKS Kılavuzu).",
  "SÖZ": "SÖZ puanında testlerin ağırlığı: TYT %40, Türk Dili ve Edebiyatı %18, Tarih-1 %7, Coğrafya-1 %5, Tarih-2 %8, Coğrafya-2 %8, Felsefe Grubu %9, Din Kültürü/ek Felsefe %5 (2026-YKS Kılavuzu).",
  "DİL": "DİL puanında testlerin ağırlığı: TYT %40, Yabancı Dil %60 (2026-YKS Kılavuzu).",
  TYT: "TYT puanıyla öğrenci alan programların hepsi 2 yıllık ön lisans programıdır. TYT puanında testlerin ağırlığı: Türkçe %33, Sosyal Bilimler %17, Temel Matematik %33, Fen Bilimleri %17 (2026-YKS Kılavuzu).",
};
export const ptSlug = (pt: PuanTuru) => slug(pt);

export interface Kapsam { slug: string; ad: string; /** arama ekranı süzgeci */ ara: string; uygun: (k: Kayit) => boolean }
export const UNI_TURLERI: Kapsam[] = [
  { slug: "devlet", ad: "Devlet üniversiteleri", ara: "tur=Devlet", uygun: (k) => k.tur === "Devlet" },
  { slug: "vakif", ad: "Vakıf üniversiteleri", ara: `tur=${encodeURIComponent("Vakıf")}`, uygun: (k) => k.tur === "Vakıf" },
  { slug: "kktc", ad: "KKTC üniversiteleri", ara: "tur=KKTC", uygun: (k) => k.tur === "KKTC" },
  { slug: "yurt-disi", ad: "Yurt dışındaki üniversiteler", ara: `tur=${encodeURIComponent("Yurt Dışı")}`, uygun: (k) => k.tur === "Yurt Dışı" },
];
/** ÖSYM tablosunda "Burslu" yazan vakıf programları */
export const TAM_BURSLU: Kapsam = { slug: "tam-burslu", ad: "Tam burslu vakıf programları", ara: `tur=${encodeURIComponent("Vakıf")}&ucret=Burslu`, uygun: (k) => k.tur === "Vakıf" && k.ucret === "Burslu" };
export const TAM_BURSLU_TANIM = "Tam burslu: ÖSYM tablosunda “Burslu” yazan vakıf üniversitesi programları; öğrenim ücretinin tamamı burslu. Kayıt, hazırlık, yurt ve harçlık koşulları üniversiteye göre değişir.";
const KAPSAMLAR = [...UNI_TURLERI, TAM_BURSLU];

const tumKayitlar = () => gruplar().uniler.flatMap((u) => u.kayitlar);
const uniSayisi = (k: Kayit[]) => new Set(k.map((x) => x.uni)).size;
const bolumSayisi = (k: Kayit[]) => new Set(k.map((x) => x.bolum)).size;
export const olcutuGecer = (k: Kayit[]) => k.length >= KUME_PROGRAM && bolumSayisi(k) >= KUME_BOLUM && uniSayisi(k) >= KUME_UNI;

/**
 * Dizine girme kuralları (üretilen ama başka sayfayla çok örtüşen ya da zayıf kalan sayfa: noindex, kanonik öteki, haritada yok):
 * - Tam burslu × puan türü: vakıf × puan türü sayfası tam burslu sırasını ayrı sütunda verir; kanonik o sayfa.
 * - Bölüm satırlarının en az AYNILIK_SINIRI kadarı puan türünün tüm sayfasındakiyle birebir aynıysa: kanonik tüm sayfa.
 * - 2025 sırası olan program oranı SIRALI_SINIR altındaysa: kanonik üniversite türü sayfası.
 */
export const AYNILIK_SINIRI = 0.7, SIRALI_SINIR = 0.4;
export interface Kume { pt: PuanTuru; kapsam: Kapsam | null; adres: string; kayitlar: Kayit[]; /** dizine girmeyen sayfanın kanonik adresi */ kanonik: string | null }
let bellek: Kume[] | null = null;
/** Üretilen bütün puan türü sayfaları: önce puan türünün tamamı, sonra ölçütü geçen kapsamlar */
export function kumeler(): Kume[] {
  if (bellek) return bellek;
  const hepsi = tumKayitlar();
  return (bellek = PUAN_TURLERI.flatMap((pt) => {
    const k = hepsi.filter((x) => x.pt === pt), kok = `/puan-turu/${ptSlug(pt)}/`;
    const ana: Kume = { pt, kapsam: null, adres: kok, kayitlar: k, kanonik: null }, anaSatir = new Set(bolumSatirlari(k).split("^"));
    const alt = KAPSAMLAR.map((c): Kume => ({ pt, kapsam: c, adres: `${kok}${c.slug}/`, kayitlar: k.filter(c.uygun), kanonik: null })).filter((x) => olcutuGecer(x.kayitlar));
    for (const x of alt) {
      const satir = bolumSatirlari(x.kayitlar).split("^"), ayni = satir.filter((v) => anaSatir.has(v)).length / satir.length;
      const sirali = x.kayitlar.filter((v) => v.sira != null).length / x.kayitlar.length;
      if (x.kapsam === TAM_BURSLU) x.kanonik = alt.find((v) => v.kapsam?.slug === "vakif")?.adres ?? kok;
      else if (ayni >= AYNILIK_SINIRI) x.kanonik = kok;
      else if (sirali < SIRALI_SINIR) x.kanonik = `/universite-turu/${x.kapsam!.slug}/`;
    }
    return [ana, ...alt];
  }));
}
export const dizinde = (k: Kume) => !k.kanonik;
export const kumeBul = (pt: string, kapsam?: string) => kumeler().find((x) => ptSlug(x.pt) === pt && (x.kapsam?.slug ?? undefined) === kapsam);

/** Üniversite türü sayfaları ve tam burslu sayfası: en az KUME_UNI üniversite ve KUME_PROGRAM program */
export interface TurSayfasi { kapsam: Kapsam; adres: string; kayitlar: Kayit[] }
export function turSayfalari(): TurSayfasi[] {
  const hepsi = tumKayitlar();
  return [...UNI_TURLERI.map((c) => ({ kapsam: c, adres: `/universite-turu/${c.slug}/`, kayitlar: hepsi.filter(c.uygun) })),
    { kapsam: TAM_BURSLU, adres: "/tam-burslu/", kayitlar: hepsi.filter(TAM_BURSLU.uygun) }]
    .filter((x) => x.kayitlar.length >= KUME_PROGRAM && uniSayisi(x.kayitlar) >= KUME_UNI);
}

/** Sayfa başlığı (h1) ve 60 karaktere sığan <title> */
export function kumeBasligi(k: Kume): { h1: string; title: string } {
  const p = PT_AD[k.pt], kucuk = p[0]!.toLocaleLowerCase("tr") + p.slice(1), y = PUAN_YILI;
  if (!k.kapsam) return { h1: `${p} bölümler taban puanları ${y}`, title: sec([`${p} bölümler taban puanları ${y}`, `${PT_KISA[k.pt]} bölümler taban puanları ${y}`]) };
  if (k.kapsam === TAM_BURSLU) return { h1: `Tam burslu vakıf ${kucuk} bölümleri taban puanları ${y}`, title: sec([`Tam burslu vakıf ${kucuk} bölümleri ${y}`, `Tam burslu vakıf ${PT_KISA[k.pt]} bölümleri taban puanları ${y}`, `Tam burslu vakıf ${PT_KISA[k.pt]} bölümleri ${y}`]) };
  const a = k.kapsam.ad;
  return { h1: `${a} ${kucuk} bölümleri taban puanları ${y}`, title: sec([`${a} ${kucuk} bölümleri ${y}`, `${a} ${PT_KISA[k.pt]} bölümleri taban puanları ${y}`, `${a} ${PT_KISA[k.pt]} bölümleri ${y}`]) };
}
const sec = (a: string[]) => { const t = a.find((x) => x.length <= 60); if (!t) throw new Error(`60 karakteri aşan başlık: ${a[0]}`); return t; };

/** Adında "KKTC Uyruklu" ya da "M.T.O.K." geçen programlar yalnızca belirli adaylara açıktır: sıra ve taban aralıklarına katılmaz */
export const ozelProgram = (k: Kayit) => /\((KKTC Uyruklu|M\.T\.O\.K\.)\)/.test(k.ek);
export const OZEL_NOTU = "Adında “KKTC Uyruklu” ya da “M.T.O.K.” geçen programlar program ve kontenjan sayılarında var, sıra ve taban aralıklarına katılmadı.";
export interface KumeOzeti { program: number; uni: number; bolum: number; kontenjan: number; dolmayan: number; enIyi: Kayit | null; enGenis: Kayit | null }
export function kumeOzeti(k: Kayit[]): KumeOzeti {
  const s = k.filter((x) => x.sira != null && !ozelProgram(x)).sort((a, b) => a.sira! - b.sira!);
  return { program: k.length, uni: uniSayisi(k), bolum: bolumSayisi(k), kontenjan: k.reduce((t, x) => t + (enSon(x)?.kont ?? 0), 0),
    dolmayan: k.filter((x) => { const y = enSon(x); return !!y && y.kont > 0 && y.yer < y.kont; }).length,
    enIyi: s[0] ?? null, enGenis: s.length > 1 ? s[s.length - 1]! : null };
}

export const BOLUM_SUTUN = ["Program", `Kontenjan ${PUAN_YILI}`, `Taban ${PUAN_YILI} (en yüksek – en düşük)`, `Sıra ${SIRA_YILI} (en küçük – en büyük)`];
/** Vakıf sayfası: sıra aralığı tam burslu ve diğer (indirimli, ücretli) programlar için ayrı */
export const VAKIF_SUTUN = ["Program", `Kontenjan ${PUAN_YILI}`, `Taban ${PUAN_YILI} (en yüksek – en düşük)`, `Sıra ${SIRA_YILI}: tam burslu`, `Sıra ${SIRA_YILI}: indirimli, ücretli`];
const aralik = (a: string, b: string) => (a === b ? a : `${a} – ${b}`);
const siraAraligi = (x: Kayit[]) => { const s = x.filter((v) => v.sira != null && !ozelProgram(v)).map((v) => v.sira!); return s.length ? aralik(sayi(Math.min(...s)), sayi(Math.max(...s))) : "—"; };
/** Bölüm özet satırları: en iyi 2025 sırasına göre (sırası olmayanlar sonda, ada göre). ucretAyri: vakıf sayfasının iki sıra sütunu */
export function bolumSatirlari(k: Kayit[], ucretAyri = false): string {
  const m = new Map<string, Kayit[]>();
  for (const x of k) (m.get(x.bolum) ?? m.set(x.bolum, []).get(x.bolum)!).push(x);
  const s = [...m].map(([ad, x]) => {
    const g = x.filter((v) => !ozelProgram(v)), taban = g.map((v) => enSon(v)?.min).filter((v): v is number => v != null), sira = g.map((v) => v.sira).filter((v): v is number => v != null);
    const enIyi = sira.length ? Math.min(...sira) : null;
    const satir: TabloSatiri = [ad, `/bolum/${slug(ad)}/`, sayi(x.length), sayi(x.reduce((t, v) => t + (enSon(v)?.kont ?? 0), 0)),
      taban.length ? aralik(puan(Math.max(...taban)), puan(Math.min(...taban))) : "—",
      ...(ucretAyri ? [siraAraligi(x.filter((v) => v.ucret === "Burslu")), siraAraligi(x.filter((v) => v.ucret !== "Burslu"))] : [siraAraligi(x)])];
    return { enIyi, ad, satir };
  }).sort((a, b) => (a.enIyi ?? Infinity) - (b.enIyi ?? Infinity) || a.ad.localeCompare(b.ad, "tr"));
  return tabloSikistir(s.map((x) => x.satir), "/bolum/");
}

export const UNI_SUTUN = ["Şehir", "Program", `Kontenjan ${PUAN_YILI}`];
/** Üniversite satırları: program sayısına göre */
export function uniSatirlari(k: Kayit[]): string {
  const m = new Map<string, { sehir: string; n: number; kont: number }>();
  for (const x of k) { const v = m.get(x.uni) ?? m.set(x.uni, { sehir: x.sehir, n: 0, kont: 0 }).get(x.uni)!; v.n++; v.kont += enSon(x)?.kont ?? 0; }
  return tabloSikistir([...m].sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0], "tr"))
    .map(([u, v]): TabloSatiri => [u, `/universite/${slug(u)}/`, v.sehir, sayi(v.n), sayi(v.kont)]), "/universite/");
}

/** Arama ekranında aynı kümenin tam listesi */
export const aramaAdresi = (pt: PuanTuru, kapsam: Kapsam | null) => `/?pt=${encodeURIComponent(pt)}&aralik=tumu${kapsam ? `&${kapsam.ara}` : ""}`;
