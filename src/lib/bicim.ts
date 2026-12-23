/** Tek biçimlendirici: tüm sayılar tr-TR, bilinmeyen değer "—" */
const TAM = new Intl.NumberFormat("tr-TR");
const PUAN = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const TARIH = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

/** 14.250 */
export const sayi = (n: number | null | undefined) => (n == null ? "—" : TAM.format(n));
/** 452,38 */
export const puan = (n: number | null | undefined) => (n == null ? "—" : PUAN.format(n));
/** 21 Aralık 2026 */
export const tarih = (d: Date = new Date()) => TARIH.format(d);
/** Yıla bulunma eki: "2026'da", "2025'te", "2020'de" (son okunan sayı sözcüğüne göre) */
export function yilda(yil: number) {
  const BIRLER = ["", "de", "de", "te", "te", "te", "da", "de", "de", "da"]; // bir … dokuz
  const ONLAR = ["de", "da", "de", "da", "ta", "de", "ta", "te", "de", "da"]; // (bin), on … doksan
  return `${yil}'${yil % 10 ? BIRLER[yil % 10] : ONLAR[Math.floor(yil / 10) % 10]}`;
}
/** Yıla yönelme eki: "2027'ye", "2026'ya", "2025'e", "2030'a" (son okunan sayı sözcüğüne göre; 2000 → "bin" → 'e) */
export function yile(yil: number) {
  const BIRLER = ["", "e", "ye", "e", "e", "e", "ya", "ye", "e", "a"]; // bir … dokuz
  const ONLAR = ["e", "a", "ye", "a", "a", "ye", "a", "e", "e", "a"]; // (bin), on, yirmi, otuz, kırk, elli, altmış, yetmiş, seksen, doksan
  return `${yil}'${yil % 10 ? BIRLER[yil % 10] : ONLAR[Math.floor(yil / 10) % 10]}`;
}
