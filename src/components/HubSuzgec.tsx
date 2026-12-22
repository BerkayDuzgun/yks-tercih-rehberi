"use client";
import { useId, useState } from "react";

const sade = (s: string) => s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/**
 * Dizin sayfalarında (bölümler, üniversiteler, şehirler) listede süzme. Bağlantılar sunucuda çizilmiş ham
 * HTML olduğundan DOM üzerinde gizlenir: ek veri indirilmez, JS yükü birkaç yüz bayttır.
 */
export function HubSuzgec({ ne }: { ne: string }) {
  const id = useId();
  const [sonuc, setSonuc] = useState<number | null>(null);
  const suz = (q: string) => {
    const s = sade(q.trim());
    let n = 0;
    for (const g of document.querySelectorAll<HTMLElement>("[data-hub] section")) {
      let gorunen = 0;
      for (const li of g.querySelectorAll("li")) {
        const uy = !s || sade(li.textContent ?? "").includes(s) || sade(g.querySelector("h2")?.textContent ?? "").includes(s);
        li.hidden = !uy; if (uy) gorunen++;
      }
      g.hidden = !gorunen; n += gorunen;
    }
    document.querySelector<HTMLElement>("[data-harfler]")?.toggleAttribute("hidden", !!s);
    setSonuc(s ? n : null);
  };
  return (
    <div className="mt-5 max-w-md">
      <label htmlFor={id} className="text-sm font-semibold">Listede ara</label>
      <input id={id} type="search" className="alan mt-1" placeholder={`Örn. ${ne === "bölüm" ? "hemşirelik" : ne === "şehir" ? "izmir" : "ankara"}`} autoComplete="off" enterKeyHint="search" onChange={(e) => suz(e.target.value)} />
      <p aria-live="polite" className="mt-1 min-h-5 text-sm text-soluk">{sonuc === null ? "" : sonuc ? `${sonuc.toLocaleString("tr-TR")} ${ne} bulundu.` : `Bu adla ${ne} yok. Tüm programlarda aramak için ana sayfadaki arama kutusunu kullan.`}</p>
    </div>
  );
}
