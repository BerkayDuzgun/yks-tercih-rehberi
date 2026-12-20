"use client";
import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

/** Mobilde alttan açılan, masaüstünde ortalanan yerel <dialog> */
export function Pencere({ baslik, kapat, children, alt }: { baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId();
  useEffect(() => {
    const d = ref.current!, once = document.activeElement as HTMLElement | null;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => { d.close(); document.body.style.overflow = ""; if (once?.isConnected) once.focus(); };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); kapat(); }}
      onClick={(e) => e.target === e.currentTarget && kapat()}>
      <div className="flex max-h-[88dvh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-cizgi py-3 pr-2 pl-5">
          <h2 id={id} className="pt-2 text-lg font-bold">{baslik}</h2>
          <button className="btn px-0" onClick={kapat} aria-label="Kapat"><X size={22} /></button>
        </div>
        <div className="overflow-y-auto overscroll-contain p-5">{children}</div>
        {alt && <div className="flex gap-3 border-t border-cizgi p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>}
      </div>
    </dialog>
  );
}
