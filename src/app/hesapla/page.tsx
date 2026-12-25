import { Suspense } from "react";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { HESAP_KAYNAGI, Hesaplayici } from "@/components/Hesaplayici";
import { JsNotu } from "@/components/JsGerekli";
import { PUAN_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(
  "Puan ve sıralama hesaplama – Üniversite Yolu",
  `YKS netinden veya puanından yaklaşık başarı sıranı ÖSYM ${PUAN_YILI}-YKS Sayısal Bilgiler verisiyle hesapla, OBP katkısını ekle, denemelerini takip et.`,
  "/hesapla/",
);
/** Hesaplayıcı adres parametrelerini okuduğu için statik HTML'de bu yedek kalır; yalnız JavaScript kapalıyken görünür */
function JsYok() {
  return (
    <noscript>
      <section className="bant bg-bant text-bant-metin">
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-6">
          <p className="font-mono text-[11px] tracking-[.08em] text-bant-soluk uppercase">Yaklaşık hesap · kaynak: {HESAP_KAYNAGI}</p>
          {/* Statik HTML'de hesaplayıcının kendi h1'i de (gizli akış bölümünde) durur: yedekte ikinci bir h1 yerine başlık rolü */}
          <p role="heading" aria-level={1} className="mt-1 text-2xl font-extrabold md:text-3xl">Puanından sıralamana, sıralamandan programlara</p>
          <p className="mt-2 max-w-2xl">Netlerinden ya da puanından yaklaşık YKS puanını ve başarı sıranı ÖSYM {PUAN_YILI}-YKS Sayısal Bilgiler tablolarıyla hesaplar.</p>
        </div>
      </section>
      <JsNotu arac="Puan ve sıra hesaplama" />
    </noscript>
  );
}

export default function Sayfa() {
  return (
    <Suspense fallback={<JsYok />}>
      <Hesaplayici />
      <AyrintiKatmani />
    </Suspense>
  );
}
