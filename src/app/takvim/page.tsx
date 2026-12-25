import Link from "next/link";
import { JsonLd, Kirinti } from "@/components/Acilis";
import { TakvimSiradaki } from "@/components/TakvimSiradaki";
import { ACIKLAMA, ADIMLAR, TAKVIM, adimTarihi, gunAy, haftaGunu } from "@/lib/takvim";
import { pageMeta } from "@/lib/site";
import { DisBaglanti } from "@/components/DisBaglanti";

export const metadata = pageMeta("2027 YKS takvimi: başvuru, sınav, sonuç – Üniversite Yolu", ACIKLAMA, "/takvim/");

export default function Sayfa() {
  // Event: yalnız ad, tarih ve düzenleyen (ÖSYM). Yer ve saat takvimde yok, yazılmaz.
  const ld = { "@context": "https://schema.org", "@graph": TAKVIM.oturumlar.map((o) => ({ "@type": "Event", name: o.etiket, startDate: o.sinav, organizer: { "@type": "Organization", name: "ÖSYM", url: "https://www.osym.gov.tr" } })) };
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <Kirinti yol={[["Rehber", "/rehber/"], ["2027 YKS takvimi", "/takvim/"]]} />
      <h1>2027 YKS takvimi</h1>
      <p className="text-xs text-soluk">Kaynak belge: <DisBaglanti href={TAKVIM.kaynak}>ÖSYM sınav takvimi</DisBaglanti>, yayım tarihi: — · okunduğu gün <time dateTime={TAKVIM.okundu}>{gunAy(TAKVIM.okundu)}</time></p>
      <TakvimSiradaki />
      <table className="mt-2 w-full border-collapse text-left">
        <caption className="sr-only">2027-YKS başvuru, sınav ve sonuç tarihleri</caption>
        <thead><tr className="border-b border-metin"><th scope="col" className="py-1 pr-3 font-semibold">Adım</th><th scope="col" className="py-1 font-semibold">Tarih</th></tr></thead>
        <tbody>{ADIMLAR.map((a) => (
          <tr key={a.ad} className="border-b border-cizgi">
            <th scope="row" className="py-2 pr-3 align-top font-semibold">{a.ad}</th>
            <td className="py-2"><time dateTime={a.bas}>{adimTarihi(a)}</time>{a.bas === a.bit && <span className="text-soluk">, {haftaGunu(a.bas)}</span>}</td>
          </tr>))}
          <tr className="border-b border-cizgi"><th scope="row" className="py-2 pr-3 align-top font-semibold">Tercihler</th><td className="py-2">— <span className="text-soluk">ÖSYM takviminde henüz yok</span></td></tr>
        </tbody>
      </table>
      <h2>Bilmen gerekenler</h2>
      <p>TYT, AYT ve YDT için başvuru tektir; başvuru ve geç başvuru tarihleri üç oturumda aynı. Oturum saatleri, ücretler ve başvuru koşulları ÖSYM&apos;nin 2027-YKS başvuru kılavuzunda yer alır; kılavuz yayımlanınca onu esas al.</p>
      <p>Tarihler ÖSYM&apos;nin sınav takvimi sayfasından {gunAy(TAKVIM.okundu)} günü okundu. ÖSYM takvimde değişiklik yapabilir; başvurudan önce <DisBaglanti href={TAKVIM.kaynak}>resmî takvimi</DisBaglanti> kontrol et.</p>
      <p>Sınava hazırlanırken netlerinden yaklaşık sıranı <Link prefetch={false} href="/hesapla/">puan hesaplama</Link> sayfasında görebilir, tercih kurallarını <Link prefetch={false} href="/rehber/">rehber yazılarında</Link> okuyabilirsin.</p>
    </article>
  );
}
