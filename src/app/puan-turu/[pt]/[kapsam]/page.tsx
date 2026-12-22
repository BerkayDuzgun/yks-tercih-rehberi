import { notFound } from "next/navigation";
import { KumeSayfasi } from "@/components/Kume";
import { kumeBul, kumeler, ptSlug } from "@/lib/kume";
import { kumeMeta } from "@/lib/kumeMeta";

type P = { params: Promise<{ pt: string; kapsam: string }> };
export const dynamicParams = false;
/** Yalnızca ölçütü geçen kesişimler (lib/kume.ts); diğerleri hiç üretilmez */
export const generateStaticParams = () => kumeler().filter((k) => k.kapsam).map((k) => ({ pt: ptSlug(k.pt), kapsam: k.kapsam!.slug }));
const bul = async (params: P["params"]) => { const { pt, kapsam } = await params; return kumeBul(pt, kapsam) ?? notFound(); };
export async function generateMetadata({ params }: P) { return kumeMeta(await bul(params)); }
export default async function Sayfa({ params }: P) { return <KumeSayfasi k={await bul(params)} />; }
