import { AyrintiKatmani } from "@/components/AyrintiKatmani";
import { Kesif } from "@/components/Kesif";
import { KOK, SITE, pageMeta } from "@/lib/site";

const aciklama = "Başarı sıralamanı gir; 2026 YKS taban puanları, 2025 başarı sıraları ve kontenjanlarıyla 21 binden fazla programı filtrele, 24'lük tercih listeni hazırla.";
export const metadata = pageMeta("Bölüm Yolu – 2026 taban puanları ve tercih rehberi", aciklama, "/");

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "WebApplication", name: SITE.name, url: `${KOK}/`, description: aciklama,
    applicationCategory: "EducationalApplication", operatingSystem: "Web", inLanguage: "tr", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><Kesif /><AyrintiKatmani /></>;
}
