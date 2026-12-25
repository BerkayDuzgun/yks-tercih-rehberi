import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { AltCubuk, CerezBandi, UstCubuk } from "@/components/Kabuk";
import { PUAN_YILI } from "@/lib/data";
import { SwKayit } from "@/components/SwKayit";
import { SITE } from "@/lib/site";
import { VERI_SURUMU } from "@/lib/veriSurumu";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin", "latin-ext"], variable: "--font-archivo", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: `Üniversite Yolu – ${PUAN_YILI} taban puanları ve tercih rehberi`,
  description: "Başarı sıralamana göre YKS programlarını filtrele, 24'lük tercih listeni hazırla.",
  applicationName: SITE.name, appleWebApp: { title: "Üni. Yolu", capable: true, statusBarStyle: "default" }, formatDetection: { telephone: false },
  icons: { icon: [{ url: `${SITE.base}/favicon.svg`, type: "image/svg+xml" }, { url: `${SITE.base}/favicon-48.png`, sizes: "48x48", type: "image/png" }, { url: `${SITE.base}/favicon.ico`, sizes: "16x16 32x32 48x48" }], apple: { url: `${SITE.base}/simge/apple-180.png`, sizes: "180x180" } },
  // AdSense site doğrulaması: yalnızca yayıncı kimliği tanımlıyken
  ...(SITE.adClient ? { other: { "google-adsense-account": SITE.adClient } } : {}),
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F9F8F6" }, { media: "(prefers-color-scheme: dark)", color: "#121212" }] };

const TEMA = `document.documentElement.dataset.js="1";try{var t=JSON.parse(localStorage.getItem("yks:tema"));if(t==="koyu"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.dataset.tema="koyu"}catch(e){}try{var o=JSON.parse(localStorage.getItem("yks:cerez"));if(o&&o!=="bekliyor")document.documentElement.dataset.onay=o}catch(e){}try{if(location.pathname==="/"){var q=new URLSearchParams(location.search),s=JSON.parse(localStorage.getItem("yks:siralar"))||{},p=q.get("pt")||JSON.parse(localStorage.getItem("yks:puanTuru"))||"SAY";if(+q.get("sira")||s[p])document.documentElement.dataset.sira="1"}}catch(e){}`;
const ALT = [["/universite/", "Üniversiteler"], ["/bolum/", "Bölümler"], ["/il/", "Şehirler"], ["/puan-turu/", "Puan türleri"], ["/rehber/", "Rehber"], ["/takvim/", "2027 YKS takvimi"], ["/hakkinda/", "Hakkında"], ["/iletisim/", "İletişim"], ["/gizlilik-politikasi/", "Gizlilik"], ["/cerez-politikasi/", "Çerez politikası"], ["/cerez-politikasi/#tercih", "Çerez tercihleri"], ["/kullanim-kosullari/", "Kullanım koşulları"]] as const;

/** Kardeş siteler: aynı ekibin diğer sınav rehberleri (sabit https alan adları) */
const KARDES: { url: string; ad: string; tur: string; yayinda: boolean }[] = [
  { url: "https://kadroyolu.com.tr", ad: "Kadro Yolu", tur: "KPSS tercih rehberi", yayinda: true },
  { url: "https://liseyolu.com.tr", ad: "Lise Yolu", tur: "LGS lise rehberi", yayinda: true },
  { url: "https://lisansustuyolu.com", ad: "Lisansüstü Yolu", tur: "ALES rehberi", yayinda: false },
  { url: "https://uzmanlikyolu.com", ad: "Uzmanlık Yolu", tur: "TUS tercih rehberi", yayinda: false },
  { url: "https://disuzmanyolu.com", ad: "Diş Uzman Yolu", tur: "DUS tercih rehberi", yayinda: false },
];
/* Yayında olmayan site gösterilmez (kırık bağlantı yayımlanmaz). Açmak için yayinda: true yap
   ya da yayın ortamında NEXT_PUBLIC_KARDES_YAYINDA="lisansustuyolu.com,uzmanlikyolu.com" gibi alan adlarını ver. */
const ACIK = (process.env.NEXT_PUBLIC_KARDES_YAYINDA ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const KARDES_GORUNEN = KARDES.filter((k) => k.yayinda || ACIK.includes(new URL(k.url).hostname));

export default function Yerlesim({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" data-veri={VERI_SURUMU} className={`${archivo.variable} ${mono.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: TEMA }} /></head>
      <body className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] font-sans md:pb-0">
        <a href="#icerik" className="yazdirma fixed -top-24 left-2 z-50 inline-flex min-h-11 items-center rounded-kose border border-metin bg-kart px-4 font-semibold focus:top-2">İçeriğe geç</a>
        {/* Çerez bandı sabit konumlu ama odak sırasında başta: klavye kullanıcısı tüm sayfayı dolaşmadan kapatabilsin */}
        <CerezBandi />
        <UstCubuk />
        <main id="icerik" tabIndex={-1}>{children}</main>
        <footer className="yazdirma mt-8 border-t border-cizgi px-4 py-6 text-sm text-soluk">
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Alt bilgi" className="flex flex-wrap gap-x-5">{ALT.map(([h, a]) => <Link key={h} href={h} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:underline">{a}</Link>)}</nav>
            <nav aria-label="Diğer rehberler" className="mt-2 flex flex-wrap items-center gap-x-5"><span>Diğer rehberler:</span>{KARDES_GORUNEN.map((k) => <a key={k.url} href={k.url} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{k.ad}<span className="sr-only"> ({k.tur})</span></a>)}</nav>
            <p className="mt-2 max-w-2xl">Üniversite Yolu bağımsız bir rehberdir; ÖSYM veya YÖK ile bağı yoktur. Tercihler yalnızca ÖSYM&apos;nin resmî sistemi üzerinden yapılır.</p>
          </div>
        </footer>
        <AltCubuk /><SwKayit />
      </body>
    </html>
  );
}
