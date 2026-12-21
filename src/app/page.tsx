import { PUAN_YILI, SIRA_YILI } from "@/lib/data";
import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { JsonLd } from "@/components/Acilis";
import { PopulerSayfalar } from "@/components/PopulerSayfalar";
import { Kesif } from "@/components/Kesif";
import { KOK, SITE, pageMeta } from "@/lib/site";

const aciklama = `Başarı sıralamanı gir; ${PUAN_YILI} YKS taban puanları, ${SIRA_YILI} başarı sıraları ve kontenjanlarıyla 21 binden fazla programı filtrele, 24'lük tercih listeni hazırla.`;
export const metadata = pageMeta(`Üniversite Yolu – ${PUAN_YILI} taban puanları ve tercih rehberi`, aciklama, "/");

export default function Sayfa() {
  const kurum = { "@type": "Organization", "@id": `${KOK}/#kurum`, name: SITE.name, url: `${KOK}/`, logo: `${KOK}/simge/512.png` };
  const ld = { "@context": "https://schema.org", "@graph": [
    kurum,
    { "@type": "WebSite", "@id": `${KOK}/#site`, name: SITE.name, url: `${KOK}/`, inLanguage: "tr", publisher: { "@id": kurum["@id"] },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${KOK}/?q={search_term_string}` }, "query-input": "required name=search_term_string" } },
    { "@type": "WebApplication", name: SITE.name, url: `${KOK}/`, description: aciklama, applicationCategory: "EducationalApplication", operatingSystem: "Web", inLanguage: "tr",
      publisher: { "@id": kurum["@id"] }, offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } }] };
  return <><JsonLd veri={ld} /><Kesif /><PopulerSayfalar /><AyrintiKatmani /></>;
}
