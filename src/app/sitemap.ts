import type { MetadataRoute } from "next";
import { KOK, PAGES } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap { return PAGES.map((p) => ({ url: KOK + p })); }
