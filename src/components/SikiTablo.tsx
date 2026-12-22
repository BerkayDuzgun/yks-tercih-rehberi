"use client";
import type { CSSProperties } from "react";
import { tabloHtml } from "@/lib/baglanti";

/**
 * Özet tablosu (.tp): gövde HTML'i sunucuda ve istemcide sıkı veriden aynı üretilir; RSC'de yalnızca sıkı veri taşınır
 * (HTML dizgesi RSC'de her < ve > için 6 bayt kaçış taşırdı).
 */
/** iki: dar ekranda iki sütunlu kart (çok sütunlu tablolar için; globals.css .tp.iki) */
export function SikiTablo({ v, kok, ilk, sutunlar, baslik, iki }: { v: string; kok: string; ilk: string; sutunlar: string[]; baslik: string; iki?: boolean }) {
  return (
    <table className={iki ? "tp iki" : "tp"} style={Object.fromEntries(sutunlar.map((s, i) => [`--s${i + 1}`, `"${s}"`])) as CSSProperties}>
      <caption className="sr-only">{baslik}</caption>
      <thead><tr><th scope="col">{ilk}</th>{sutunlar.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
      <tbody dangerouslySetInnerHTML={{ __html: tabloHtml(v, kok) }} />
    </table>
  );
}
