"use client";
import { BookOpen, Calculator, ListChecks, Moon, Search, SlidersHorizontal, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { REKLAM } from "@/lib/site";
import { BrandLogo } from "./BrandLogo";
import { TERCIH_SINIRI, useListe, useOnay, yaz } from "@/lib/store";

const abonesiz = () => () => {};
const useHazir = () => useSyncExternalStore(abonesiz, () => true, () => false);

function Rozet({ n, ne }: { n: number; ne: string }) {
  return n > 0 ? <><span className="sr-only">, {n} {ne}</span><b aria-hidden className="absolute -top-2 left-3 min-w-5 rounded-kose bg-metin px-1 text-center font-mono text-[11px] leading-5 text-zemin">{n}</b></> : null;
}
function temaDegistir() {
  const yeni = document.documentElement.dataset.tema === "koyu" ? "acik" : "koyu";
  document.documentElement.dataset.tema = yeni;
  yaz("tema", yeni);
}
/** <html data-tema> değişikliğini izler: tema düğmesinin aria-pressed durumu için */
function temaAbone(f: () => void) {
  const g = new MutationObserver(f);
  g.observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  return () => g.disconnect();
}
const useKoyu = () => useSyncExternalStore(temaAbone, () => document.documentElement.dataset.tema === "koyu", () => null);
const etkin = (yol: string, h: string) => (h === "/" ? yol === "/" : yol.startsWith(h.slice(0, -1)));

export function UstCubuk() {
  const n = useListe().length, yol = usePathname(), koyu = useKoyu();
  const git = (h: string) => ({ href: h, "aria-current": etkin(yol, h) ? ("page" as const) : undefined });
  return (
    <header className="bant yazdirma bg-bant text-bant-metin">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 px-4 md:flex-nowrap">
        <Link href="/" className="mr-auto flex min-h-14 shrink-0 items-center" aria-label="Üniversite Yolu YKS ana sayfa"><BrandLogo zemin="koyu" dekoratif /></Link>
        <nav aria-label="Ana menü" className="hidden gap-1 md:flex md:max-lg:gap-0 [&_a]:font-medium [&_a]:whitespace-nowrap md:max-lg:[&_a]:px-2 [&_a]:text-bant-soluk [&_a:hover]:text-white [&_a[aria-current=page]]:text-white [&_a[aria-current=page]]:underline [&_a[aria-current=page]]:decoration-white [&_a[aria-current=page]]:decoration-2 [&_a[aria-current=page]]:underline-offset-8">
          <Link className="btn" {...git("/")}>Program ara</Link><Link className="btn" {...git("/hesapla/")}>Puan hesapla</Link><Link className="btn" {...git("/tercihlerim/")}>Tercihlerim<span className="rakam rounded-sm bg-white/15 px-1.5 py-0.5 text-xs text-white">{n}<span className="md:max-lg:sr-only">/{TERCIH_SINIRI}</span></span></Link>
          <Link className="btn" {...git("/karsilastir/")}>Karşılaştır</Link><Link className="btn" href="/rehber/" aria-current={/^\/(rehber|sss|takvim)\//.test(yol) ? "page" : undefined}>Rehber</Link>
        </nav>
        <button className="btn px-0" onClick={temaDegistir} aria-label="Açık veya koyu görünüme geç" aria-pressed={koyu ?? undefined}><Moon size={20} className="ikon-acik" /><Sun size={20} className="ikon-koyu" /></button>
      </div>
    </header>
  );
}

export function AltCubuk() {
  const yol = usePathname(), liste = useListe().length;
  const [filtre, setFiltre] = useState(0);
  useEffect(() => {
    const f = (e: Event) => setFiltre((e as CustomEvent<number>).detail);
    window.addEventListener("yks:filtre-sayisi", f);
    return () => window.removeEventListener("yks:filtre-sayisi", f);
  }, []);
  const sinif = (a: boolean) => `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 text-center text-xs leading-tight font-semibold [overflow-wrap:anywhere] ${a ? "text-metin [&_svg]:text-vurgu" : "text-soluk"}`;
  return (
    <nav aria-label="Alt menü" className="yazdirma fixed inset-x-0 bottom-0 z-30 grid grid-cols-[repeat(5,minmax(0,1fr))] border-t border-cizgi bg-zemin pb-[env(safe-area-inset-bottom)] md:hidden">
      <Link href="/" className={sinif(yol === "/")} aria-current={yol === "/" ? "page" : undefined}><Search size={21} />Ara</Link>
      {yol === "/"
        ? <button className={sinif(false)} onClick={() => window.dispatchEvent(new Event("yks:filtre"))}><span className="relative"><SlidersHorizontal size={21} /><Rozet n={filtre} ne="etkin filtre" /></span>Filtrele</button>
        : <Link href="/?filtre=1" className={sinif(false)}><SlidersHorizontal size={21} />Filtrele</Link>}
      <Link href="/hesapla/" className={sinif(yol.startsWith("/hesapla"))} aria-current={yol.startsWith("/hesapla") ? "page" : undefined}><Calculator size={21} />Hesapla</Link>
      <Link href="/tercihlerim/" className={sinif(yol.startsWith("/tercihlerim"))} aria-current={yol.startsWith("/tercihlerim") ? "page" : undefined}><span className="relative"><ListChecks size={21} /><Rozet n={liste} ne="tercih" /></span>Tercihlerim</Link>
      <Link href="/rehber/" className={sinif(/^\/(rehber|sss|takvim)\//.test(yol))} aria-current={/^\/(rehber|sss|takvim)\//.test(yol) ? "page" : undefined}><BookOpen size={21} />Rehber</Link>
    </nav>
  );
}

export function CerezBandi() {
  // Bant HTML'in içinde gelir (geç çizilip en büyük içerik ölçümünü geciktirmesin); daha önce yanıtlayanlarda
  // baştan gizlidir: yerleşimdeki satır içi betik <html data-onay> yazar (globals.css)
  const onay = useOnay(), hazir = useHazir();
  if (hazir && onay !== "bekliyor") return null;
  return (
    <div role="region" aria-label="Çerez bilgilendirmesi" data-cerez-bandi className={`yazdirma fixed inset-x-2 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-2xl rounded-kose border border-metin bg-kart px-3 py-1.5 shadow-[0_6px_20px_rgb(0_0_0/.14)] md:bottom-4 ${REKLAM ? "" : "flex flex-wrap items-center gap-x-3"}`}>
      <p className="min-w-0 flex-1 basis-48 text-sm leading-snug">{/* Dar ekranda tek satır: bant içeriği daha az örter */}
        {REKLAM ? <><span className="max-sm:hidden">Listen ve ayarların bu cihazda saklanır. </span>Reklam çerezleri yalnızca onayınla çalışır.</>
          : <><span className="max-sm:hidden">Listen bu cihazda kalır; takip</span><span className="sm:hidden">Takip</span> çerezi yok.</>}{" "}
        <Link className="inline-flex min-h-11 items-center underline" href="/cerez-politikasi/">Ayrıntılar</Link></p>
      <div className={REKLAM ? "mt-1 mb-1.5 flex gap-2" : "shrink-0"}>{REKLAM
        ? <><button className="btn-sade flex-1" onClick={() => yaz("cerez", "gerekli")}>Reddet</button><button className="btn-sade flex-1" onClick={() => yaz("cerez", "kabul")}>Kabul et</button></>
        : <button className="btn-sade" onClick={() => yaz("cerez", "gerekli")}>Anladım</button>}</div>
    </div>
  );
}

export function OnayiSifirla() {
  return <button className="btn-sade" onClick={() => { yaz("cerez", "bekliyor"); location.reload(); }}>Çerez tercihimi yeniden sor</button>;
}
