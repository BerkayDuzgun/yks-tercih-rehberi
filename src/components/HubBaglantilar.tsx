"use client";
import { baglantilar, coz } from "@/lib/baglanti";

/** Dizin grubunun bağlantıları: sunucuda ve istemcide aynı HTML, RSC'de yalnızca sıkı veri (lib/baglanti.ts) */
export function HubBaglantilar({ v }: { v: string }) {
  return <ul className="baglanti" dangerouslySetInnerHTML={{ __html: baglantilar(coz(v), true) }} />;
}
