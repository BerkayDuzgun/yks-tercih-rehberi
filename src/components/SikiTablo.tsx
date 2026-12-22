"use client";
import type { CSSProperties } from "react";
import { tabloHtml } from "@/lib/baglanti";

/**
 * Özet tablosu (.tp): gövde HTML'i sunucuda ve istemcide sıkı veriden aynı üretilir; RSC'de yalnızca sıkı veri taşınır
 * (HTML dizgesi RSC'de her < ve > için 6 bayt kaçış taşırdı).
 */
export function SikiTablo({ v, kok, ilk, sutunlar, baslik }: { v: string; kok: string; ilk: string; sutunlar: string[]; baslik: string }) {
  return (
    <table className="tp" style={Object.fromEntries(sutunlar.map((s, i) => [`--s${i + 1}`, `"${s}"`])) as CSSProperties}>
      <caption className="sr-only">{baslik}</caption>
      <thead><tr><th scope="col">{ilk}</th>{sutunlar.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
      <tbody dangerouslySetInnerHTML={{ __html: tabloHtml(v, kok) }} />
    </table>
  );
}
