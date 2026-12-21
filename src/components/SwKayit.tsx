"use client";
import { useEffect } from "react";
import { SITE } from "@/lib/site";

/** Service worker kaydı (yalnızca yayın derlemesi). Yeni sürüm sessizce devreye girer. */
export function SwKayit() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const kaydet = async () => {
      try {
        await navigator.serviceWorker.register(`${SITE.base}/sw.js`, { scope: `${SITE.base}/`, updateViaCache: "none" });
        const k = await navigator.serviceWorker.ready;
        const adresler = performance.getEntriesByType("resource").map((x) => x.name).filter((x) => x.includes("/data/"));
        if (adresler.length) k.active?.postMessage({ tur: "sakla", adresler });
      } catch { /* desteklenmiyor ya da özel pencere: site onsuz da çalışır */ }
    };
    // İlk ekranın ağ hakkını yememek için sayfa yüklendikten sonra
    const t = () => { zaman = window.setTimeout(kaydet, 1500); };
    let zaman = 0;
    if (document.readyState === "complete") t(); else window.addEventListener("load", t, { once: true });
    return () => { window.clearTimeout(zaman); window.removeEventListener("load", t); };
  }, []);
  return null;
}
