"use client";
import { ArrowLeft, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * Yerel <dialog>.
 * - tur="alt" (varsayılan): mobilde alttan açılan sayfa, masaüstünde ortalanan pencere (filtreler vb.).
 * - tur="sayfa": mobilde tam ekran sayfa (üstte "Geri" + başlık), masaüstünde ortada geniş panel (max-w-3xl).
 * globals.css'teki `dialog` kuralı katman dışında olduğundan "sayfa" ölçüleri `!` ile verilir.
 * `etiketId` verilirse pencerenin erişilebilir adı başlık çubuğu yerine o öğeden gelir (ör. içerikteki büyük başlık).
 */
export function Pencere({ baslik, kapat, children, alt, tur = "alt", etiketId }: {
  baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode; tur?: "alt" | "sayfa"; etiketId?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    const d = ref.current!, once = document.activeElement as HTMLElement | null;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => { d.close(); document.body.style.overflow = ""; if (once?.isConnected) once.focus(); };
  }, []);
  const sayfa = tur === "sayfa";
  return (
    <dialog ref={ref} aria-labelledby={etiketId ?? id} onCancel={(e) => { e.preventDefault(); kapat(); }}
      onClick={(e) => e.target === e.currentTarget && kapat()}
      className={sayfa ? "m-0! h-dvh! max-h-dvh! rounded-none! border-0! md:m-auto! md:h-auto! md:max-h-[90dvh]! md:max-w-3xl! md:rounded-md! md:border!" : undefined}>
      <div className={`flex flex-col ${sayfa ? "h-full max-h-dvh md:max-h-[90dvh]" : "max-h-[88dvh]"}`}>
        {sayfa
          ? <div className="flex items-center gap-2 border-b border-cizgi pr-2 pb-1.5 pl-2 pt-[max(.375rem,env(safe-area-inset-top))]">
              <button className="btn -ml-1 shrink-0 px-2 md:hidden" onClick={kapat}><ArrowLeft size={20} aria-hidden />Geri</button>
              <h2 id={id} className="ust min-w-0 flex-1 truncate md:pl-3">{baslik}</h2>
              <button className="btn hidden shrink-0 px-0 md:inline-flex" onClick={kapat} aria-label="Kapat"><X size={22} /></button>
            </div>
          : <div className="flex items-start justify-between gap-3 border-b border-cizgi py-3 pr-2 pl-5">
              <h2 id={id} className="pt-2 text-lg font-bold">{baslik}</h2>
              <button className="btn px-0" onClick={kapat} aria-label="Kapat"><X size={22} /></button>
            </div>}
        <div data-kaydir className={`overflow-y-auto overscroll-contain ${sayfa ? "min-h-0 flex-1 px-5 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-7" : "p-5"}`}>{children}</div>
        {alt && <div className="flex gap-3 border-t border-cizgi p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>}
      </div>
    </dialog>
  );
}
