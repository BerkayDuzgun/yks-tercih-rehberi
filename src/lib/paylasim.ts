/**
 * Paylaşılabilir liste bağlantısı: /tercihlerim/?l=<parçalar>
 * Bağlantı yalnızca program kodlarını ve liste sırasını taşır; başarı sırası, puan ya da ad gibi kişisel bilgi eklenmez.
 * Parça = puan türü harfi + 9 haneli ÖSYM program kodunun 36 tabanındaki yazımı (ör. "s2kq9vx"), parçalar "." ile ayrılır.
 * Harfler sabittir; PUAN_TURLERI sırası değişse de eski bağlantılar aynı çözülür.
 */
import type { PuanTuru } from "./data";

export const PAYLASIM_PARAMETRESI = "l";
const HARF: Record<PuanTuru, string> = { SAY: "s", EA: "e", "SÖZ": "z", "DİL": "d", TYT: "t" };
const TUR = Object.fromEntries(Object.entries(HARF).map(([pt, h]) => [h, pt])) as Record<string, PuanTuru>;
/** Ayrıştırılacak en çok parça: uzun/kötü niyetli bağlantıda boşuna iş yapılmasın */
const AZAMI_PARCA = 200;

export interface PaylasimKaydi { kod: string; pt: PuanTuru }

/** Listeden bağlantı parametresi üretir (sıra korunur, yinelenen kod bir kez yazılır) */
export function listeKodla(liste: readonly PaylasimKaydi[]): string {
  const gorulen = new Set<string>();
  const parcalar: string[] = [];
  for (const k of liste) {
    if (!/^\d{9}$/.test(k.kod) || !HARF[k.pt] || gorulen.has(k.kod)) continue;
    gorulen.add(k.kod);
    parcalar.push(HARF[k.pt] + Number(k.kod).toString(36));
  }
  return parcalar.join(".");
}

export interface CozulmusListe {
  /** Biçimce geçerli, yinelenmeyen, sınır kadar kayıt (bağlantıdaki sırayla) */
  kayitlar: PaylasimKaydi[];
  /** Okunamayan (bozuk) parça sayısı */
  bozuk: number;
  /** Yinelenen kod sayısı (bir kez alındı) */
  yinelenen: number;
  /** Sınırı aştığı için alınmayan geçerli kayıt sayısı */
  kirpilan: number;
}

export function listeCoz(ham: string | null | undefined, sinir: number): CozulmusListe {
  const sonuc: CozulmusListe = { kayitlar: [], bozuk: 0, yinelenen: 0, kirpilan: 0 };
  if (!ham) return sonuc;
  const gorulen = new Set<string>();
  const parcalar = ham.split(/[.,\s]+/).filter(Boolean);
  if (parcalar.length > AZAMI_PARCA) sonuc.bozuk += parcalar.length - AZAMI_PARCA;
  for (const p of parcalar.slice(0, AZAMI_PARCA)) {
    const pt = TUR[p[0]!.toLowerCase()], govde = p.slice(1).toLowerCase();
    const n = /^[0-9a-z]{1,6}$/.test(govde) ? parseInt(govde, 36) : NaN;
    if (!pt || !Number.isSafeInteger(n) || n < 100000000 || n > 999999999) { sonuc.bozuk++; continue; }
    const kod = String(n);
    if (gorulen.has(kod)) { sonuc.yinelenen++; continue; }
    gorulen.add(kod);
    if (sonuc.kayitlar.length >= sinir) { sonuc.kirpilan++; continue; }
    sonuc.kayitlar.push({ kod, pt });
  }
  return sonuc;
}

export type AktarmaBicimi = "yerine" | "sona";
export interface AktarmaSonucu { liste: PaylasimKaydi[]; eklenen: number; zatenVar: number; sigmadi: number }

/** Paylaşılan listeyi kendi listene aktarır: "yerine" listeyi değiştirir, "sona" eksik olanları sona ekler (sınır kadar) */
export function listeAktar(mevcut: readonly PaylasimKaydi[], gelen: readonly PaylasimKaydi[], bicim: AktarmaBicimi, sinir: number): AktarmaSonucu {
  if (bicim === "yerine") {
    const liste = gelen.slice(0, sinir).map((k) => ({ kod: k.kod, pt: k.pt }));
    return { liste, eklenen: liste.length, zatenVar: 0, sigmadi: Math.max(0, gelen.length - sinir) };
  }
  const liste = mevcut.map((k) => ({ kod: k.kod, pt: k.pt }));
  const var_ = new Set(liste.map((k) => k.kod));
  let eklenen = 0, zatenVar = 0, sigmadi = 0;
  for (const k of gelen) {
    if (var_.has(k.kod)) { zatenVar++; continue; }
    if (liste.length >= sinir) { sigmadi++; continue; }
    liste.push({ kod: k.kod, pt: k.pt });
    var_.add(k.kod);
    eklenen++;
  }
  return { liste, eklenen, zatenVar, sigmadi };
}
