import { Suspense } from "react";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { Hesaplayici } from "@/components/Hesaplayici";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "Puan ve sıralama hesaplama – Bölüm Yolu",
  "YKS puanından yaklaşık başarı sıranı ÖSYM 2026-YKS Sayısal Bilgiler dağılımıyla hesapla, OBP katkısını ekle, denemelerini takip et ve sıranla programlara geç.",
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
