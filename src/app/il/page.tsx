import { VeriDamgasi } from "@/components/VeriDamgasi";
import { HubListesi, Kirinti } from "@/components/Acilis";
import { gruplar } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { pageMeta } from "@/lib/site";
const yurtDisi = (s: string) => s.includes(" – ");
export const metadata = pageMeta(`Şehirlere göre üniversite taban puanları ${PUAN_YILI}`, `${gruplar().iller.filter((x) => !yurtDisi(x.ad)).length} ilde, KKTC'de ve yurt dışında üniversitelerin ${PUAN_YILI} taban puanları, kontenjanları ve ${SIRA_YILI} başarı sıralamaları. Okumak istediğin şehri seç.`, "/il/");
export default function Sayfa() {
  const { iller } = gruplar(), oge = (x: typeof iller) => x.map((g): [string, string] => [`${g.ad} (${sayi(g.kayitlar.length)})`, `${g.slug}/`]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Şehirler", "/il/"]]} />
      <h1 className="mt-4 text-3xl font-extrabold">Şehirlere göre üniversite taban puanları {PUAN_YILI}</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">Programlar şehirlere göre. ÖSYM kaydında fakülte ya da program adında il yazıyorsa o ile, yazmıyorsa üniversitenin merkezinin bulunduğu şehre göre sayılır. Parantezdeki sayı o şehirdeki program sayısı. Her şehir sayfasında üniversiteler, kontenjanlar, {PUAN_YILI} taban puanları ve {SIRA_YILI} başarı sıralamaları var.</p>
      <HubListesi ne="şehir" dizin={false} gruplar={[["Türkiye", oge(iller.filter((x) => !yurtDisi(x.ad)))], ["KKTC ve yurt dışı", oge(iller.filter((x) => yurtDisi(x.ad)))]]} />
    </div>
  );
}
