import { VeriDamgasi } from "@/components/VeriDamgasi";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AdSlot } from "@/components/AdSlot";
import { BaglantiListesi, Kirinti, ProgramTablosu, TabloNotu } from "@/components/Acilis";
import { IL_BOLUM_BAGLANTI, IL_KURALI, IL_SATIR, aciklamaSec, yerleskeFarki, baslikSec, dizine, gruplar, ilBolumleri, OZEL_NOTU, ozelProgram, ozet, sehirAdi, turler, uniSatirlari } from "@/lib/acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { pageMeta } from "@/lib/site";

type P = { params: Promise<{ il: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => gruplar().iller.map((g) => ({ il: g.slug }));
const bul = async (params: P["params"]) => { const { il } = await params; return gruplar().iller.find((g) => g.slug === il) ?? notFound(); };
const unileri = (g: { kayitlar: { uni: string; tur: string }[] }) => new Map(g.kayitlar.map((k) => [k.uni, k.tur]));

export async function generateMetadata({ params }: P) {
  const g = await bul(params), o = ozet(g.kayitlar), u = unileri(g), ad = sehirAdi(g.ad);
  const [pt, x] = turler(g.kayitlar).sort((a, b) => b[1].length - a[1].length)[0]!, ilk = ozet(x).enIyi;
  return { ...pageMeta(baslikSec(`${ad} üniversiteleri`), aciklamaSec(`${g.ad}: ${sayi(u.size)} üniversitede ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sıralaması.`,
    ...(ilk ? [`${pt} türünde en önde ${ilk.bolum}, ${ilk.uni}.`] : [])), `/il/${g.slug}/`), ...(dizine(g) ? {} : { robots: { index: false, follow: true } }) };
}

const UNI_SUTUN = ["Tür", "Program", `Kontenjan ${PUAN_YILI}`];
export default async function Sayfa({ params }: P) {
  const g = await bul(params), o = ozet(g.kayitlar), t = turler(g.kayitlar), u = unileri(g), ad = sehirAdi(g.ad), b = ilBolumleri(g), yf = yerleskeFarki(g);
  const tur = [...new Set(u.values())].map((x) => `${sayi([...u.values()].filter((v) => v === x).length)} ${x.toLocaleLowerCase("tr")}`).join(", ");
  const diger = gruplar().iller.filter((x) => x !== g && dizine(x)).sort((a, c) => c.kayitlar.length - a.kayitlar.length).slice(0, 12);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Şehirler", "/il/"], [g.ad, `/il/${g.slug}/`]]} />
      <h1 className="mt-4 text-3xl font-extrabold">{ad} üniversiteleri taban puanları {PUAN_YILI} ve başarı sıralaması</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">
        Şehir: {g.ad}. {PUAN_YILI} YKS yerleştirmesinde bu şehirde programı olan {sayi(u.size)} üniversite ve yüksekokul ({tur}) {sayi(o.program)} programa toplam {sayi(o.kontenjan)} genel kontenjan ayırdı.
        {o.dolmayan > 0 && <> {sayi(o.dolmayan)} programın {PUAN_YILI} kontenjanı dolmadı.</>}
      </p>
      <p className="mt-2 max-w-3xl text-sm text-soluk" data-il-kurali>{IL_KURALI}
        {yf.gelen.length > 0 && <> Merkezi başka şehirde olup burada programı bulunanlar: {yf.gelen.map((x) => `${x.uni} (merkez ${x.merkez}, ${sayi(x.n)} program)`).join("; ")}.</>}
        {yf.giden.length > 0 && <> Merkezi burada olup programlarının bir kısmı başka şehirde olanlar: {yf.giden.map((x) => `${x.uni} (${sayi(x.n)} program)`).join("; ")}; bu programlar kendi şehirlerinin sayfasında.</>}</p>
      <ul className="mt-2 max-w-3xl list-disc pl-5">{t.map(([pt, x]) => { const p = ozet(x); return p.enIyi && (
        <li key={pt}>{pt}: {sayi(x.length)} program; {SIRA_YILI} verisinde en iyi sırayla kapanan {p.enIyi.ad}, {p.enIyi.uni} ({sayi(p.enIyi.sira)}. sıra).</li>); })}</ul>
      {g.kayitlar.some(ozelProgram) && <p className="mt-2 max-w-3xl text-sm text-soluk" data-ozel-not>{OZEL_NOTU}</p>}
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={`/?pt=${encodeURIComponent(t[0]![0])}&sehir=${encodeURIComponent(g.ad)}`}>Sıralamana göre filtrele</Link>
        {t.length > 1 && t.map(([pt, x]) => <a key={pt} className="btn-sade" href={`#${pt}`}>{pt} ({x.length})</a>)}</p>
      <h2 className="mt-8 mb-3 text-xl font-bold">{ad} üniversiteleri</h2>
      <table className="tp" style={Object.fromEntries(UNI_SUTUN.map((s, i) => [`--s${i + 1}`, `"${s}"`])) as CSSProperties}>
        <caption className="sr-only">{g.ad} üniversiteleri, program ve kontenjan sayıları</caption>
        <thead><tr><th scope="col">Üniversite</th>{UNI_SUTUN.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
        <tbody dangerouslySetInnerHTML={{ __html: uniSatirlari(g.kayitlar) }} />
      </table>
      {b.length > 0 && <BaglantiListesi baslik={`${ad}: bölümlere göre taban puanları`} aciklama={`En az üç üniversitede okutulan bölümler${b.length > IL_BOLUM_BAGLANTI ? ` (en çok programı olan ${IL_BOLUM_BAGLANTI} bölüm; diğerleri bölüm sayfalarından)` : ""}; parantezde program sayısı`} ogeler={b.slice(0, IL_BOLUM_BAGLANTI).map((x) => [`${x.ad} (${x.kayitlar.length})`, `/il/${g.slug}/${x.slug}/`])} />}
      {t.map(([pt, x], i) => (
        <section key={pt} id={pt} className="scroll-mt-4">
          <h2 className="mt-8 mb-3 text-xl font-bold">{ad}: {pt} puanıyla öğrenci alan programlar</h2>
          <ProgramTablosu k={x} toplam={o.program} ara={`/?pt=${encodeURIComponent(pt)}&aralik=tumu&sehir=${encodeURIComponent(g.ad)}`} sayfa="il" sinir={IL_SATIR} baslik={`${g.ad} ${pt} programları`} />
          {i === 0 && <AdSlot yer="icerik" />}
        </section>))}
      <TabloNotu />
      <BaglantiListesi baslik="Diğer şehirler" ogeler={[...diger.map((x): [string, string] => [x.ad, `/il/${x.slug}/`]), ["Tüm şehirler", "/il/"]]} />
    </div>
  );
}
