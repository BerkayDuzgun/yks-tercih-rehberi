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
