"use client";
import { bekleyenleriYaz } from "./urlDurum";
// Paylaşılabilir ayrıntı görünümü: /?...&ayrinti=KOD
// Kodu okuyup pencereyi açan: components/AyrintiKatmani.tsx. Açmak geçmişe bir kayıt ekler (pushState), böylece tarayıcının geri tuşu ayrıntıyı kapatır.
// Not: Kesif'in useUrlDurum kodlayıcısı adresi yeniden yazarken `ayrinti` parametresini korumalıdır
// (yaz() içinde ayrintiKodu() değerini aynen geri koyar).
import { useSyncExternalStore } from "react";

const OLAY = "yks:ayrinti";
const KOD = /^\d{9}$/;

/** Adresteki geçerli ayrıntı kodu (9 haneli ÖSYM kodu) ya da null */
export function ayrintiKodu(): string | null {
  if (typeof window === "undefined") return null;
  const k = new URLSearchParams(location.search).get("ayrinti");
  return k && KOD.test(k) ? k : null;
}

function adres(kod: string | null) {
  const p = new URLSearchParams(location.search);
  if (kod) p.set("ayrinti", kod); else p.delete("ayrinti");
  const q = p.toString().replaceAll("%2C", ",");
  return location.pathname + (q ? `?${q}` : "") + location.hash;
}

/**
 * Ayrıntıyı bulunulan sayfada açar (ana sayfa, tercihlerim ve karşılaştır sayfalarında AyrintiKatmani var).
 * `degistir: true`: açık ayrıntıdan başka bir programa geçerken geçmişe yeni kayıt eklemez (replaceState);
 * böylece geri tuşu tek basışta ayrıntıyı kapatır. Geçmiş kaydının durumu korunur, ayrintiKapat doğru çalışır.
 */
export function ayrintiAc(kod: string, { degistir = false }: { degistir?: boolean } = {}) {
  if (!KOD.test(kod)) return;
  // Bekleyen filtre değişikliği önce adrese geçsin: geri tuşu ayrıntıyı kapatınca son filtre kaybolmasın
  bekleyenleriYaz();
  if (degistir && ayrintiKodu()) history.replaceState(history.state, "", adres(kod));
  else history.pushState({ ayrinti: kod }, "", adres(kod));
  window.dispatchEvent(new Event(OLAY));
}

/** Paylaşım için tam adres: sitenin kökünde yalnızca ayrıntı kodu */
export const ayrintiAdresi = (kod: string, base = "") => `${location.origin}${base}/?ayrinti=${kod}`;

/** Kapat: ayrıntıyı biz açtıysak geri git (geri tuşuyla aynı), paylaşılan bağlantıyla geldiyse parametreyi sil */
export function ayrintiKapat() {
  if ((history.state as { ayrinti?: string } | null)?.ayrinti) history.back();
  else { history.replaceState(null, "", adres(null)); window.dispatchEvent(new Event(OLAY)); }
}

function abone(f: () => void) {
  window.addEventListener("popstate", f);
  window.addEventListener(OLAY, f);
  return () => { window.removeEventListener("popstate", f); window.removeEventListener(OLAY, f); };
}
/** Açık ayrıntının kodu; sunucu çiziminde null */
export const useAyrintiKodu = () => useSyncExternalStore(abone, ayrintiKodu, () => null);

/** Adresteki ham `ayrinti` değeri (biçimi denetlenmez): geçersiz kodda "bulunamadı" göstermek için */
const ayrintiHam = () => (typeof window === "undefined" ? null : new URLSearchParams(location.search).get("ayrinti") || null);
export const useAyrintiParam = () => useSyncExternalStore(abone, ayrintiHam, () => null);
