"use client";
import { useEffect, useState } from "react";
import { programlar, type Program } from "./data";
import type { Kayit } from "./store";

/** Saklanan kodları güncel veriden çözer */
export function useKayitlar(kayitlar: Kayit[]) {
  const [yuklu, setYuklu] = useState<{ t: string; m: Map<string, Program> } | null>(null);
  const [hata, setHata] = useState(false);
  const turler = [...new Set(kayitlar.map((k) => k.pt))].sort().join();
  useEffect(() => {
    if (!turler) return;
    let canli = true;
    Promise.all(turler.split(",").map((t) => programlar(t as Kayit["pt"]))).then(
      (d) => { if (canli) { setYuklu({ t: turler, m: new Map(d.flat().map((p) => [p.kod, p])) }); setHata(false); } },
      () => canli && setHata(true));
    return () => { canli = false; };
  }, [turler]);
  // Yüklü harita başka puan türleri içinse yeni veri gelene kadar "yükleniyor" say
  return { harita: yuklu?.t === turler ? yuklu.m : null, hata };
}
