import { VeriDamgasi } from "@/components/VeriDamgasi";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { Karsilastirma } from "@/components/Karsilastirma";
import { JsGerekli } from "@/components/JsGerekli";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Bölüm karşılaştırma – Üniversite Yolu", "En fazla üç üniversite programını sıralama, taban puan, kontenjan, şehir ve burs durumuna göre yan yana karşılaştır.", "/karsilastir/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <p className="ust">En fazla 3 program</p>
      <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Programları karşılaştır</h1>
      <VeriDamgasi />
      <JsGerekli arac="Karşılaştırma" className="pt-4" />
      <Karsilastirma />
      <AyrintiKatmani />
    </div>
  );
}
