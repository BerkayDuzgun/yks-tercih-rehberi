import { PUAN_TURLERI, sade } from "@/lib/data";
import { gruplar } from "@/lib/acilis";

/**
 * Puan türü başına bölüm adı → program sayısı (derlemede bir kez üretilir, public/data'dan).
 * Ana sayfada arama bir puan türünde hiç sonuç vermezse "bu bölüm SAY'da" önerisi için, yalnızca o an yüklenir.
 */
export const dynamic = "force-static";

export function GET() {
  const v: Record<string, Record<string, number>> = Object.fromEntries(PUAN_TURLERI.map((pt) => [pt, {}]));
  for (const g of gruplar().bolumler) for (const k of g.kayitlar) {
    const a = sade(k.bolum), m = v[k.pt]!;
    m[a] = (m[a] ?? 0) + 1;
  }
  return Response.json(v);
}
