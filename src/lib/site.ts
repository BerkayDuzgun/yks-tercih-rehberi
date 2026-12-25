import type { Metadata } from "next";

export const SITE = {
  name: "Üniversite Yolu",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  base: (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, ""),
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  adClient: process.env.NEXT_PUBLIC_ADSENSE_CLIENT || process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || "",
};
/** Reklam yerleri (_ortak/REKLAM.md). Yerin kendi slotu yoksa genel NEXT_PUBLIC_ADSENSE_SLOT kullanılır. */
export type ReklamYeri = "liste" | "sonuc" | "yan" | "icerik";
const GENEL_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT || process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID || "";
export const REKLAM_SLOT: Record<ReklamYeri, string> = {
  liste: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LISTE || GENEL_SLOT,
  sonuc: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SONUC || GENEL_SLOT,
  yan: process.env.NEXT_PUBLIC_ADSENSE_SLOT_YAN || GENEL_SLOT,
  icerik: process.env.NEXT_PUBLIC_ADSENSE_SLOT_ICERIK || GENEL_SLOT,
};
/** Önizleme: kimlik olmadan kesikli "Reklam alanı" kutuları (yerleşimi görmek için) */
export const REKLAM_ONIZLEME = process.env.NEXT_PUBLIC_REKLAM_ONIZLEME === "1";
/** Mutlak adreslerin kökü: alan adı + (GitHub Pages için) alt yol */
export const KOK = SITE.url + SITE.base;
/** Gerçek reklam: yayıncı kimliği ve en az bir yerin slotu tanımlı. Onay bandı ve yasal metinler buna bakar (önizleme reklam değildir). */
export const REKLAM = !!SITE.adClient && Object.values(REKLAM_SLOT).some(Boolean);
/** Yasal sayfaların son güncellenme tarihi */
export const YASAL_GUNCELLEME = "22 Aralık 2026";
/** Gizlilik politikasının son güncellenme tarihi (Android uygulaması bölümü eklendi) */
export const GIZLILIK_GUNCELLEME = "24 Aralık 2026";

if (process.env.NODE_ENV === "production" && !process.env.NEXT_PUBLIC_SITE_URL && typeof window === "undefined")
  console.warn("UYARI: NEXT_PUBLIC_SITE_URL boş; canonical, sitemap ve og adresleri localhost olacak.");

/** public/data'nın son yenilendiği gün (sitemap lastmod): veri güncellenince elle değiştirilir */
export const VERI_GUNCELLEME = "2026-12-21";

export const PAGES = ["/", "/universite/", "/bolum/", "/hesapla/", "/takvim/", "/tercihlerim/", "/karsilastir/", "/sss/", "/hakkinda/", "/iletisim/",
  "/gizlilik-politikasi/", "/cerez-politikasi/", "/kullanim-kosullari/"];

/** Paylaşım görseli: kimlik ortadaki 630×630 karede (WhatsApp kare kırpar). Değişince dosya adındaki sürümü artır. */
const OG_GORSEL = { url: `${KOK}/og-2.png`, width: 1200, height: 630, type: "image/png", alt: "Üniversite Yolu logosu: YKS taban puanları, başarı sıraları ve puan hesaplama" };

export function pageMeta(title: string, description: string, path: string): Metadata {
  const url = KOK + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE.name, locale: "tr_TR", type: "website", images: [OG_GORSEL] },
    twitter: { card: "summary_large_image", title, description, images: [{ url: OG_GORSEL.url, alt: OG_GORSEL.alt }] },
  };
}
