/**
 * 2027-YKS takvimi: tarihler yalnızca takvim2027.json'dan (scripts/takvim_build.py, ÖSYM sınav takvimi sayfası).
 * Saat dilimi: ÖSYM tarihleri Türkiye saatidir; "şimdi" de Europe/Istanbul'a göre okunur.
 */
import T from "./takvim2027.json";

export const TAKVIM = T;
const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const GUN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const parca = (iso: string) => iso.slice(0, 10).split("-").map(Number) as [number, number, number];
/** "2027-06-19" → "19 Haziran 2027"; yilsiz: "19 Haziran" */
export function gunAy(iso: string, yilsiz = false) {
  const [y, a, g] = parca(iso);
  return `${g} ${AY[a - 1]}${yilsiz ? "" : ` ${y}`}`;
}
/** Haftanın günü (UTC'de hesaplanır, saat diliminden bağımsız) */
export const haftaGunu = (iso: string) => { const [y, a, g] = parca(iso); return GUN[new Date(Date.UTC(y, a - 1, g)).getUTCDay()]!; };
/** "2027-03-16T10:00" → "10.00" (saat yoksa boş) */
export const saat = (iso: string) => (iso.length > 10 ? iso.slice(11, 16).replace(":", ".") : "");
/** İki tarih arasındaki gün (yalnız tarih kısmı) */
export const gunFarki = (a: string, b: string) => { const [y1, a1, g1] = parca(a), [y2, a2, g2] = parca(b); return Math.round((Date.UTC(y2, a2 - 1, g2) - Date.UTC(y1, a1 - 1, g1)) / 864e5); };

export interface Adim { ad: string; bas: string; bit: string }
// Aynı gün yapılan oturumlar tek adım: "AYT ve YDT oturumları"
const gunler = [...new Set(T.oturumlar.map((o) => o.sinav))];
const sinavlar = gunler.map((gun) => { const o = T.oturumlar.filter((x) => x.sinav === gun); return { ad: `${o.map((x) => x.ad).join(" ve ")} oturum${o.length > 1 ? "ları" : "u"}`, bas: gun, bit: gun }; });
/** Sıralı adımlar; bas/bit "YYYY-MM-DD" ya da saatli "YYYY-MM-DDTHH:MM" */
export const ADIMLAR: Adim[] = [
  { ad: "Başvuru", bas: T.basvuru[0]!, bit: T.basvuru[1]! },
  { ad: "Geç başvuru", bas: T.gecBasvuru[0]!, bit: T.gecBasvuru[1]! },
  ...sinavlar,
  { ad: "Sonuçlar", bas: T.sonuc, bit: T.sonuc },
];
/** Adımın tarih metni: "4 Şubat – 2 Mart 2027", "16 Mart 10.00 – 18 Mart 2027 23.59", "19 Haziran 2027" */
export function adimTarihi({ bas, bit }: Adim) {
  if (bas === bit) return gunAy(bas);
  const s1 = saat(bas), s2 = saat(bit);
  return `${gunAy(bas, bas.slice(0, 4) === bit.slice(0, 4))}${s1 ? ` ${s1}` : ""} – ${gunAy(bit)}${s2 ? ` ${s2}` : ""}`;
}
/** Türkiye saatiyle şimdi: "2026-12-25T14:05" */
export function simdiTR(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
const bitisAni = (x: string) => (x.length > 10 ? x : `${x}T23:59`);
/** Sıradaki adım: sürüyorsa "suruyor", ileride ise "gelecek" (kalan gün ile); hepsi geçtiyse null */
export function siradaki(simdi: string): { adim: Adim; durum: "suruyor" | "gelecek"; gun: number } | null {
  for (const adim of ADIMLAR) {
    if (simdi > bitisAni(adim.bit)) continue;
    return simdi >= adim.bas ? { adim, durum: "suruyor", gun: gunFarki(simdi, adim.bit) } : { adim, durum: "gelecek", gun: gunFarki(simdi, adim.bas) };
  }
  return null;
}

const sinav = (ad: string) => T.oturumlar.find((o) => o.ad === ad)!.sinav;
/** Sayfa açıklaması (≤155) */
export const ACIKLAMA = `2027-YKS başvurusu ${gunAy(T.basvuru[0]!, true)}–${gunAy(T.basvuru[1]!, true)}, TYT ${gunAy(sinav("TYT"), true)}, AYT ve YDT ${gunAy(sinav("AYT"), true)}, sonuç ${gunAy(T.sonuc)}. Tarihler ÖSYM'nin resmî sınav takviminden.`;
/** SSS cevabı: aynı veriden; son cümle takvim sayfasına bağlanır */
export const SSS_BAGLANTI = "2027 YKS takvimi sayfasında";
export const SSS_CEVAP = `ÖSYM'nin sınav takvimine göre 2027-YKS başvurusu ${adimTarihi(ADIMLAR[0]!)}, geç başvuru ${adimTarihi(ADIMLAR[1]!)} arasında. TYT ${gunAy(sinav("TYT"))}, AYT ve YDT ${gunAy(sinav("AYT"))} günü yapılacak; sonuçlar ${gunAy(T.sonuc)} günü açıklanacak. Tercih tarihleri takvimde henüz yok. Bütün adımlar ve sıradaki adım ${SSS_BAGLANTI}.`;
