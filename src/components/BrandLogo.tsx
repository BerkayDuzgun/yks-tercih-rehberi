import { useId } from "react";

/*
 * İstikamet amblemi (elle yazılmış koordinatlar, viewBox 1 3 30 28):
 * üç yükselen basamak (mürekkep) + basamak burunlarına paralel, onları kesen bir ok gövdesi.
 * Gövde çizilmez, basamaklardan oyulur (negatif alan); yalnızca asimetrik ok başı vermilyondur.
 * Ok başının bir kanadı uzun, diğeri kısa: yön "yukarı ve ileri", simetrik bir ikon gibi değil.
 */
export const BASAMAK = "M2 30V23H10V16H18V9H26V30Z";
export const GOVDE = "4.86,30.47 3.14,28.53 22.59,11.33 24.31,13.28";
export const OK_BASI = "29.74,6.74 25.06,17.29 23.86,13.67 22.14,11.73 21.3,11.53";

type Zemin = "otomatik" | "acik" | "koyu";
const MUREKKEP: Record<Zemin, string> = { otomatik: "currentColor", acik: "#121212", koyu: "#F2F0EC" };
const VERMILYON: Record<Zemin, string> = { otomatik: "var(--vurgu)", acik: "#D9480F", koyu: "#F26B35" };

export function Amblem({ boyut = 28, zemin = "otomatik", className }: { boyut?: number; zemin?: Zemin; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="1 3 30 28" width={boyut} height={(boyut * 28) / 30} aria-hidden className={className}>
      <defs><mask id={id}><rect x="0" y="0" width="32" height="32" fill="#fff" /><polygon points={GOVDE} fill="#000" /></mask></defs>
      <path d={BASAMAK} fill={MUREKKEP[zemin]} mask={`url(#${id})`} />
      <polygon points={OK_BASI} fill={VERMILYON[zemin]} />
    </svg>
  );
}

/** Tam logo: amblem + kalın "İSTİKAMET" + ince mono "YKS" etiketi. varyant="amblem" yalnızca işareti çizer. */
export function BrandLogo({ varyant = "tam", zemin = "otomatik", boyut = 26 }: { varyant?: "tam" | "amblem"; zemin?: Zemin; boyut?: number }) {
  if (varyant === "amblem") return <Amblem boyut={boyut} zemin={zemin} />;
  return (
    <span className="inline-flex items-center gap-2" style={zemin === "otomatik" ? undefined : { color: MUREKKEP[zemin] }}>
      <Amblem boyut={boyut} zemin={zemin} />
      <span className="text-[1.15rem] leading-none font-extrabold tracking-[-.01em]">İSTİKAMET</span>
      <span className="border-l border-current/30 pl-2 font-mono text-[11px] leading-none font-medium tracking-[.14em] opacity-70">YKS</span>
    </span>
  );
}
