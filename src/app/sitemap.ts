import type { MetadataRoute } from "next";
import { dizine, gruplar, ilBolumleri } from "@/lib/acilis";
import { dizinde, kumeler, turSayfalari } from "@/lib/kume";
import { YAZILAR } from "@/lib/rehber";
import { KOK, PAGES, VERI_GUNCELLEME } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const { uniler, bolumler, iller } = gruplar();
  return [...PAGES, ...uniler.filter(dizine).map((g) => `/universite/${g.slug}/`), ...bolumler.filter(dizine).map((g) => `/bolum/${g.slug}/`),
    "/rehber/", ...YAZILAR.map((y) => `/rehber/${y.slug}/`),
    "/il/", ...iller.filter(dizine).map((g) => `/il/${g.slug}/`), ...iller.flatMap((i) => ilBolumleri(i).map((b) => `/il/${i.slug}/${b.slug}/`)),
    "/puan-turu/", ...kumeler().filter(dizinde).map((k) => k.adres), ...turSayfalari().map((t) => t.adres)]
    .map((p) => ({ url: KOK + p, lastModified: VERI_GUNCELLEME }));
}
