import { PUAN_YILI } from "@/lib/data";
import { VeriDamgasi } from "@/components/VeriDamgasi";
import { notFound } from "next/navigation";
import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { JsonLd, Kirinti } from "@/components/Acilis";
import { BELGE, YAZILAR, yaziBul } from "@/lib/rehber";
import { KOK, SITE, VERI_GUNCELLEME, pageMeta } from "@/lib/site";

type P = { params: Promise<{ konu: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => YAZILAR.map((y) => ({ konu: y.slug }));
const bul = async (params: P["params"]) => yaziBul((await params).konu) ?? notFound();
export async function generateMetadata({ params }: P) { const y = await bul(params); return pageMeta(y.baslik, y.aciklama, `/rehber/${y.slug}/`); }

export default async function Sayfa({ params }: P) {
  const y = await bul(params), digerleri = YAZILAR.filter((x) => x !== y);
  // FAQPage yalnızca sayfanın altında görünen soru-cevaplardan
  const sss = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: y.sorular.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  // Article: başlık h1, tarih sayfada görünen güncelleme tarihi (VeriDamgasi); görünür yayın tarihi olmadığı için datePublished yok
  const adres = `${KOK}/rehber/${y.slug}/`, kurum = { "@type": "Organization", "@id": `${KOK}/#kurum`, name: SITE.name, url: `${KOK}/` };
  const yazi = { "@context": "https://schema.org", "@type": "Article", headline: y.h1, description: y.aciklama, inLanguage: "tr", dateModified: VERI_GUNCELLEME,
    author: kurum, publisher: kurum, mainEntityOfPage: adres, url: adres };
  return (
    <article className="yazi">
      <JsonLd veri={yazi} />
      <JsonLd veri={sss} />
      <Kirinti yol={[["Rehber", "/rehber/"], [y.h1, `/rehber/${y.slug}/`]]} />
      <h1>{y.h1}</h1>
      <VeriDamgasi kaynak={`ÖSYM ${PUAN_YILI}-YKS kılavuzları`} className="mb-3" />
      <p>{y.giris}</p>
      {y.bolumler.map((b, i) => (
        <section key={b.baslik}>
          <h2>{b.baslik}</h2>
          {b.metin.map((m) => <p key={m.slice(0, 40)}>{m}</p>)}
          {b.tablo && <table className="mt-2 w-full border-collapse text-left text-sm"><thead><tr className="border-b border-metin">{b.tabloBaslik!.map((h) => <th key={h} scope="col" className="py-1 pr-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>{b.tablo.map(([a, v]) => <tr key={a} className="border-b border-cizgi"><th scope="row" className="py-1.5 pr-3 align-top font-semibold">{a}</th><td className="py-1.5">{v}</td></tr>)}</tbody></table>}
          <p className="text-sm text-soluk" data-kaynak>{b.kaynak.length
            ? <>Kaynak: {b.kaynak.map(([k, s]) => `${BELGE[k]}, ${s}`).join("; ")}.</>
            : <>Bu bölüm sitenin kendi yöntemini anlatır; ÖSYM terimi değildir.</>}</p>
          {i === 1 && <AdSlot yer="icerik" />}
        </section>))}
      <section>
        <h2>Kısa cevaplar</h2>
        {y.sorular.map(([q, a]) => <div key={q}><h3>{q}</h3><p>{a}</p></div>)}
      </section>
      <h2>Devamı</h2>
      <ul>{y.ilgili.map(([h, a]) => <li key={h}><Link prefetch={false} href={h}>{a}</Link></li>)}
        {digerleri.map((x) => <li key={x.slug}><Link prefetch={false} href={`/rehber/${x.slug}/`}>{x.h1}</Link></li>)}</ul>
    </article>
  );
}
