/**
 * Üniversite Yolu amblemi: "Yolu" ailesinin (Lise Yolu, Kadro Yolu) ortak geometrisi.
 * İki eğik yüz alttan birbirine yaklaşır; aradaki boşluk yukarı açılan bir yol çizer.
 * YKS uyarlaması Lise Yolu'ndan daha diktir: yüzler daha ince ve uzun, sağdaki (vermilyon) yüz
 * soldakinden belirgin biçimde yüksektir: bir basamak yukarı, üniversiteye.
 * Koordinatlar elle yazıldı (viewBox 0 0 32 32). public/favicon.svg ile public/simge/*.png
 * aynı path'leri kullanır: burayı değiştirirsen onları da güncelle.
 */
export const AMBLEM_VIEWBOX = "0 0 32 32";
export const AMBLEM_PATHS = [
  { d: "M4.5 10.5L10.5 8.5L14 28H8.5Z", rol: "ana" }, // sol yüz: kobalt (koyu zeminde kâğıt)
  { d: "M20.5 4.5L27 2.5L23.5 28H17.5Z", rol: "vurgu" }, // sağ yüz: vermilyon
] as const;

type Zemin = "acik" | "koyu";
const RENK: Record<Zemin, { ana: string; vurgu: string }> = {
  acik: { ana: "#1D3FAF", vurgu: "#D9480F" },
  koyu: { ana: "#F7F6F3", vurgu: "#F7875A" },
};

export function Amblem({ zemin = "acik", className }: { zemin?: Zemin; className?: string }) {
  return (
    <svg viewBox={AMBLEM_VIEWBOX} aria-hidden="true" focusable="false" className={className}>
      {AMBLEM_PATHS.map((p) => <path key={p.d} d={p.d} fill={RENK[zemin][p.rol]} />)}
    </svg>
  );
}

/** Tam logo: amblem + "Üniversite Yolu" + ince çerçeveli mono "YKS" etiketi. zemin="koyu" marka bandı içindir. */
export function BrandLogo({ surum = "tam", zemin = "acik", className, dekoratif = false }: {
  surum?: "tam" | "amblem"; zemin?: Zemin; className?: string;
  /** Yanında zaten "Üniversite Yolu" yazan yerlerde ekran okuyucudan gizler */ dekoratif?: boolean;
}) {
  const erisim = dekoratif ? { "aria-hidden": true as const } : { role: "img", "aria-label": "Üniversite Yolu" };
  if (surum === "amblem") {
    return <span {...erisim} className={`inline-block shrink-0 ${className ?? "size-8"}`}><Amblem zemin={zemin} className="block size-full" /></span>;
  }
  const koyu = zemin === "koyu";
  return (
    <span {...erisim} className={`inline-flex items-center gap-2 ${className ?? ""}`}>
      <Amblem zemin={zemin} className="block size-8 shrink-0" />
      <span className={`text-[19px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap ${koyu ? "text-white" : "text-[#121212]"}`}>Üniversite Yolu</span>
      <span className={`shrink-0 rounded-sm border px-1 py-0.5 font-mono text-[10px] leading-none font-medium tracking-[0.12em] ${koyu ? "border-white/40 text-white/85" : "border-[#121212]/30 text-[#5f5b54]"}`}>YKS</span>
    </span>
  );
}
