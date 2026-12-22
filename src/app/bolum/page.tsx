import { VeriDamgasi } from "@/components/VeriDamgasi";
import { HubListesi, Kirinti } from "@/components/Acilis";
import { KisaBaglantilar, ptBaglantilari } from "@/components/Kume";
import { gruplar } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(`Bölümler: ${PUAN_YILI} YKS taban puanları – Üniversite Yolu`, `${gruplar().bolumler.length} lisans ve ön lisans bölümünün ${PUAN_YILI} taban puanları, kontenjanları ve ${SIRA_YILI} başarı sıraları, alfabetik.`, "/bolum/");
export default function Sayfa() {
  const { bolumler } = gruplar(), harf = new Map<string, typeof bolumler>();
  for (const b of bolumler) { const h = b.ad[0]!.toLocaleUpperCase("tr"); harf.set(h, [...(harf.get(h) ?? []), b]); }
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Bölümler", "/bolum/"]]} />
      <h1 className="mt-4 text-3xl font-extrabold">Bölümlerin {PUAN_YILI} taban puanları</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">Lisans ve ön lisans, alfabetik {bolumler.length} bölüm. Her sayfada bölümün bulunduğu üniversiteler, son üç yılın taban puanları ve başarı sıraları var.</p>
      <KisaBaglantilar baslik="Puan türüne göre" ogeler={ptBaglantilari()} />
      <HubListesi ne="bölüm" gruplar={[...harf].map(([h, b]) => [h, b.map((x): [string, string] => [x.ad, `${x.slug}/`])])} />
    </div>
  );
}
