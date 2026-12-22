"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SITE } from "@/lib/site";

const abonesiz = () => () => {};
/** Yanlış adresin son parçasından arama sözcüğü: "/bolum/bilgisayar-muhendisligi-x/" → "bilgisayar muhendisligi x" */
function sozcuk(yol: string) {
  const p = yol.slice(SITE.base.length).split("/").filter(Boolean);
  let s = p[p.length - 1] ?? "";
  try { s = decodeURIComponent(s); } catch { /* bozuk kodlama: olduğu gibi */ }
  return { tur: p[0] ?? "", q: s.replace(/[-_+]+/g, " ").replace(/\.\w+$/, "").trim().slice(0, 60) };
}
const TUR: Record<string, string> = { universite: "üniversite", bolum: "bölüm", il: "şehir" };

/** 404 önerileri: adresten çıkarılan arama, arama kutusu ve dizin sayfaları. Sunucuda adres bilinmez: öneri yalnızca tarayıcıda çizilir. */
export function BulunamadiOneri() {
  const yol = useSyncExternalStore(abonesiz, () => location.pathname, () => "");
  const { tur, q } = sozcuk(yol);
  return (
    <>
      {q && <p className="mt-4"><Link prefetch={false} className="btn-ana no-underline" href={`/?aralik=tumu&q=${encodeURIComponent(q)}`} data-oneri>“{q}” için program ara</Link>
        {TUR[tur] && <span className="mt-1 block text-sm text-soluk">Adres bir {TUR[tur]} sayfasına benziyor; adı aramada yazarak bulabilirsin.</span>}</p>}
      <form action={`${SITE.base}/`} method="get" role="search" className="mt-6 max-w-md">
        <label className="block text-sm font-semibold">Program, üniversite veya şehir ara
          <span className="mt-1 flex gap-2">
            <input name="q" type="search" enterKeyHint="search" autoComplete="off" placeholder="tıp ankara, odtü, işletme…" className="alan min-w-0 flex-1 text-base" />
            <input type="hidden" name="aralik" value="tumu" />
            <button className="btn-ana">Ara</button>
          </span></label>
      </form>
      <h2>Dizinler</h2>
      <ul className="baglanti mt-3 list-none pl-0">
        {([["/universite/", "Üniversiteler"], ["/bolum/", "Bölümler"], ["/il/", "Şehirler"], ["/hesapla/", "Puan ve sıralama hesapla"], ["/sss/", "Tercih rehberi"]] as const).map(([h, a]) =>
          <li key={h}><Link prefetch={false} href={h}>{a}</Link></li>)}
      </ul>
    </>
  );
}
