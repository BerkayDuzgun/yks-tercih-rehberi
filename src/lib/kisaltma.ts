import { sade, type Program } from "./data";

/**
 * Aramada kullanılan kısaltmalar. Yalnızca kesin karşılığı olanlar; adlar veri dosyalarındaki yazımla birebir aynıdır.
 * Belirsiz kısaltma (EÜ) tek üniversiteye bağlanmaz, olası her üniversiteyle eşleşir.
 * alan "uni": üniversite adı tam eşleşir. alan "ad": parantezsiz program adı (ör. "Tıp (İngilizce) (Burslu)" → "Tıp")
 * tam eşleşir; onEk ise o adla başlayanlar da (ör. "… Rehberlik Öğretmenliği") eşleşir.
 */
export interface Kisaltma { kisa: string; alan: "uni" | "ad"; adlar: readonly string[]; onEk?: boolean }

export const KISALTMALAR: readonly Kisaltma[] = [
  { kisa: "ODTÜ", alan: "uni", adlar: ["Orta Doğu Teknik Üniversitesi"] },
  { kisa: "İTÜ", alan: "uni", adlar: ["İstanbul Teknik Üniversitesi"] },
  { kisa: "YTÜ", alan: "uni", adlar: ["Yıldız Teknik Üniversitesi"] },
  { kisa: "BOUN", alan: "uni", adlar: ["Boğaziçi Üniversitesi"] },
  { kisa: "KTÜ", alan: "uni", adlar: ["Karadeniz Teknik Üniversitesi"] },
  { kisa: "DEÜ", alan: "uni", adlar: ["Dokuz Eylül Üniversitesi"] },
  { kisa: "EÜ", alan: "uni", adlar: ["Ege Üniversitesi", "Erciyes Üniversitesi", "Erzurum Teknik Üniversitesi"] },
  { kisa: "YBS", alan: "ad", adlar: ["Yönetim Bilişim Sistemleri"] },
  { kisa: "PDR", alan: "ad", adlar: ["Rehberlik ve Psikolojik Danışmanlık", "Psikolojik Danışmanlık ve Rehberlik"], onEk: true },
  { kisa: "CENG", alan: "ad", adlar: ["Bilgisayar Mühendisliği"] },
  { kisa: "EEM", alan: "ad", adlar: ["Elektrik-Elektronik Mühendisliği"] },
  { kisa: "Tıp", alan: "ad", adlar: ["Tıp"] },
];

const TABLO = new Map(KISALTMALAR.map((k) => [sade(k.kisa), { k, adlar: k.adlar.map(sade) }]));

// Aynı üniversite ve program adı binlerce kez geçer: sade() bir kez hesaplanır
const uniBellek = new Map<string, string>(), adBellek = new Map<string, string>();
const sadeUni = (u: string) => { let s = uniBellek.get(u); if (s === undefined) uniBellek.set(u, (s = sade(u))); return s; };
const sadeTemel = (ad: string) => {
  let s = adBellek.get(ad);
  if (s === undefined) adBellek.set(ad, (s = sade(ad.replace(/\s*\(.*$/, "").trim())));
  return s;
};

/** Sade biçimdeki sözcük bir kısaltmaysa karşılığını döndürür */
export const kisaltma = (kelime: string) => TABLO.get(kelime)?.k ?? null;

/** Sade biçimdeki sözcük bir kısaltmaysa eşleşme testini döndürür; değilse null */
export function kisaltmaTesti(kelime: string): ((p: Pick<Program, "uni" | "ad">) => boolean) | null {
  const t = TABLO.get(kelime);
  if (!t) return null;
  const { k, adlar } = t;
  if (k.alan === "uni") return (p) => adlar.includes(sadeUni(p.uni));
  return k.onEk
    ? (p) => { const a = sadeTemel(p.ad); return adlar.some((x) => a.startsWith(x)); }
    : (p) => adlar.includes(sadeTemel(p.ad));
}
