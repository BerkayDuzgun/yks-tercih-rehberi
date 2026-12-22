import { notFound } from "next/navigation";
import { TurSayfasiGovde } from "@/components/Kume";
import { aciklamaSec } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { UNI_TURLERI, kumeOzeti, turSayfalari } from "@/lib/kume";
import { pageMeta } from "@/lib/site";

type P = { params: Promise<{ tur: string }> };
export const dynamicParams = false;
const sayfalar = () => turSayfalari().filter((t) => UNI_TURLERI.includes(t.kapsam));
export const generateStaticParams = () => sayfalar().map((t) => ({ tur: t.kapsam.slug }));
const bul = async (params: P["params"]) => { const { tur } = await params; return sayfalar().find((t) => t.kapsam.slug === tur) ?? notFound(); };
export async function generateMetadata({ params }: P) {
  const t = await bul(params), o = kumeOzeti(t.kayitlar);
  return pageMeta(`${t.kapsam.ad} taban puanları ${PUAN_YILI}`, aciklamaSec(`${t.kapsam.ad}: ${sayi(o.uni)} üniversitede ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sıralaması.`,
    "Puan türüne göre bölüm listeleri."), t.adres);
}
export default async function Sayfa({ params }: P) { return <TurSayfasiGovde t={await bul(params)} />; }
