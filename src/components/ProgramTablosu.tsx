"use client";
import { ArrowDown, ArrowLeftRight, ArrowUp, ArrowUpDown } from "lucide-react";
import { OLASILIK, PUAN_YILI, SIRA_YILI, olasilik, puan, sayi, type Program } from "@/lib/data";
import { dogalYon, type Sirala, type Yon } from "@/lib/arama";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir } from "@/lib/store";
import { Etiketler, SERIT } from "./ProgramKarti";

interface Sutun { k: Sirala; ad: string; sayi?: boolean; sinif?: string }
const SUTUNLAR: Sutun[] = [
  // Sıra ve taban programın hemen yanında: telefonda yana kaydırmadan görünür
  { k: "ad", ad: "Program", sinif: "left-0 z-30 w-40 sm:w-52" },
  { k: "sira", ad: `${SIRA_YILI} sırası`, sayi: true },
  { k: "puan", ad: `${PUAN_YILI} taban`, sayi: true },
  { k: "uni", ad: "Üniversite", sinif: "w-44" },
  { k: "sehir", ad: "Şehir", sinif: "whitespace-nowrap" },
  { k: "tur", ad: "Tür", sinif: "whitespace-nowrap" },
  { k: "kont", ad: "Kontenjan", sayi: true, sinif: "whitespace-nowrap" },
  { k: "durum", ad: "Durum", sinif: "whitespace-nowrap" },
];

/**
 * YÖK Atlas alışkanlığı: başlığa tıklayınca o sütuna göre sıralar (tekrar tıklayınca yön değişir),
 * sayılar sağa hizalı, satıra tıklayınca ayrıntı açılır. Dar ekranda tablo kendi kabında yatay kayar;
 * program sütunu solda sabit kalır.
 */
