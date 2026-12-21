import { Suspense } from "react";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { Hesaplayici } from "@/components/Hesaplayici";
import { PUAN_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "Puan ve sıralama hesaplama – Bölüm Yolu",
  `YKS puanından yaklaşık başarı sıranı ÖSYM ${PUAN_YILI}-YKS Sayısal Bilgiler dağılımıyla hesapla, OBP katkısını ekle, denemelerini takip et ve sıranla programlara geç.`,
  "/hesapla/",
);
export default function Sayfa() {
  return (
    <Suspense>
      <Hesaplayici />
      <AyrintiKatmani />
    </Suspense>
  );
}
