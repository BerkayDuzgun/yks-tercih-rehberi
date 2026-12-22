import { SITE } from "./site";
import { programIli } from "./il";
import { yilda } from "./bicim";
import YILLAR from "./yillar.json";
export { puan, sayi, tarih } from "./bicim";

export const PUAN_TURLERI = ["SAY", "EA", "SÖZ", "DİL", "TYT"] as const;
export type PuanTuru = (typeof PUAN_TURLERI)[number];
const DOSYA: Record<PuanTuru, string> = { TYT: "tyt", SAY: "say", EA: "ea", "SÖZ": "soz", "DİL": "dil" };

export interface Yil { yil: number; kont: number; yer: number; min: number | null; max: number | null; sira: number | null }
export interface Program {
  kod: string; uni: string; tur: string; sehir: string; fak: string; ad: string; pt: PuanTuru;
  ucret: string | null; dil: string | null; sure: number; kosul: number[]; yillar: Yil[];
  /** En güncel yılın kontenjan ve puanı */ son: Yil;
  /** Yayımlanmış en güncel başarı sırası (bir önceki yıl) */ sira: number | null;
  /** Resmî başarı sırası barajı */ baraj: number | null;
  /** Kılavuzda yeni açılan program olarak işaretli (veri bu alanı henüz vermiyorsa false) */ yeni: boolean;
  ara: string;
}

type Satir = [string, number, number, string, string | null, string | null, number, number[],
  [number, number, number, number | null, number | null, number | null][], number | null, number | null, boolean?];
interface Ortak { yil: number; siraYili: number; universiteler: [string, string, string][]; fakulteler: string[] }

/** Türkçe harf, şapka ve büyük/küçük farkını yok sayan arama anahtarı */
export const sade = (s: string) =>
  s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Veri dosyasının sürümlü adresi. Dosyalar birbirine sıra numarasıyla bağlıdır (say.json → ortak.json);
 * sürüm (<html data-veri>) tarayıcı ve service worker önbelleğinde eski ile yeninin karışmasını önler.
 */
export const veriAdresi = (ad: string) => `${SITE.base}/data/${ad}.json?v=${document.documentElement.dataset.veri ?? ""}`;

const bellek = new Map<string, Promise<unknown>>();
function json<T>(ad: string): Promise<T> {
  let p = bellek.get(ad) as Promise<T> | undefined;
  if (!p) {
    p = fetch(veriAdresi(ad)).then((r) => {
      if (!r.ok) throw new Error(`${ad} yüklenemedi (${r.status})`);
      return r.json() as Promise<T>;
    });
    p.catch(() => bellek.delete(ad));
    bellek.set(ad, p);
  }
  return p;
}

const sadeBellek = new Map<string, string>();
const sadeB = (s: string) => { let x = sadeBellek.get(s); if (x === undefined) { x = sade(s); sadeBellek.set(s, x); } return x; };

/**
 * Binlerce satırı parça parça dönüştürür; parçalar arasında tarayıcıya söz verir (tek uzun görev olmaz,
 * açılışta dokunuşa yanıt gecikmez). Sonuç rows.map ile aynıdır.
 */
async function parcali<T, U>(rows: readonly T[], f: (x: T) => U, boy = 800): Promise<U[]> {
  const out: U[] = new Array(rows.length);
  for (let i = 0; i < rows.length; i += boy) {
    if (i) await new Promise((r) => setTimeout(r, 0));
    const son = Math.min(rows.length, i + boy);
    for (let j = i; j < son; j++) out[j] = f(rows[j]!);
  }
  return out;
}

