import Link from "next/link";
import { PUAN_YILI } from "@/lib/data";
import { VERI_GUNCELLEME } from "@/lib/site";

/** "2026-12-21" → "21 Aralık 2026". Saat dilimine bağlı değil: sunucu ve tarayıcı aynı metni üretir (hidrasyon). */
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const [y, a, g] = VERI_GUNCELLEME.split("-").map(Number);
export const VERI_TARIHI = `${g} ${AYLAR[a! - 1]} ${y}`;

/**
 * Her ana sayfanın ilk ekranında verinin kaynağı ve tarihi (başlığın hemen altında).
 * kaynak verilmezse taban puanı / sıra sayfaları için varsayılan metin kullanılır.
 */
export function VeriDamgasi({ kaynak, className = "mt-2" }: { kaynak?: string; className?: string }) {
  return (
    <p className={`text-xs text-soluk ${className}`} data-veri-damgasi>
      Kaynak belge: {kaynak ?? `ÖSYM ${PUAN_YILI}-YKS yerleştirme tabloları ve tercih kılavuzu`}, yayım tarihi: — · güncelleme{" "}
      <time dateTime={VERI_GUNCELLEME}>{VERI_TARIHI}</time> ·{" "}
      <Link prefetch={false} href="/hakkinda/" className="underline decoration-cizgi-alan underline-offset-4 hover:decoration-metin">veri kaynakları</Link>
    </p>
  );
}
