import { VeriDamgasi } from "@/components/VeriDamgasi";
import { notFound } from "next/navigation";
import { UNI_TURLERI, turSayfalari } from "@/lib/kume";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { BaglantiListesi, Kirinti, ProgramTablosu, TabloNotu } from "@/components/Acilis";
import { aciklamaSec, ayniSehir, baslikSec, digerIller, dizine, gruplar, OZEL_NOTU, ozelProgram, ozet, sehirAdi, slugSehir, turler } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { pageMeta } from "@/lib/site";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => gruplar().uniler.map((g) => ({ slug: g.slug }));
const bul = async (params: P["params"]) => { const { slug } = await params; return gruplar().uniler.find((g) => g.slug === slug) ?? notFound(); };

export async function generateMetadata({ params }: P) {
  const g = await bul(params), o = ozet(g.kayitlar), k = g.kayitlar[0]!;
  const [pt, x] = turler(g.kayitlar).sort((a, b) => b[1].length - a[1].length)[0]!, ilk = ozet(x).enIyi;
  return { ...pageMeta(baslikSec(g.ad), aciklamaSec(`${g.ad}: ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sıralaması.`,
    ...(ilk ? [`${pt} türünde en önde ${ilk.bolum} (${sayi(ilk.sira)}. sıra).`] : []), `${k.sehir}, ${k.tur}.`), `/universite/${g.slug}/`), ...(dizine(g) ? {} : { robots: { index: false, follow: true } }) };
}

export default async function Sayfa({ params }: P) {
  const g = await bul(params), k = g.kayitlar[0]!, o = ozet(g.kayitlar), t = turler(g.kayitlar);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Üniversiteler", "/universite/"], [g.ad, `/universite/${g.slug}/`]]} />
      <h1 className="mt-4 text-3xl font-extrabold">{g.ad} taban puanları {PUAN_YILI} ve başarı sıralaması</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">
        {g.ad} ({k.sehir === k.tur ? k.tur : `${k.sehir}, ${k.tur}`}), {PUAN_YILI} YKS yerleştirmesinde {sayi(o.program)} programa toplam {sayi(o.kontenjan)} genel kontenjan ayırdı.
        {o.dolmayan > 0 && <> {sayi(o.dolmayan)} programın {PUAN_YILI} kontenjanı dolmadı.</>}
        {digerIller(g).length > 0 && <> Fakülte ve program adlarına göre bazı programları başka şehirlerde: {digerIller(g).map(([s, n]) => `${s} ${sayi(n)}`).join(", ")} program.</>}
      </p>
      {/* Sıralar yalnızca aynı puan türü içinde karşılaştırılabilir: tür tür yazılır */}
      <ul className="mt-2 max-w-3xl list-disc pl-5">{t.map(([pt, x]) => { const p = ozet(x); return p.enIyi && (
        <li key={pt}>{pt}: {SIRA_YILI} verisinde en iyi sırayla kapanan program {p.enIyi.ad}, son yerleşen {sayi(p.enIyi.sira)}. sırada.</li>); })}</ul>
      {g.kayitlar.some(ozelProgram) && <p className="mt-2 max-w-3xl text-sm text-soluk" data-ozel-not>{OZEL_NOTU}</p>}
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={`/?pt=${encodeURIComponent(t[0]![0])}&q=${encodeURIComponent(g.ad)}`}>Sıralamana göre filtrele</Link>
        {t.length > 1 && t.map(([pt, x]) => <a key={pt} className="btn-sade" href={`#${pt}`}>{pt} ({x.length})</a>)}
        <Link prefetch={false} className="btn-sade" href={`/il/${slugSehir(k.sehir)}/`}>{sehirAdi(k.sehir)} üniversiteleri</Link></p>
      {t.map(([pt, x], i) => (
        <section key={pt} id={pt} className="scroll-mt-4">
          <h2 className="mt-8 mb-3 text-xl font-bold">{pt} puanıyla öğrenci alan programlar</h2>
          <ProgramTablosu k={x} toplam={o.program} ara={`/?pt=${encodeURIComponent(pt)}&aralik=tumu&q=${encodeURIComponent(g.ad)}`} sayfa="universite" baslik={`${g.ad} ${pt} programları`} />
          {i === 0 && <AdSlot yer="icerik" />}
        </section>))}
      <TabloNotu />
      <BaglantiListesi baslik={`${k.sehir}: diğer üniversiteler`} ogeler={[...ayniSehir(g).map((x): [string, string] => [`${x.ad} (${sayi(x.kayitlar.length)} program)`, `/universite/${x.slug}/`]), [`${sehirAdi(k.sehir)}: tüm programlar`, `/il/${slugSehir(k.sehir)}/`], ...turSayfalari().filter((x) => UNI_TURLERI.includes(x.kapsam) && x.kapsam.uygun(k)).map((x): [string, string] => [x.kapsam.ad, x.adres])]} />
    </div>
  );
}
