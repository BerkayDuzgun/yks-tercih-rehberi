import type { Metadata } from "next";

export const SITE = {
  name: "Bölüm Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  adClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
  adSlot: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || "",
};
/** Mutlak adreslerin kökü: alan adı + (GitHub Pages için) alt yol */
export const KOK = SITE.url + SITE.base;
/** Reklam ancak hem yayıncı hem reklam birimi kimliği tanımlıysa açılır; onay bandı ve yasal metinler de buna bakar */
export const REKLAM = !!SITE.adClient && !!SITE.adSlot;
/** Yasal sayfaların son güncellenme tarihi */
export const YASAL_GUNCELLEME = "20 Aralık 2026";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL && typeof window === "undefined")
  console.warn("UYARI: NEXT_PUBLIC_SITE_URL boş; canonical, sitemap ve og adresleri localhost olacak.");

export const PAGES = ["/", "/hesapla/", "/tercihlerim/", "/karsilastir/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

const OG_GORSEL = { url: `${KOK}/og.png`, width: 1200, height: 630, alt: "Bölüm Yolu – YKS tercih rehberi" };

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = KOK + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG_GORSEL] },
    twitter: { card: "summary_large_image", title, description, images: [OG_GORSEL.url] },
  };
}
