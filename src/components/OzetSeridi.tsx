import type { CSSProperties } from "react";
import { OLASILIK, type PuanTuru } from "@/lib/data";
import { Sayac } from "./Sayac";

export interface Ozet { toplam: number; guvenli: number; hedef: number; surpriz: number }

/**
 * Araç panelinin altındaki canlı özet: o anki sonuçlardan sayılır (olasilik()).
 * aria-live yok: sonuç sayısını sonuç başlığındaki canlı bölge zaten okutuyor.
 */
export function OzetSeridi({ ozet, sira, pt, yukleniyor }: { ozet: Ozet; sira: number | null; pt: PuanTuru; yukleniyor: boolean }) {
  const parca = (n: number, ad: string, renk: string) => (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap"><i aria-hidden className={`size-2 ${renk}`} /><Sayac n={n} className="text-white" /> {ad}</span>
  );
  return (
    <div style={{ "--bant-yan": "var(--bant-derin)" } as CSSProperties} className="bant yazdirma bg-bant-derin text-bant-soluk">
      <div className="mx-auto flex min-h-11 max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm">
        {yukleniyor ? <span>Programlar yükleniyor…</span>
          : sira ? <>
            <span className="whitespace-nowrap">Sıralamanla <Sayac n={ozet.toplam} className="text-white" /> program</span>
            <span aria-hidden>·</span>{parca(ozet.guvenli, "güvenli", "bg-[#7cc191]")}
            <span aria-hidden>·</span>{parca(ozet.hedef, "hedef", "bg-[#c9d3f5]")}
            <span aria-hidden>·</span>{parca(ozet.surpriz, OLASILIK.surpriz.ad.toLocaleLowerCase("tr"), "bg-[#f58a5c]")}
          </>
          : <>
            <span className="whitespace-nowrap"><Sayac n={ozet.toplam} className="text-white" /> {pt} programı</span>
            <span aria-hidden>·</span><span>Sıralamanı yaz; güvenli, hedef ve iddialı olanları sayalım.</span>
          </>}
      </div>
    </div>
  );
}
