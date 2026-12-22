import { TurSayfasiGovde } from "@/components/Kume";
import { aciklamaSec } from "@/lib/acilis";
import { PUAN_YILI, sayi } from "@/lib/data";
import { TAM_BURSLU, kumeOzeti, turSayfalari } from "@/lib/kume";
import { pageMeta } from "@/lib/site";

const t = () => turSayfalari().find((x) => x.kapsam === TAM_BURSLU)!;
export function generateMetadata() {
  const o = kumeOzeti(t().kayitlar);
  return pageMeta(`Tam burslu vakıf üniversitesi programları ${PUAN_YILI}`, aciklamaSec(`${sayi(o.uni)} vakıf üniversitesinde ${sayi(o.program)} tam burslu programın ${PUAN_YILI} taban puanı, kontenjanı ve başarı sıralaması.`, "Puan türüne göre bölüm listeleri."), "/tam-burslu/");
}
export default function Sayfa() { return <TurSayfasiGovde t={t()} />; }
