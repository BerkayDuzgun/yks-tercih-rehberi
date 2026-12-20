import { OLASILIK, type Olasilik } from "@/lib/data";

/**
 * Durum dili (ayrıntı, tercih listesi, karşılaştırma, benzerleri): ince sol şerit + etiket metni.
 * Renk tek başına anlam taşımaz; ad her zaman yazılır ("surpriz" anahtarının görünen adı "İddialı").
 */
export const SERIT: Record<Olasilik, string> = {
  guvenli: "border-l-guvenli", hedef: "border-l-hedef", surpriz: "border-l-surpriz", baraj: "border-l-cizgi-alan",
};
/** Durumu olmayan satırın şeridi: yer tutar, renk vermez */
export const seritSinifi = (o: Olasilik | null | undefined) => `border-l-4 ${o ? SERIT[o] : "border-l-transparent"}`;

/** Kısa durum etiketi: renkli kalın ad */
export function DurumAdi({ o, className = "" }: { o: Olasilik; className?: string }) {
  return <span className={`font-semibold ${OLASILIK[o].sinif} ${className}`}>{OLASILIK[o].ad}</span>;
}
