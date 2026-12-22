import { notFound } from "next/navigation";
import { KumeSayfasi } from "@/components/Kume";
import { kumeBul, kumeler, ptSlug } from "@/lib/kume";
import { kumeMeta } from "@/lib/kumeMeta";

type P = { params: Promise<{ pt: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => kumeler().filter((k) => !k.kapsam).map((k) => ({ pt: ptSlug(k.pt) }));
const bul = async (params: P["params"]) => kumeBul((await params).pt) ?? notFound();
export async function generateMetadata({ params }: P) { return kumeMeta(await bul(params)); }
export default async function Sayfa({ params }: P) { return <KumeSayfasi k={await bul(params)} />; }
