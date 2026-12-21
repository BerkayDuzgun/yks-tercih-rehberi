import { Suspense } from "react";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { Hesaplayici } from "@/components/Hesaplayici";
import { PUAN_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "Puan ve sıralama hesaplama – Üniversite Yolu",
  `YKS netinden veya puanından yaklaşık başarı sıranı ÖSYM ${PUAN_YILI}-YKS Sayısal Bilgiler verisiyle hesapla, OBP katkısını ekle, denemelerini takip et.`,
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
