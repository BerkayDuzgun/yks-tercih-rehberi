import { gruplar } from "@/lib/acilis";
import { PUAN_YILI } from "@/lib/data";
import { BaglantiListesi } from "./Acilis";

/** Ana sayfadan açılış sayfalarına bağlantılar: en çok programı olanlar (sayı veriden gelir) */
export function PopulerSayfalar() {
  const { uniler, bolumler, iller } = gruplar(), ilk = (g: typeof uniler) => [...g].sort((a, b) => b.kayitlar.length - a.kayitlar.length).slice(0, 12);
  return (
    <div className="mx-auto max-w-6xl px-4">
      <BaglantiListesi baslik={`Bölüme göre ${PUAN_YILI} taban puanları`} ogeler={[...ilk(bolumler).map((g): [string, string] => [g.ad, `/bolum/${g.slug}/`]), ["Tüm bölümler", "/bolum/"]]} />
      <BaglantiListesi baslik={`Üniversiteye göre ${PUAN_YILI} taban puanları`} ogeler={[...ilk(uniler).map((g): [string, string] => [g.ad, `/universite/${g.slug}/`]), ["Tüm üniversiteler", "/universite/"]]} />
      <BaglantiListesi baslik={`Şehre göre ${PUAN_YILI} taban puanları`} ogeler={[...ilk(iller).map((g): [string, string] => [g.ad, `/il/${g.slug}/`]), ["Tüm şehirler", "/il/"]]} />
    </div>
  );
}
