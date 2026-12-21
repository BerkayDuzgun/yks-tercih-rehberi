"use client";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { REKLAM_ONIZLEME, REKLAM_SLOT, SITE, type ReklamYeri } from "@/lib/site";
import { useOnay } from "@/lib/store";

/**
 * Tek reklam bileşeni (_ortak/REKLAM.md). Kurallar:
 * - Kimlik yoksa ve önizleme kapalıysa hiçbir şey çizmez (DOM'da boşluk kalmaz).
 * - Gerçek reklam yalnızca "Kabul et" onayıyla çizilir; reddedilirse ya da onay beklenirken yer hiç oluşmaz.
 * - Her yerin sabit yüksekliği vardır (CLS 0); betik ilk slot görünür olunca bir kez yüklenir; push her slotta bir kez.
 * - Baskıda gizli (yazdirma); içerikten çizgi ve ≥24px boşlukla ayrılır, kart gibi görünmez.
 */
const YER: Record<ReklamYeri, { sinif: string; boyut: ReactNode }> = {
  liste: { sinif: "min-h-[250px] sm:min-h-[280px]", boyut: <><span className="sm:hidden">250 px</span><span className="max-sm:hidden">280 px</span></> },
  sonuc: { sinif: "min-h-[280px]", boyut: "280 px" },
  yan: { sinif: "min-h-[600px] w-[300px]", boyut: "300 × 600" },
  icerik: { sinif: "min-h-[280px]", boyut: "280 px" },
};

let betikIstendi = false;
function betikYukle() {
  if (betikIstendi || document.getElementById("adsense")) return;
  betikIstendi = true;
  const s = document.createElement("script");
  s.id = "adsense"; s.async = true; s.crossOrigin = "anonymous";
  s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${SITE.adClient}`;
  s.onerror = () => { /* reklam engelleyici: sessizce geç */ };
  document.head.append(s);
}

const GENIS = "(min-width: 1280px)";
const genisAbone = (f: () => void) => { const m = matchMedia(GENIS); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
/** "yan" yalnızca ≥1280px'te var olur: dar ekranda DOM'a hiç girmez (gizli slota reklam istenmez) */
const useGenis = () => useSyncExternalStore(genisAbone, () => matchMedia(GENIS).matches, () => false);

/** Bu yerde reklam (ya da önizleme kutusu) çizilecek mi: düzen buna göre yer açar */
export function useReklam(yer: ReklamYeri) {
  const onay = useOnay(), genis = useGenis();
  const canli = !!SITE.adClient && !!REKLAM_SLOT[yer] && onay === "kabul";
  return { canli, goster: (canli || REKLAM_ONIZLEME) && (yer !== "yan" || genis) };
}

/** liste yerinde kök öğe <li> olur (sonuç listesinin içinde, tam satır) */
export function AdSlot({ yer, className = "" }: { yer: ReklamYeri; className?: string }) {
  const { canli, goster } = useReklam(yer);
  const kok = useRef<HTMLElement>(null), itildi = useRef(false);
  const slot = REKLAM_SLOT[yer];

  useEffect(() => {
    if (!canli || !goster || itildi.current || !kok.current) return;
    const el = kok.current;
    const io = new IntersectionObserver((g) => {
      if (!g.some((x) => x.isIntersecting) || itildi.current) return;
      itildi.current = true; io.disconnect();
      betikYukle();
      try { ((window as unknown as { adsbygoogle?: object[] }).adsbygoogle ??= []).push({}); } catch { /* engelleyici */ }
    }, { rootMargin: "300px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [canli, goster]);

  if (!goster) return null;
  const { sinif, boyut } = YER[yer];
  const reklam = (
    <aside ref={kok} aria-label="Reklam" data-reklam={yer}
      className={`yazdirma border-y border-cizgi py-3 ${yer === "yan" ? "" : "my-8"} ${className}`}>
      <p aria-hidden className="mb-2 font-mono text-[10px] tracking-[.08em] text-soluk uppercase">Reklam</p>
      {canli
        ? <ins className={`adsbygoogle block ${sinif}`} style={yer === "yan" ? { display: "inline-block", width: 300, height: 600 } : { display: "block" }} data-ad-client={SITE.adClient} data-ad-slot={slot}
            {...(yer === "yan" ? {} : { "data-ad-format": "auto", "data-full-width-responsive": "true" })} />
        : <div className={`flex items-center justify-center border-2 border-dashed border-cizgi-alan bg-cizgi/40 px-4 text-center text-sm text-soluk ${sinif}`}>
            Reklam alanı · {yer} · {boyut}</div>}
    </aside>
  );
  return yer === "liste" ? <li className="list-none">{reklam}</li> : reklam;
}
