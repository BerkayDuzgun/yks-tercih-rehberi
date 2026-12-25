import { VeriDamgasi } from "@/components/VeriDamgasi";
import { notFound } from "next/navigation";
import { PT_AD, kumeler } from "@/lib/kume";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { BaglantiListesi, Kirinti, ProgramTablosu, TabloNotu } from "@/components/Acilis";
import { aciklamaSec, baslikSec, bolumIlleri, dizine, gruplar, OZEL_NOTU, ozelProgram, ozet, turler, yakinBolumler } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { pageMeta } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => gruplar().bolumler.map((g) => ({ slug: g.slug }));
const bul = async (params: P["params"]) => { const { slug } = await params; return gruplar().bolumler.find((g) => g.slug === slug) ?? notFound(); };

export async function generateMetadata({ params }: P) {
  const g = await bul(params), o = ozet(g.kayitlar), t = turler(g.kayitlar);
  return { ...pageMeta(baslikSec(g.ad), aciklamaSec(`${g.ad} (${t.map(([x]) => x).join(", ")}): ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sıralaması.`,
    ...(t.length === 1 && o.enIyi && o.enGenis ? [`Sıralar ${sayi(o.enIyi.sira)} – ${sayi(o.enGenis.sira)} arasında.`] : [])), `/bolum/${g.slug}/`), ...(dizine(g) ? {} : { robots: { index: false, follow: true } }) };
}

export default async function Sayfa({ params }: P) {
  const g = await bul(params), o = ozet(g.kayitlar), t = turler(g.kayitlar);
  const yakin = yakinBolumler(g), uni = new Set(g.kayitlar.map((x) => x.uni)).size, sure = [...new Set(g.kayitlar.map((x) => x.sure))].sort();
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Bölümler", "/bolum/"], [g.ad, `/bolum/${g.slug}/`]]} />
      <h1 className="mt-4 text-3xl font-extrabold">{g.ad} taban puanları {PUAN_YILI} ve başarı sıralaması</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">
        {PUAN_YILI} YKS yerleştirmesinde {g.ad} için {sayi(uni)} üniversitede {sayi(o.program)} program ve toplam {sayi(o.kontenjan)} genel kontenjan vardı. Öğretim süresi {sure.join(" veya ")} yıl.
        {o.dolmayan > 0 && <> {sayi(o.dolmayan)} programın kontenjanı dolmadı.</>}
      </p>
      <ul className="mt-2 max-w-3xl list-disc pl-5">{t.map(([pt, x]) => { const p = ozet(x); return p.enIyi && (
        <li key={pt}>{pt}: {SIRA_YILI} verisinde son yerleşenin sırası {sayi(p.enIyi.sira)} ({p.enIyi.ad}, {p.enIyi.uni}){p.enGenis && <> ile {sayi(p.enGenis.sira)} ({p.enGenis.ad}, {p.enGenis.uni}) arasında</>}.</li>); })}</ul>
      {g.kayitlar.some(ozelProgram) && <p className="mt-2 max-w-3xl text-sm text-soluk" data-ozel-not>{OZEL_NOTU}</p>}
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={`/?pt=${encodeURIComponent(t[0]![0])}&q=${encodeURIComponent(g.ad)}`}>Sıralamana göre filtrele</Link>
        {t.length > 1 && t.map(([pt, x]) => <a key={pt} className="btn-sade" href={`#${pt}`}>{pt} ({x.length})</a>)}</p>
      {t.map(([pt, x], i) => (
        <section key={pt} id={pt} className="scroll-mt-4">
          <h2 className="mt-8 mb-3 text-xl font-bold">{g.ad}: {pt} programları</h2>
          <ProgramTablosu k={x} toplam={o.program} ara={`/?pt=${encodeURIComponent(pt)}&aralik=tumu&q=${encodeURIComponent(g.ad)}`} sayfa="bolum" baslik={`${g.ad} ${pt} programları`} />
          {i === 0 && <AdSlot yer="icerik" />}
        </section>))}
      <TabloNotu />
      <BaglantiListesi baslik={`Şehirlere göre ${g.ad}`} aciklama="En az üç üniversitede okutulduğu şehirler" ogeler={bolumIlleri(g).map(([il, x]) => [`${il.ad} (${x.kayitlar.length})`, `/il/${il.slug}/${g.slug}/`])} />
      {yakin.m != null && <BaglantiListesi baslik="Yakın sıradaki bölümler" aciklama={`${yakin.pt} programlarının ${SIRA_YILI} başarı sıralarının ortancası bu bölüme (${sayi(yakin.m)}) en yakın olanlar; parantezde ortanca sıra`} ogeler={yakin.ogeler.map(([x, m]) => [`${x.ad} (${sayi(m)})`, `/bolum/${x.slug}/`])} />}
      <BaglantiListesi baslik="Puan türüne göre bütün bölümler" ogeler={t.map(([pt]) => kumeler().find((x) => x.pt === pt && !x.kapsam)!).map((x) => [`${PT_AD[x.pt]} bölümler`, x.adres])} />
    </div>
  );
}
