/**
 * Adayın puanı ile programın tabanı: aynı yıl (PUAN_YILI), aynı ölçek, tahmin yok.
 * Taban = ÖSYM yerleştirme sonuçlarındaki "en küçük puan", yani yerleştirme puanı (OBP katkısı dahil);
 * bu yüzden yalnızca adayın yerleştirme puanıyla kıyaslanır, ham puanla kıyaslanmaz.
 * Sıraya dayalı etiket (Güvenli/Hedef/İddialı) SIRA_YILI sırasından gelmeye devam eder; bu modül onu değiştirmez.
 */
import { olasilik, type Olasilik, type Program } from "./data";

/** Hesap sayfasında girilen kesin yerleştirme puanı ve o an programlara geçilen sıra */
export interface AdayPuani { puan: number; sira: number }

/** Kayıtlı puan yalnızca kaydedildiği sırayla birlikte geçerli: sıra elle değiştiyse eski puan kıyaslanmaz */
export const gecerliPuan = (a: AdayPuani | null | undefined, sira: number | null): AdayPuani | null => (a && sira !== null && a.sira === sira ? a : null);

/** Adayın yerleştirme puanı − programın taban puanı (iki ondalığa yuvarlanmış değerlerden); biri yoksa null */
export function puanFarki(p: Pick<Program, "son">, a: AdayPuani | null): number | null {
  if (!a || p.son.min == null) return null;
  // Ekranda iki ondalıkla yazılan değerlerin farkı: gösterilen sayılar birbirini tutsun
  return (Math.round(a.puan * 100) - Math.round(p.son.min * 100)) / 100;
}

/** Sıra "Güvenli" diyor ama puan aynı yılın tabanının altında: etiketin yanında uyarı */
export const celiskili = (p: Pick<Program, "sira" | "baraj" | "son">, sira: number | null, a: AdayPuani | null) =>
  olasilik(p, sira) === "guvenli" && (puanFarki(p, a) ?? 0) < 0;

/** "Önce güvenliler" dizilimi: çelişkili güvenliler güvenlilerin sonuna, hedeflerden önce */
export type DizimDurumu = Olasilik | "guvenliUyari";
export function dizimDurumu(p: Pick<Program, "sira" | "baraj" | "son">, sira: number | null, a: AdayPuani | null): DizimDurumu | null {
  const o = olasilik(p, sira);
  return o === "guvenli" && celiskili(p, sira, a) ? "guvenliUyari" : o;
}
