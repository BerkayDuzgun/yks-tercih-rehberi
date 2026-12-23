import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { baglantilar, pay, satirlar, type Kayit } from "@/lib/acilis";
import { sikistir } from "@/lib/baglanti";
import { HubBaglantilar } from "./HubBaglantilar";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { KOK } from "@/lib/site";
import { HubSuzgec } from "./HubSuzgec";

export function JsonLd({ veri }: { veri: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri).replace(/</g, "\\u003c") }} />;
}
/** Görünen kırıntı yolu + aynı içerikli BreadcrumbList. Son öğe bulunulan sayfadır. */
export function Kirinti({ yol }: { yol: [ad: string, adres: string][] }) {
  const tam: [string, string][] = [["Ana sayfa", "/"], ...yol];
  return (
    <>
      <JsonLd veri={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: tam.map(([name, a], i) => ({ "@type": "ListItem", position: i + 1, name, item: KOK + a })) }} />
      <nav aria-label="Kırıntı yolu" className="yazdirma text-sm text-soluk"><ol className="flex flex-wrap items-center gap-x-2">
        {tam.map(([ad, a], i) => <li key={a} className="flex items-center gap-2">{i > 0 && <span aria-hidden>/</span>}
          {i < tam.length - 1 ? <Link href={a} prefetch={false} className="inline-flex min-h-11 min-w-11 items-center underline decoration-cizgi-alan underline-offset-4 hover:decoration-metin">{ad}</Link> : <span aria-current="page">{ad}</span>}</li>)}
      </ol></nav>
    </>
  );
}

const SUTUN = ["Kod", `Kontenjan ${PUAN_YILI}`, `Taban ${PUAN_YILI}`, `Taban ${PUAN_YILI - 1}`, `Taban ${PUAN_YILI - 2}`, `Sıra ${SIRA_YILI}`, `Sıra ${SIRA_YILI - 1}`];
/** Dar ekranda satırlar karta döner; sütun adları CSS değişkeninden okunur (globals.css .tp) */
export function ProgramTablosu({ k: hepsi, toplam, sayfa, baslik, ara, sinir }: { k: Kayit[]; toplam: number; sayfa: "universite" | "bolum" | "il"; baslik: string; /** aramadaki tam liste */ ara: string; sinir?: number }) {
  const k = pay(hepsi, toplam, sinir);
  return (<>
    <table className="tp" style={Object.fromEntries(SUTUN.map((s, i) => [`--s${i + 1}`, `"${s}"`])) as CSSProperties}>
      <caption className="sr-only">{baslik}</caption>
      <thead><tr><th scope="col">{sayfa === "bolum" ? "Üniversite" : "Program"}</th>{SUTUN.map((s) => <th key={s} scope="col">{s}</th>)}</tr></thead>
      <tbody dangerouslySetInnerHTML={{ __html: satirlar(k, sayfa) }} />
    </table>
    {k.length < hepsi.length && <p className="mt-3 text-sm" data-kesildi>Başarı sırasına göre ilk {sayi(k.length)} program gösteriliyor. <Link prefetch={false} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={ara}>{sayi(hepsi.length)} programın tümünü aramada aç</Link></p>}</>
  );
}
export function BaglantiListesi({ baslik, ogeler, aciklama, goreli }: { baslik: string; aciklama?: ReactNode; ogeler: [ad: string, adres: string][]; goreli?: boolean }) {
  if (!ogeler.length) return null;
  return (
    <section className="yazdirma mt-10 border-t border-cizgi pt-6">
      <h2 className="text-xl font-bold">{baslik}</h2>{aciklama && <p className="mt-1 text-sm text-soluk">{aciklama}</p>}
      <ul className="baglanti mt-3" dangerouslySetInnerHTML={{ __html: baglantilar(ogeler, goreli) }} />
    </section>
  );
}
export function TabloNotu() {
  return <p className="mt-6 max-w-3xl text-sm text-soluk">Taban puanları ÖSYM yerleştirme sonuçlarından, başarı sıraları tercih kılavuzlarından alınır; yalnızca genel kontenjan içindir. {PUAN_YILI} başarı sıraları henüz yayımlanmadı. “—” resmî tabloda bilgi olmadığını gösterir. * işareti {PUAN_YILI} kontenjanının dolmadığını anlatır: bu durumda taban puan rekabetle oluşmamıştır. Program kodu ayrıntıyı (koşullar, geçmiş yıllar) açar. <Link href="/hakkinda/" prefetch={false} className="underline underline-offset-4">Veri kaynakları</Link></p>;
}

/**
 * Dizin sayfası: üstte harf/başlık atlama dizini ve süzgeç, altında başlıklı bağlantı grupları.
 * Sınıflar kısa (globals.css .hub): 29 grupta HTML ve RSC yükünü küçük tutar (/bolum/ ≤ 150 KB).
 */
export function HubListesi({ gruplar, ne, dizin = true }: { gruplar: [baslik: string, ogeler: [ad: string, adres: string][]][]; ne: string; dizin?: boolean }) {
  // Atlama dizini: her başlığın ilk harfi bir kez (şehir gruplarında A, B, Ç …)
  const harfler: [string, number][] = [];
  gruplar.forEach(([b], i) => { const h = b[0]!.toLocaleUpperCase("tr"); if (!harfler.some(([x]) => x === h)) harfler.push([h, i]); });
  return (<>
    <HubSuzgec ne={ne} />
    {dizin && <nav aria-label="Harf dizini" data-harfler className="hub-harf" dangerouslySetInnerHTML={{ __html: harfler.map(([h, i]) => `<a href=#g${i}>${h}</a>`).join("") }} />}
    {/* Başlıktaki sayı: gruptaki öğe; "../" ile başlayan ek bağlantı (ör. şehrin tüm programları) sayılmaz */}
    <div data-hub>{gruplar.map(([b, o], i) => (
      <section key={b} className="hub"><h2 id={`g${i}`}>{b} <span>{sayi(o.filter(([, a]) => !a.startsWith("../")).length)}</span></h2>
        <HubBaglantilar v={sikistir(o)} /></section>))}</div>
  </>);
}
