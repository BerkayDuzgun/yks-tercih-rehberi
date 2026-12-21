import type { MetadataRoute } from "next";
import { dizine, gruplar } from "@/lib/acilis";
import { KOK, PAGES, VERI_GUNCELLEME } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const { uniler, bolumler } = gruplar();
  return [...PAGES, ...uniler.filter(dizine).map((g) => `/universite/${g.slug}/`), ...bolumler.filter(dizine).map((g) => `/bolum/${g.slug}/`)]
    .map((p) => ({ url: KOK + p, lastModified: VERI_GUNCELLEME }));
}
