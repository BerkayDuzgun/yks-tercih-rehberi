import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { AltCubuk, CerezBandi, UstCubuk } from "@/components/Kabuk";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "YKS Pusula – 2026 taban puanları ve tercih rehberi",
  description: "Başarı sıralamana göre YKS programlarını filtrele, 24'lük tercih listeni hazırla.",
  manifest: `${SITE.base}/manifest.json`,
  icons: { icon: `${SITE.base}/icon.svg` },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#4f46e5" };

const TEMA = `try{var t=JSON.parse(localStorage.getItem("yks:tema"));if(t==="koyu"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.tema="koyu"}catch(e){}`;
const ALT = [["/hakkinda/", "Hakkında"], ["/iletisim/", "İletişim"], ["/gizlilik-politikasi/", "Gizlilik"], ["/cerez-politikasi/", "Çerezler"], ["/kullanim-kosullari/", "Kullanım koşulları"]] as const;

export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: TEMA }} /></head>
      <body className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] font-sans md:pb-0">
        <a href="#icerik" className="fixed -top-24 left-2 z-50 inline-flex min-h-11 items-center rounded-xl border border-cizgi bg-kart px-4 font-semibold focus:top-2">İçeriğe geç</a>
        <UstCubuk />
        <main id="icerik" tabIndex={-1}>{children}</main>
        <footer className="yazdirma mt-8 border-t border-cizgi px-4 py-6 text-sm text-soluk">
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Alt bilgi" className="flex flex-wrap gap-x-5">{ALT.map(([h, a]) => <Link key={h} href={h} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline">{a}</Link>)}</nav>
            <p className="mt-2 max-w-2xl">YKS Pusula bağımsız bir rehberdir; ÖSYM veya YÖK ile bağı yoktur. Tercihler yalnızca ÖSYM&apos;nin resmî sistemi üzerinden yapılır.</p>
          </div>
        </footer>
        <AltCubuk /><CerezBandi />
      </body>
    </html>
  );
}