export function ProgramTablosu({ liste, sira, olcut, yon, sec, ac, listedekiler, listeDolu, kiyastakiler, kiyasDolu }: {
  liste: Program[]; sira: number | null; olcut: Sirala; yon: Yon; sec: (k: Sirala, yon: Yon) => void;
  ac: (p: Program) => void; listedekiler: Set<string>; listeDolu: boolean; kiyastakiler: Set<string>; kiyasDolu: boolean;
}) {
  const tikla = (k: Sirala) => sec(k, k === olcut ? (yon === "artan" ? "azalan" : "artan") : dogalYon(k));
  return (<>
    {/* Dar ekranda sıra, taban ve durum sütunları sağda kalır: kaydırılabildiği görünür biçimde söylenir */}
    <p className="mb-2 text-xs text-soluk md:hidden">Tablo yana kayar: üniversite, şehir, kontenjan ve durum sağdaki sütunlarda →</p>
    {/* Telefonda tablo kendi kabında dikey de kayar: yatay kayan kapta sayfaya yapışkan başlık çalışmaz, başlık bu kabın tepesinde sabit kalır */}
    <div className="relative -mx-4 overflow-x-auto overscroll-x-contain border-y border-cizgi bg-kart max-md:max-h-[calc(100dvh-8rem)] max-md:overflow-y-auto md:mx-0 md:border-x" tabIndex={0} role="region" aria-label="Program tablosu, kaydırılabilir" data-tablo-kabi>
      <table className="w-full min-w-[52rem] border-collapse text-left text-sm [overflow-wrap:normal]">
        <caption className="sr-only">Sonuçlar tablo görünümünde. Sütun başlığına basarak sıralayabilirsin; satıra basınca ayrıntı açılır.</caption>
        <thead>
          <tr className="border-b border-metin">
            {SUTUNLAR.map((s) => {
              const etkin = s.k === olcut;
              const Ok = !etkin ? ArrowUpDown : yon === "artan" ? ArrowUp : ArrowDown;
              return (
                <th key={s.k} scope="col" aria-sort={etkin ? (yon === "artan" ? "ascending" : "descending") : undefined}
                  className={`sticky top-0 z-20 border-b border-metin bg-kart p-0 align-bottom font-semibold ${s.sinif ?? ""}`}>
                  <button type="button" onClick={() => tikla(s.k)}
                    className={`flex min-h-11 w-full items-center gap-1 px-2 py-2 text-left text-xs leading-tight hover:text-vurgu-metin ${s.sayi ? "justify-end text-right" : ""} ${etkin ? "text-metin" : "text-soluk"}`}>
                    {s.ad}<Ok size={14} aria-hidden className={etkin ? "text-vurgu" : "opacity-60"} />
                  </button>
                </th>
              );
            })}
            <th scope="col" className="sticky top-0 z-20 border-b border-metin bg-kart px-3 py-2 text-xs font-semibold text-soluk"><span className="sr-only">Tercih listesi ve karşılaştırma</span></th>
          </tr>
        </thead>
        <tbody>
          {liste.map((p) => {
            const o = olasilik(p, sira), listede = listedekiler.has(p.kod), kiyasta = kiyastakiler.has(p.kod);
            return (
              <tr key={p.kod} onClick={() => ac(p)} className="group cursor-pointer border-b border-cizgi align-top hover:bg-marka-zemin">
                <td className={`sticky left-0 z-10 border-l-4 bg-kart p-0 group-hover:bg-marka-zemin ${SERIT[o ?? "yok"]}`}>
                  <button type="button" className="block min-h-11 w-full px-3 py-2 text-left font-semibold leading-snug group-hover:underline decoration-vurgu decoration-2 underline-offset-4"
                    aria-label={`${p.ad}, ${p.uni} ayrıntıları`} onClick={(e) => { e.stopPropagation(); ac(p); }}>
                    {p.ad}<span className="rakam mt-0.5 block text-[11px] font-normal text-soluk">{p.kod}</span>
                  </button>
                  <span className="block px-3 pb-2 empty:hidden [&>span]:mt-0"><Etiketler p={p} /></span>
                </td>
                <td className="rakam px-2 py-2 text-right">{sayi(p.sira)}</td>
                <td className="rakam px-2 py-2 text-right">{puan(p.son.min)}</td>
                <td className="px-2 py-2">{p.uni}</td>
                <td className="px-2 py-2 whitespace-nowrap">{p.sehir}</td>
                <td className="px-2 py-2 whitespace-nowrap">{p.tur}</td>
                <td className="rakam px-2 py-2 text-right">{sayi(p.son.kont)}</td>
                <td className="px-2 py-2">
                  {o ? <span className={`inline-block border-l-4 pl-2 text-xs font-semibold whitespace-nowrap ${SERIT[o]} ${OLASILIK[o].sinif}`}>{OLASILIK[o].ad}</span>
                    : <span className="text-soluk">—</span>}
                </td>
                <td className="px-2 py-1 text-right whitespace-nowrap">
                  <button type="button" aria-pressed={listede} aria-label={`${p.ad}, ${p.uni}: ${listede ? "listeden çıkar" : "tercih listesine ekle"}`}
                    disabled={!listede && listeDolu} title={!listede && listeDolu ? `Liste ${TERCIH_SINIRI} tercihle dolu` : undefined}
                    onClick={(e) => { e.stopPropagation(); listeDegistir(p); }}
                    className={`min-h-11 min-w-11 rounded-kose border px-2 text-xs font-semibold whitespace-nowrap ${listede ? "border-metin" : "border-cizgi-alan hover:border-metin"}`}>
                    {listede ? "Listende" : "Ekle"}
                  </button>
                  <button type="button" aria-pressed={kiyasta} aria-label={`${p.ad}, ${p.uni}: ${kiyasta ? "karşılaştırmadan çıkar" : "karşılaştırmaya ekle"}`}
                    disabled={!kiyasta && kiyasDolu} title={!kiyasta && kiyasDolu ? `En fazla ${KIYAS_SINIRI} program` : "Karşılaştırmaya ekle"}
                    onClick={(e) => { e.stopPropagation(); kiyasDegistir(p); }}
                    className={`ml-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-kose border align-top ${kiyasta ? "border-vurgu text-vurgu-metin" : "border-cizgi-alan hover:border-metin"}`}>
                    <ArrowLeftRight size={16} aria-hidden />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </>);
}
