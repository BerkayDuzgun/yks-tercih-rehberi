import { VeriDamgasi } from "@/components/VeriDamgasi";
import { HubListesi, Kirinti } from "@/components/Acilis";
import { KisaBaglantilar, turBaglantilari } from "@/components/Kume";
import { gruplar, slugSehir } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta(`Üniversiteler: ${PUAN_YILI} YKS taban puanları – Üniversite Yolu`, `${gruplar().uniler.length} üniversite ve yüksekokulun ${PUAN_YILI} taban puanları, kontenjanları ve ${SIRA_YILI} başarı sıraları. Şehrine göre seç.`, "/universite/");
export default function Sayfa() {
  const { uniler } = gruplar(), sehir = new Map<string, typeof uniler>();
  for (const u of uniler) { const s = u.kayitlar[0]!.sehir; sehir.set(s, [...(sehir.get(s) ?? []), u]); }
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Üniversiteler", "/universite/"]]} />
      <h1 className="mt-4 text-3xl font-extrabold">Üniversitelerin {PUAN_YILI} taban puanları</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">Şehirlere göre {uniler.length} üniversite ve yüksekokul. Her sayfada programların son üç yılın taban puanları, kontenjanları ve başarı sıraları var.</p>
      <KisaBaglantilar baslik="Türe göre" ogeler={turBaglantilari()} />
      <HubListesi ne="üniversite" gruplar={[...sehir].sort((a, b) => a[0].localeCompare(b[0], "tr")).map(([s, u]) => [s, [...u.map((x): [string, string] => [x.ad, `${x.slug}/`]), [`${s}: tüm programlar`, `../il/${slugSehir(s)}/`]]])} />
    </div>
  );
}
