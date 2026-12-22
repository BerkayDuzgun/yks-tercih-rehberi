import type { CSSProperties } from "react";
import { OLASILIK, SIRA_YILI, type PuanTuru } from "@/lib/data";
import { Sayac } from "./Sayac";

export interface Ozet { toplam: number; guvenli: number; hedef: number; surpriz: number; baraj: number }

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
      <div className="mx-auto flex min-h-11 max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 text-sm">
        {yukleniyor ? <span>Programlar yükleniyor…</span>
          : sira ? <>
            <span className="whitespace-nowrap">Sıralamanla <Sayac n={ozet.toplam} className="text-white" /> program</span>
            {parca(ozet.guvenli, "güvenli", "bg-[#7cc191]")}
            {parca(ozet.hedef, "hedef", "bg-[#c9d3f5]")}
            {parca(ozet.surpriz, OLASILIK.surpriz.ad.toLocaleLowerCase("tr"), "bg-[#f58a5c]")}
            {/* Toplamın geri kalanı da adlandırılır: sayılar birbirini tutsun */}
            {ozet.baraj > 0 && parca(ozet.baraj, "baraj dışı", "bg-bant-soluk")}
            {ozet.toplam - ozet.guvenli - ozet.hedef - ozet.surpriz - ozet.baraj > 0
              && parca(ozet.toplam - ozet.guvenli - ozet.hedef - ozet.surpriz - ozet.baraj, `${SIRA_YILI} sırası yok`, "bg-transparent border border-bant-soluk")}
          </>
          : <>
            <span className="whitespace-nowrap"><Sayac n={ozet.toplam} className="text-white" /> {pt} programı</span>
            <span>Sıralamanı yaz; güvenli, hedef ve iddialı olanları sayalım.</span>
          </>}
      </div>
    </div>
  );
}