const programBellek = new Map<PuanTuru, Promise<Program[]>>();
export function programlar(pt: PuanTuru): Promise<Program[]> {
  let p = programBellek.get(pt);
  if (!p) {
    p = Promise.all([json<Ortak>("ortak"), json<Satir[]>(DOSYA[pt])]).then(([o, rows]) =>
      parcali(rows, ([kod, u, f, ad, ucret, dil, sure, kosul, y, baraj, sira, yeni]): Program => {
        const [uni, tur, merkez] = o.universiteler[u]!;
        const fak = o.fakulteler[f]!, sehir = programIli(merkez, fak, ad);
        const yillar = y.map(([yil, kont, yer, min, max, sira]) => ({ yil, kont, yer, min, max, sira }));
        return {
          kod, uni, tur, sehir, fak, ad, pt, ucret, dil, sure, kosul, yillar, son: yillar[0]!, baraj, yeni: yeni === true,
          // Kılavuzun programa verdiği önceki yıl sırası (kod değişse de ÖSYM bağlar)
          sira,
          // sade() harf harf çalışır: parçaları ayrı sadeleştirip birleştirmek aynı sonucu verir; tekrar eden adlar bir kez hesaplanır
          ara: `${sadeB(ad)} ${sadeB(uni)} ${sadeB(sehir)} ${sadeB(fak)} ${kod}`,
        };
      }));
    p.catch(() => programBellek.delete(pt));
    programBellek.set(pt, p);
  }
  return p;
}
export const kosullar = () => json<Record<string, string>>("kosullar");

/** Yerleşen kontenjandan azsa taban o yıl rekabetle oluşmamıştır (ÖSYM tablosundaki gerçek sayılar) */
export const dolmadi = (y: Pick<Yil, "kont" | "yer">) => y.kont > 0 && y.yer < y.kont;

/** Sıralamada en alta itilecek programlar: kontenjanı dolmayan veya yeni açılan */
export const geride = (p: Pick<Program, "son" | "yeni">) => p.yeni || dolmadi(p.son);

// Yıllar elle yazılmaz: scripts/parse_and_build.py ortak.json ile birlikte src/lib/yillar.json'u üretir (validate-data eşitliği denetler)
export const SIRA_YILI: number = YILLAR.siraYili;
export const PUAN_YILI: number = YILLAR.puanYili;
/** Verideki taban puanı yılları, eskiden yeniye */
export const PUAN_YILLARI: readonly number[] = YILLAR.puanYillari;

export type Olasilik = "guvenli" | "hedef" | "surpriz" | "baraj";
export const OLASILIK: Record<Olasilik, { ad: string; sinif: string; dolgu: string }> = {
  guvenli: { ad: "Güvenli", sinif: "text-guvenli", dolgu: "bg-guvenli" },
  hedef: { ad: "Hedef", sinif: "text-hedef", dolgu: "bg-hedef" },
  surpriz: { ad: "İddialı", sinif: "text-surpriz", dolgu: "bg-surpriz" },
  baraj: { ad: "Baraj dışı", sinif: "text-soluk", dolgu: "bg-soluk" },
};
/** Programın son sırası adayınkinden ne kadar gerideyse o kadar güvenli */
export function olasilik(p: Pick<Program, "sira" | "baraj">, adaySirasi: number | null): Olasilik | null {
  if (!adaySirasi) return null;
  if (p.baraj && adaySirasi > p.baraj) return "baraj";
  if (!p.sira) return null;
  const oran = p.sira / adaySirasi;
  return oran >= 1.15 ? "guvenli" : oran >= 0.95 ? "hedef" : "surpriz";
}
export const araligi = (sira: number): [number, number] => [Math.max(1, Math.round(sira * 0.8)), Math.round(sira * 1.3)];

/** Kılavuzda yeni işaretli ama 2024 kaydı olan program: bir önceki yıl açılmamış, bu yıl yeniden açılmış */
export const yenidenAcildi = (p: Pick<Program, "yeni" | "yillar">) => p.yeni && p.yillar.some((y) => y.yil < SIRA_YILI);
/** "2026'da yeni açılan" ya da "2025'te yoktu, 2026'da yeniden açıldı"; yeni değilse null */
export const yeniEtiketi = (p: Pick<Program, "yeni" | "yillar">) =>
  !p.yeni ? null : yenidenAcildi(p) ? `${yilda(SIRA_YILI)} yoktu, ${yilda(PUAN_YILI)} yeniden açıldı` : `${yilda(PUAN_YILI)} yeni açılan`;
