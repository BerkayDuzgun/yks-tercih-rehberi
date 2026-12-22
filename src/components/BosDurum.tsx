import { AMBLEM_PATHS, AMBLEM_VIEWBOX } from "./BrandLogo";
import { sayi } from "@/lib/data";

export interface Oneri { id: string; ad: string; n: number; kaldir: () => void }
/** Aranan bölüm başka bir puan türünde varsa: o türe geçiş */
export interface PtOnerisi { pt: string; n: number; gec: () => void }

/** Amblemin iki yüzü çizgi olarak; aralarındaki yol kesik çizgiyle boş: "bu yolda program yok" */
function BosYol() {
  return (
    <svg viewBox={AMBLEM_VIEWBOX} aria-hidden focusable="false" className="size-16 shrink-0">
      {AMBLEM_PATHS.map((p) => (
        <path key={p.d} d={p.d} fill="none" strokeWidth="1.25" strokeLinejoin="round" className={p.rol === "ana" ? "stroke-marka" : "stroke-vurgu"} />))}
      <path d="M15.75 28L17 6" fill="none" strokeWidth="1.25" strokeDasharray="1.5 2.5" strokeLinecap="round" className="stroke-soluk" />
    </svg>
  );
}

/**
 * Sonuç yoksa: küçük çizim, tek cümle ve tek tık "Filtreleri gevşet" (en çok daraltan filtreyi kaldırır;
 * hiçbiri tek başına sonuç getirmiyorsa tümünü temizler). Ayrıca filtre başına "… kaldır" önerileri.
 */
export function BosDurum({ oneriler, temizle, ptOnerileri = [], aranan = "" }: { oneriler: Oneri[]; temizle: () => void; ptOnerileri?: PtOnerisi[]; aranan?: string }) {
  const iyi = oneriler.filter((o) => o.n > 0);
  const en = iyi[0];
  return (
    <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-start">
      <BosYol />
      <div className="min-w-0">
        <h2 className="text-lg font-bold">Bu filtrelerle eşleşen program yok</h2>
        {ptOnerileri.length > 0 && <div className="mt-2" data-pt-onerisi>
          <p className="text-sm">“{aranan}” bu puan türünde yok; {ptOnerileri.map((o, i) => <span key={o.pt}>{i ? ", " : ""}<b>{o.pt}</b> puan türünde <b className="rakam">{sayi(o.n)}</b> programın adında geçiyor</span>)}.</p>
          <div className="mt-2 flex flex-wrap gap-2">{ptOnerileri.map((o, i) => (
            <button key={o.pt} type="button" className={i ? "btn-sade" : "btn-ana"} onClick={o.gec}>{o.pt} programlarında ara</button>))}</div>
        </div>}
        <p className="mt-1 text-sm text-soluk">
          {en ? <>En çok daraltan: {en.ad.replace(/n[ıiuü]$/, "")}. Onu kaldırınca <b className="rakam text-metin">{sayi(en.n)}</b> program çıkıyor.</>
            : "Hiçbir filtre tek başına sonuç getirmiyor; tümünü temizleyip yeniden başlayabilirsin."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={ptOnerileri.length ? "btn-sade" : "btn-ana"} onClick={en ? en.kaldir : temizle}>Filtreleri gevşet</button>
          {iyi.map((o) => (
            <button key={o.id} type="button" className="btn-sade" onClick={o.kaldir}>{o.ad} kaldır (<span className="rakam">{sayi(o.n)}</span> sonuç)</button>))}
          <button type="button" className="btn-sade" onClick={temizle}>Tüm filtreleri sıfırla</button>
        </div>
      </div>
    </div>
  );
}
