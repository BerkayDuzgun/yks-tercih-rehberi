"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { PUAN_TURLERI, type PuanTuru } from "./data";

export interface Kayit { kod: string; pt: PuanTuru }
type Siralar = Partial<Record<PuanTuru, number>>;
const PREFIX = "yks:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();
/** localStorage'a yazılamayan anahtarlar: bu oturumda bellekteki değer geçerli */
const yazilamadi = new Set<string>();
/** Okunurken bozuk/eski biçimli bulunan anahtarlar (geçerli kısmı kurtarıldı ya da varsayılana dönüldü) */
const bozuk = new Set<string>();

const ptMi = (x: unknown): x is PuanTuru => (PUAN_TURLERI as readonly unknown[]).includes(x);
const siraMi = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x > 0;
const kayitlarMi = (x: unknown): x is Kayit[] =>
  Array.isArray(x) && x.every((k) => !!k && typeof k === "object" && typeof (k as Kayit).kod === "string" && ptMi((k as Kayit).pt));
const siralarMi = (x: unknown): x is Siralar =>
  !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([k, v]) => ptMi(k) && siraMi(v));

function hamOku(ad: string): string | null {
  const ham = localStorage.getItem(PREFIX + ad);
  if (ham !== null || ad !== "siralar") return ham;
  // Eski sürüm tek bir "sira" saklıyordu: o an seçili puan türüne taşı
  try {
    const eski: unknown = JSON.parse(localStorage.getItem(PREFIX + "sira") ?? "null");
    const pt: unknown = JSON.parse(localStorage.getItem(PREFIX + "puanTuru") ?? '"SAY"');
    const yeni = siraMi(eski) ? JSON.stringify({ [ptMi(pt) ? pt : "SAY"]: eski }) : null;
    // Taşıma bir kez yapılır: yeni anahtarı yaz, eskisini sil
    if (yeni !== null) localStorage.setItem(PREFIX + "siralar", yeni);
    localStorage.removeItem(PREFIX + "sira");
    return yeni;
  } catch { return null; }
}
function oku<T>(ad: string, bos: T, gecerli: (x: unknown) => x is T, onar?: (x: unknown) => T | null): T {
  if (yazilamadi.has(ad) && bellek.has(ad)) return bellek.get(ad)!.deger as T;
  let ham: string | null = null;
  try { ham = hamOku(ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try {
    if (ham !== null) {
      const v: unknown = JSON.parse(ham);
      if (gecerli(v)) deger = v;
      else { bozuk.add(ad); deger = onar?.(v) ?? bos; }
    }
  } catch { bozuk.add(ad); /* geçersiz JSON: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); yazilamadi.delete(ad); } catch { yazilamadi.add(ad); /* gizli mod / kota: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
function kalici<T>(ad: string, bos: T, gecerli: (x: unknown) => x is T, onar?: (x: unknown) => T | null) {
  const al = () => oku(ad, bos, gecerli, onar);
  return Object.assign(() => useSyncExternalStore(abone, al, () => bos), { al });
}

const BOS: Kayit[] = [];
const BOS_SIRA: Siralar = {};
export const TERCIH_SINIRI = 24;
export const KIYAS_SINIRI = 3;
const ONAYLAR = ["kabul", "gerekli", null, "bekliyor"] as const;
/** Eski/bozuk listeden geçerli satırları kurtarır: kod 9 haneli, puan türü bilinen, yinelenmeyen, sınır kadar */
const kayitOnar = (sinir: number) => (x: unknown): Kayit[] | null => {
  if (!Array.isArray(x)) return null;
  const g = x.filter((k): k is Kayit => !!k && typeof k === "object" && typeof k.kod === "string" && /^\d{9}$/.test(k.kod) && ptMi(k.pt))
    .map((k) => ({ kod: k.kod, pt: k.pt }));
  return g.filter((k, i) => g.findIndex((y) => y.kod === k.kod) === i).slice(0, sinir);
};
const kayitlarSinirli = (sinir: number) => (x: unknown): x is Kayit[] => kayitlarMi(x) && x.length <= sinir && new Set(x.map((k) => k.kod)).size === x.length;
export const useListe = kalici<Kayit[]>("liste", BOS, kayitlarSinirli(TERCIH_SINIRI), kayitOnar(TERCIH_SINIRI));
export const useKiyas = kalici<Kayit[]>("kiyas", BOS, kayitlarSinirli(KIYAS_SINIRI), kayitOnar(KIYAS_SINIRI));
/** Başarı sırası her puan türü için ayrı saklanır */
export const useSiralar = kalici<Siralar>("siralar", BOS_SIRA, siralarMi,
  (x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).filter(([k, v]) => ptMi(k) && siraMi(v))) : null);
/**
 * Bu anahtar okunurken bozuk bulundu mu (kullanıcıya bir kez kısa açıklama için).
 * Etkiden sonra okunur: sunucu çıktısıyla ilk istemci çizimi aynı kalsın.
 */
export function useBozuk(ad: "liste" | "kiyas"): boolean {
  const [b, setB] = useState(false);
  useEffect(() => { (ad === "liste" ? useListe : useKiyas).al(); setB(bozuk.has(ad)); }, [ad]);
  return b;
}
export const usePuanTuru = kalici<PuanTuru>("puanTuru", "SAY", ptMi);
export const useOnay = kalici<(typeof ONAYLAR)[number]>("cerez", "bekliyor",
  (x): x is (typeof ONAYLAR)[number] => (ONAYLAR as readonly unknown[]).includes(x));
/** Hesap sayfasından gelen kesin yerleştirme puanı (puan türü başına; puanKiyas.ts). Netlerden tahmin edilen puan yazılmaz. */
type Puanlar = Partial<Record<PuanTuru, { puan: number; sira: number }>>;
const puanKaydiMi = (v: unknown): v is { puan: number; sira: number } =>
  !!v && typeof v === "object" && typeof (v as { puan: unknown }).puan === "number" && (v as { puan: number }).puan >= 100 && (v as { puan: number }).puan <= 600 && siraMi((v as { sira: unknown }).sira);
const puanlarMi = (x: unknown): x is Puanlar => !!x && typeof x === "object" && !Array.isArray(x) && Object.entries(x).every(([k, v]) => ptMi(k) && puanKaydiMi(v));
export const usePuanlar = kalici<Puanlar>("puanlar", {}, puanlarMi,
  (x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).filter(([k, v]) => ptMi(k) && puanKaydiMi(v))) : null);
export function puanYaz(pt: PuanTuru, kayit: { puan: number; sira: number } | null) {
  const s = { ...usePuanlar.al() };
  if (kayit && puanKaydiMi(kayit)) s[pt] = kayit; else delete s[pt];
  yaz("puanlar", s);
}
export function siraYaz(pt: PuanTuru, sira: number | null) {
  const s = { ...useSiralar.al() };
  if (siraMi(sira)) s[pt] = sira; else delete s[pt];
  yaz("siralar", s);
}

function degistir(ad: "liste" | "kiyas", k: Kayit, sinir: number): boolean {
  const l = (ad === "liste" ? useListe : useKiyas).al();
  if (l.some((x) => x.kod === k.kod)) { yaz(ad, l.filter((x) => x.kod !== k.kod)); return true; }
  if (l.length >= sinir) return false;
  yaz(ad, [...l, { kod: k.kod, pt: k.pt }]);
  return true;
}
export const listeDegistir = (k: Kayit) => degistir("liste", k, TERCIH_SINIRI);
export const kiyasDegistir = (k: Kayit) => degistir("kiyas", k, KIYAS_SINIRI);
export function tasi(i: number, yon: -1 | 1) {
  const l = [...useListe.al()], j = i + yon;
  if (j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j]!, l[i]!];
  yaz("liste", l);
}

/** Deneme takibi: yalnızca bu cihazda (localStorage "yks:denemeler"), sunucuya gitmez */
export interface Deneme { id: string; ad: string; tarih: string; pt: PuanTuru; puan: number; sira: number | null }
export const DENEME_SINIRI = 40;
const denemelerMi = (x: unknown): x is Deneme[] => Array.isArray(x) && x.every((d) => !!d && typeof d === "object"
  && typeof (d as Deneme).id === "string" && typeof (d as Deneme).ad === "string" && typeof (d as Deneme).tarih === "string"
  && ptMi((d as Deneme).pt) && typeof (d as Deneme).puan === "number" && Number.isFinite((d as Deneme).puan)
  && ((d as Deneme).sira === null || siraMi((d as Deneme).sira)));
const BOS_DENEME: Deneme[] = [];
export const useDenemeler = kalici<Deneme[]>("denemeler", BOS_DENEME, denemelerMi);
export function denemeEkle(d: Omit<Deneme, "id">) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  yaz("denemeler", [...useDenemeler.al(), { ...d, id }].slice(-DENEME_SINIRI));
}
export const denemeSil = (id: string) => yaz("denemeler", useDenemeler.al().filter((d) => d.id !== id));
