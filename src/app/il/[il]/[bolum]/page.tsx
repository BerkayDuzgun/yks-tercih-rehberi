import { VeriDamgasi } from "@/components/VeriDamgasi";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { BaglantiListesi, Kirinti, ProgramTablosu, TabloNotu } from "@/components/Acilis";
import { IL_KURALI, aciklamaSec, baslikSec, bolumIlleri, gruplar, ilBolumleri, OZEL_NOTU, ozelProgram, ozet, sehirAdi, turler } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { pageMeta } from "@/lib/site";

type P = { params: Promise<{ il: string; bolum: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => gruplar().iller.flatMap((il) => ilBolumleri(il).map((b) => ({ il: il.slug, bolum: b.slug })));
const bul = async (params: P["params"]) => {
  const { il, bolum } = await params, i = gruplar().iller.find((g) => g.slug === il), b = i && ilBolumleri(i).find((g) => g.slug === bolum);
  return i && b ? { il: i, b, tum: gruplar().bolumler.find((g) => g.ad === b.ad)! } : notFound();
};

export async function generateMetadata({ params }: P) {
  const { il, b } = await bul(params), o = ozet(b.kayitlar), ad = sehirAdi(il.ad), uni = new Set(b.kayitlar.map((x) => x.uni)).size, t = turler(b.kayitlar);
  return pageMeta(baslikSec(`${ad} ${b.ad}`), aciklamaSec(`${il.ad} ${b.ad}: ${sayi(uni)} üniversitede ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sıralaması.`,
    ...(t.length === 1 && o.enIyi && o.enGenis ? [`Sıralar ${sayi(o.enIyi.sira)} – ${sayi(o.enGenis.sira)} arasında.`] : [])), `/il/${il.slug}/${b.slug}/`);
}

export default async function Sayfa({ params }: P) {
  const { il, b, tum } = await bul(params), o = ozet(b.kayitlar), t = turler(b.kayitlar), ad = sehirAdi(il.ad), uni = new Set(b.kayitlar.map((x) => x.uni)).size;
  const diger = bolumIlleri(tum).filter(([x]) => x !== il).slice(0, 12), komsu = ilBolumleri(il).filter((x) => x !== b).slice(0, 12);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Şehirler", "/il/"], [il.ad, `/il/${il.slug}/`], [b.ad, `/il/${il.slug}/${b.slug}/`]]} />
      <h1 className="mt-4 text-3xl font-extrabold">{ad} {b.ad} taban puanları {PUAN_YILI} ve başarı sıralaması</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">
        {PUAN_YILI} YKS yerleştirmesinde {il.ad} şehrindeki {sayi(uni)} üniversitede {b.ad} için {sayi(o.program)} program ve toplam {sayi(o.kontenjan)} genel kontenjan vardı.
        Türkiye genelinde bu bölümün {sayi(tum.kayitlar.length)} programı var.{o.dolmayan > 0 && <> {sayi(o.dolmayan)} programın kontenjanı dolmadı.</>}
      </p>
      <p className="mt-2 max-w-3xl text-sm text-soluk" data-il-kurali>{IL_KURALI}</p>
      <ul className="mt-2 max-w-3xl list-disc pl-5">{t.map(([pt, x]) => { const p = ozet(x); return p.enIyi && (
        <li key={pt}>{pt}: {SIRA_YILI} verisinde son yerleşenin sırası {sayi(p.enIyi.sira)} ({p.enIyi.ad}, {p.enIyi.uni}){p.enGenis && <> ile {sayi(p.enGenis.sira)} ({p.enGenis.ad}, {p.enGenis.uni}) arasında</>}.</li>); })}</ul>
      {b.kayitlar.some(ozelProgram) && <p className="mt-2 max-w-3xl text-sm text-soluk" data-ozel-not>{OZEL_NOTU}</p>}
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={`/?pt=${encodeURIComponent(t[0]![0])}&sehir=${encodeURIComponent(il.ad)}&q=${encodeURIComponent(b.ad)}`}>Sıralamana göre filtrele</Link>
        <Link prefetch={false} className="btn-sade" href={`/bolum/${tum.slug}/`}>{b.ad}: tüm şehirler</Link></p>
      {t.map(([pt, x], i) => (
        <section key={pt} id={pt} className="scroll-mt-4">
          <h2 className="mt-8 mb-3 text-xl font-bold">{ad} {b.ad}: {pt} programları</h2>
          <ProgramTablosu k={x} toplam={o.program} ara={`/?pt=${encodeURIComponent(pt)}&aralik=tumu&sehir=${encodeURIComponent(il.ad)}&q=${encodeURIComponent(b.ad)}`} sayfa="bolum" baslik={`${il.ad} ${b.ad} ${pt} programları`} />
          {i === 0 && <AdSlot yer="icerik" />}
        </section>))}
      <TabloNotu />
      <BaglantiListesi baslik={`${b.ad}: diğer şehirler`} ogeler={diger.map(([x]) => [x.ad, `/il/${x.slug}/${b.slug}/`])} />
      <BaglantiListesi baslik={`${ad}: diğer bölümler`} ogeler={[...komsu.map((x): [string, string] => [x.ad, `/il/${il.slug}/${x.slug}/`]), [`${ad} üniversiteleri`, `/il/${il.slug}/`]]} />
    </div>
  );
}
