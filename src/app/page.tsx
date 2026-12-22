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
    // WebApplication yok: Google'ın uygulama sonucu değerlendirme/yorum ister; sahte puan eklemeyiz, eksik öğe Search Console'da geçersiz görünür
    { "@type": "WebSite", "@id": `${KOK}/#site`, name: SITE.name, url: `${KOK}/`, description: aciklama, inLanguage: "tr", publisher: { "@id": kurum["@id"] },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${KOK}/?q={search_term_string}` }, "query-input": "required name=search_term_string" } }] };
  return <><JsonLd veri={ld} /><Kesif /><PopulerSayfalar /><AyrintiKatmani /></>;
}
