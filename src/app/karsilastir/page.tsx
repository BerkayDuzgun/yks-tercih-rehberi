import { Karsilastirma } from "@/components/Karsilastirma";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Bölüm karşılaştırma – YKS Pusula", "En fazla üç üniversite programını sıralama, taban puan, kontenjan, şehir ve burs durumuna göre yan yana karşılaştır.", "/karsilastir/");
export default function Sayfa() {
  return <div className="mx-auto max-w-4xl px-4 py-6"><h1 className="text-2xl font-extrabold md:text-3xl">Programları karşılaştır</h1><Karsilastirma /></div>;
}
