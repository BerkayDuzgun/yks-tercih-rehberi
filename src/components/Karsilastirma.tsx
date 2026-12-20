"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { PUAN_YILI, SIRA_YILI, puan, sayi, type Program } from "@/lib/data";
import { KIYAS_SINIRI, kiyasDegistir, useKiyas } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";

const SATIR: [string, (p: Program) => string][] = [
  [`${SIRA_YILI} başarı sırası`, (p) => sayi(p.sira)], [`${PUAN_YILI} taban puanı`, (p) => puan(p.son.min)],
  [`${PUAN_YILI} tavan puanı`, (p) => puan(p.son.max)], ["Yerleşen / kontenjan", (p) => `${sayi(p.son.yer)} / ${sayi(p.son.kont)}`],
  ["Başarı sırası barajı", (p) => (p.baraj ? `İlk ${sayi(p.baraj)}` : "Yok")], ["Şehir", (p) => p.sehir], ["Üniversite türü", (p) => p.tur], ["Ücret durumu", (p) => p.ucret ?? "—"],
  ["Süre", (p) => `${p.sure} yıl`], ["Puan türü", (p) => p.pt]];

export function Karsilastirma() {
  const kiyas = useKiyas();
  const { harita, hata } = useKayitlar(kiyas);
  if (!kiyas.length) return (
    <div className="mt-6 rounded-2xl border border-cizgi bg-kart p-6"><h2 className="text-lg font-bold">Karşılaştırılacak program seçmedin</h2>
      <p className="my-3 text-soluk">Kartlardaki çift oklu düğmeyle en fazla {KIYAS_SINIRI} program seçebilirsin.</p><Link href="/" className="btn-ana">Program ara</Link></div>);
  if (hata) return <p role="alert" className="mt-6">Program bilgileri yüklenemedi; sayfayı yenile.</p>;
  if (!harita) return <div className="mt-6 h-96 animate-pulse rounded-2xl bg-cizgi" />;
  const l = kiyas.map((k) => ({ k, p: harita.get(k.kod) }));
  // Mobilde her satır: ölçüt başlığı tam genişlikte, altında programlar yan yana (ızgara)
  const kolon = { gridTemplateColumns: `repeat(${l.length}, minmax(0, 1fr))` };
  const satir = "grid gap-x-3 sm:table-row";
  return (
    <div className="mt-6 rounded-2xl border border-cizgi bg-kart p-3 sm:p-5">
      <table className="block w-full border-collapse text-left sm:table sm:table-fixed">
        <caption className="sr-only">Seçilen programların karşılaştırması</caption>
        <thead className="block sm:table-header-group"><tr className={satir} style={kolon}>
          <td className="hidden sm:table-cell sm:w-40" />
          {l.map(({ k, p }) => (
            <th scope="col" key={k.kod} className="pr-3 pb-2 align-top font-normal">
              <button className="btn-sade mb-2 px-0" aria-label={`${p?.ad ?? k.kod} programını çıkar`} onClick={() => kiyasDegistir(k)}><X size={18} /></button>
              <span className="block text-sm leading-snug font-bold sm:text-base">{p?.ad ?? k.kod}</span>
              <span className="block text-xs text-soluk sm:text-sm">{p?.uni ?? "Güncel veride yok"}</span></th>))}
        </tr></thead>
        <tbody className="block sm:table-row-group">{SATIR.map(([ad, al]) => (
          <tr key={ad} className={`${satir} border-t border-cizgi pt-3 sm:pt-0`} style={kolon}>
            <th scope="row" className="col-span-full pb-1 text-left text-xs font-normal text-soluk sm:py-3 sm:pr-3">{ad}</th>
            {l.map(({ k, p }) => <td key={k.kod} className="pr-3 text-sm font-semibold sm:py-3 sm:text-base">{p ? al(p) : "—"}</td>)}</tr>))}</tbody>
      </table>
    </div>
  );
}
