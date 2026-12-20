"use client";
import { useEffect, useRef, useState } from "react";
import { sayi } from "@/lib/data";

const SURE = 180;

/**
 * Sayı değişince eski değerden yenisine 180 ms'de sayar (requestAnimationFrame).
 * prefers-reduced-motion açıksa ya da ilk çizimde animasyon yok: değer anında yazılır.
 */
export function Sayac({ n, className }: { n: number; className?: string }) {
  const [g, setG] = useState(n);
  const gosterilen = useRef(n);
  useEffect(() => {
    const bas = gosterilen.current;
    if (bas === n) return;
    const azalt = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (azalt) { gosterilen.current = n; setG(n); return; }
    let id = 0;
    const t0 = performance.now();
    const adim = (t: number) => {
      const x = Math.min(1, (t - t0) / SURE), e = 1 - (1 - x) ** 3;
      const v = Math.round(bas + (n - bas) * e);
      gosterilen.current = v;
      setG(v);
      if (x < 1) id = requestAnimationFrame(adim);
    };
    id = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(id);
  }, [n]);
  return <b className={`rakam ${className ?? ""}`}>{sayi(g)}</b>;
}
