"use client";
import { useSyncExternalStore } from "react";
import type { PuanTuru } from "./data";

export interface Kayit { kod: string; pt: PuanTuru }
const PREFIX = "yks:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try { if (ham !== null) deger = JSON.parse(ham) as T; } catch { /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
function kalici<T>(ad: string, bos: T) {
  return () => useSyncExternalStore(abone, () => oku(ad, bos), () => bos);
}

const BOS: Kayit[] = [];
export const TERCIH_SINIRI = 24;
export const KIYAS_SINIRI = 3;
export const useListe = kalici<Kayit[]>("liste", BOS);
export const useKiyas = kalici<Kayit[]>("kiyas", BOS);
export const useSira = kalici<number | null>("sira", null);
export const usePuanTuru = kalici<PuanTuru>("puanTuru", "SAY");
export const useOnay = kalici<"kabul" | "gerekli" | null | "bekliyor">("cerez", "bekliyor");

function degistir(ad: "liste" | "kiyas", k: Kayit, sinir: number): boolean {
  const l = oku<Kayit[]>(ad, BOS);
  if (l.some((x) => x.kod === k.kod)) { yaz(ad, l.filter((x) => x.kod !== k.kod)); return true; }
  if (l.length >= sinir) return false;
  yaz(ad, [...l, { kod: k.kod, pt: k.pt }]);
  return true;
}
export const listeDegistir = (k: Kayit) => degistir("liste", k, TERCIH_SINIRI);
export const kiyasDegistir = (k: Kayit) => degistir("kiyas", k, KIYAS_SINIRI);
export function tasi(i: number, yon: -1 | 1) {
  const l = [...oku<Kayit[]>("liste", BOS)], j = i + yon;
  if (j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j]!, l[i]!];
  yaz("liste", l);
}
