/**
 * Kart/tablo arama ekranının saf süzme ve sayım mantığı (React yok): Kesif.tsx kullanır, tests/suzgec.test.mjs sınar.
 */
import { araligi, geride, olasilik, type Program } from "./data";
import { sozcukler } from "./arama";

export type Aralik = "akilli" | "tumu" | "elle";
export type Dol = "goster" | "gizle" | "yalniz";
export type Gorunum = "kart" | "tablo";
export interface Filtre {
  q: string; tur: string[]; ucret: string[]; dil: string[]; sure: number[]; sehir: string[];
  /** Dışarıda bırakılan şehirler ("İstanbul dışı") */ haric: string[];
  aralik: Aralik; enAz: string; enCok: string; dol: Dol;
}

/** "85.000" → 85000; boş ya da sıfır → null (en çok 7 hane) */
export const rakam = (s: string) => { const n = Number(s.replace(/\D/g, "").slice(0, 7)); return n > 0 ? n : null; };

export interface Kural { id: string; ad: string; test: (p: Program) => boolean; kaldir: Partial<Filtre> }
export function kurallar(f: Filtre, sira: number | null, veri: Program[] | null): Kural[] {
  const k: Kural[] = [];
  const s = sozcukler(f.q, veri);
  if (s.length) k.push({ id: "q", ad: `“${f.q.trim()}” aramasını`, test: (p) => s.every((x) => x.test(p)), kaldir: { q: "" } });
  if (f.tur.length) k.push({ id: "tur", ad: "Üniversite türünü", test: (p) => f.tur.includes(p.tur), kaldir: { tur: [] } });
  if (f.ucret.length) k.push({ id: "ucret", ad: "Ücret durumunu", test: (p) => !!p.ucret && f.ucret.includes(p.ucret), kaldir: { ucret: [] } });
  if (f.dil.length) k.push({ id: "dil", ad: "Öğretim dilini", test: (p) => !!p.dil && f.dil.includes(p.dil), kaldir: { dil: [] } });
  if (f.sure.length) k.push({ id: "sure", ad: "Öğretim süresini", test: (p) => f.sure.includes(p.sure), kaldir: { sure: [] } });
  if (f.sehir.length) k.push({ id: "sehir", ad: "Şehir seçimini", test: (p) => f.sehir.includes(p.sehir), kaldir: { sehir: [] } });
  if (f.haric.length) k.push({ id: "haric", ad: "Hariç tutulan şehirleri", test: (p) => !f.haric.includes(p.sehir), kaldir: { haric: [] } });
  if (f.dol !== "goster") {
    const yalniz = f.dol === "yalniz";
    k.push({ id: "dol", ad: "Dolmayan / yeni açılan süzgecini", test: (p) => geride(p) === yalniz, kaldir: { dol: "goster" } });
  }
  let a: [number, number] | null = null;
  if (f.aralik === "elle") {
    const x = rakam(f.enAz), y = rakam(f.enCok);
    // Ters girilmişse (en iyi > en son) sınırlar yer değiştirir: sonuç boş kalmasın
    if (x && y) a = [Math.min(x, y), Math.max(x, y)];
    else if (x || y) a = [x ?? 1, y ?? Infinity];
  } else if (f.aralik === "akilli" && sira) a = araligi(sira);
  if (a) {
    const [x, y] = a;
    k.push({ id: "aralik", ad: "Başarı sırası aralığını", test: (p) => p.sira !== null && p.sira >= x && p.sira <= y && (f.aralik === "elle" || !p.baraj || !sira || sira <= p.baraj), kaldir: { aralik: "tumu" } });
  }
  return k;
}

/**
 * Arama sonucunu ikiye ayırır: adı (program, üniversite, şehir ya da kod) eşleşenler önde; sözcüklerden biri yalnızca
 * fakülte adında geçtiği için gelenler ("bilgisayar mühendisliği" → Bilgisayar ve Bilişim Fakültesi'ndeki Yapay Zeka
 * Mühendisliği) ayrı. Sıra her grupta korunur; toplam değişmez.
 */
export function adaGoreAyir<T extends Program>(sonuc: readonly T[], q: string, veri: readonly Program[] | null): { ad: T[]; fakulte: T[] } {
  const s = sozcukler(q, veri);
  if (!s.length) return { ad: [...sonuc], fakulte: [] };
  const ad: T[] = [], fakulte: T[] = [];
  for (const p of sonuc) (s.every((x) => x.adda(p)) ? ad : fakulte).push(p);
  return { ad, fakulte };
}

/** Sonuç özeti: güvenli + hedef + iddialı + baraj dışı + sırası olmayan = toplam (sıra yoksa yalnız toplam) */
export interface Ozet { toplam: number; guvenli: number; hedef: number; surpriz: number; baraj: number; sirasiz: number }
export function ozetSay(sonuc: readonly Program[], sira: number | null): Ozet {
  const o: Ozet = { toplam: sonuc.length, guvenli: 0, hedef: 0, surpriz: 0, baraj: 0, sirasiz: 0 };
  if (sira) for (const p of sonuc) { const x = olasilik(p, sira); if (x) o[x]++; else o.sirasiz++; }
  return o;
}

/** Diğer filtrelere uyup başarı sırası barajı yüzünden "Bana uygun"da hiç görünmeyen programlar (ör. 380 binde mühendislikler: ilk 300 bin) */
export function barajGizli(veri: readonly Program[], aktif: readonly Kural[], sira: number | null, aralik: Aralik) {
  if (!sira || aralik !== "akilli") return null;
  const diger = aktif.filter((k) => k.id !== "aralik");
  const gizli = veri.filter((p) => p.baraj && sira > p.baraj && diger.every((k) => k.test(p)));
  return gizli.length ? { n: gizli.length, barajlar: [...new Set(gizli.map((p) => p.baraj!))].sort((a, b) => a - b) } : null;
}
