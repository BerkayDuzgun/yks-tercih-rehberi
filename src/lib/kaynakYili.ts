/**
 * Rehber, SSS ve kaynak notlarındaki metinlerin dayandığı ÖSYM belgelerinin yılı (kılavuz, sayısal bilgiler).
 * Veri yılları (PUAN_YILI, SIRA_YILI) ayrıştırıcının ürettiği src/lib/yillar.json'dan gelir; bu sabit ise ELLE değişir:
 * yeni yılın belgeleri geldiğinde metinlerdeki tarih, ücret, sayfa ve kural değerleri yeni belgeyle doğrulandıktan SONRA.
 * tests/kaynakYili.test.mjs bu sabitin veri yılıyla aynı olduğunu denetler: yeni veri gelip metinler doğrulanmadıysa test kırılır.
 *
 * Metinlerde yıl yer tutucuyla yazılır (görünen metin aynı): {Y} → 2026, {Y-1} → 2025, {Y+1} → 2027;
 * ekli biçimler {Y:da} → "2026'da", {Y-1:da} → "2025'te", {Y+1:e} → "2027'ye". Gün.ay.yıl biçimli belge tarihleri
 * (ör. 16.07.2026) yer tutucuya çevrilmez: belgenin kendi tarihidir.
 */
import { yilda, yile } from "./bicim";

export const KAYNAK_YILI = 2026;

const YER = /\{Y(?:([+-])(\d))?(?::(da|e))?\}/g;
export function yilMetni(s: string, y = KAYNAK_YILI): string {
  return s.replace(YER, (_, isaret: string | undefined, n: string | undefined, ek: string | undefined) => {
    const yil = y + (isaret ? (isaret === "+" ? 1 : -1) * Number(n) : 0);
    return ek === "da" ? yilda(yil) : ek === "e" ? yile(yil) : String(yil);
  });
}

/** Dizi/nesne içindeki bütün metinleri çözer (rehber yazıları, SSS) */
export function yillariCoz<T>(x: T, y = KAYNAK_YILI): T {
  if (typeof x === "string") return yilMetni(x, y) as T;
  if (Array.isArray(x)) return x.map((v) => yillariCoz(v, y)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, yillariCoz(v, y)])) as T;
  return x;
}
