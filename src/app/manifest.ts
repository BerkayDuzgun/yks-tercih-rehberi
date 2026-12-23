import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export const dynamic = "force-static";
/** Uygulama bildirimi (PWA, Google Play TWA). Simge ve ekran görüntüleri public/simge ve public/ekran altında. */
export default function manifest(): MetadataRoute.Manifest {
  const b = SITE.base;
  return {
    id: `${b}/`, name: `${SITE.name} – YKS Tercih Rehberi`, short_name: "Üni. Yolu", lang: "tr", dir: "ltr",
    description: "YKS taban puanları, başarı sıraları, puan hesaplama ve 24'lük tercih listesi.",
    start_url: `${b}/?kaynak=pwa`, scope: `${b}/`, display: "standalone", background_color: "#F7F6F3", theme_color: "#1D3FAF", categories: ["education"],
    icons: [
      { src: `${b}/simge/192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${b}/simge/512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${b}/simge/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      { src: `${b}/ekran/arama.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Sıralamana göre program arama" },
      { src: `${b}/ekran/ayrinti.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Program ayrıntısı: taban puanı, başarı sırası, kontenjan" },
      { src: `${b}/ekran/hesapla.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "Puan ve sıra hesaplama" },
      { src: `${b}/ekran/tercihlerim.png`, sizes: "1080x1920", type: "image/png", form_factor: "narrow", label: "24'lük tercih listesi" },
    ],
    shortcuts: [
      { name: "Tercihlerim", short_name: "Tercihlerim", url: `${b}/tercihlerim/`, icons: [{ src: `${b}/simge/kisayol-tercihlerim-96.png`, sizes: "96x96", type: "image/png" }] },
      { name: "Puan hesapla", short_name: "Hesapla", url: `${b}/hesapla/`, icons: [{ src: `${b}/simge/kisayol-hesapla-96.png`, sizes: "96x96", type: "image/png" }] },
    ],
  };
}
