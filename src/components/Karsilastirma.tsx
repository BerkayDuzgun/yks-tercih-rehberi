"use client";
import { Check, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Program, yeniEtiketi } from "@/lib/data";
import { ayrintiAc } from "@/lib/ayrintiUrl";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, useBozuk, useKiyas, useListe, useSiralar } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";
import { DurumAdi, seritSinifi } from "./AyrintiDurum";

const BELIRTILMEMIS = "Program adında belirtilmemiş";
/** [ölçüt, değer, sayı mı (mono)] */
const SATIR: [string, (p: Program) => string, boolean?][] = [
  [`${SIRA_YILI} başarı sırası`, (p) => sayi(p.sira), true],
  [`${PUAN_YILI} taban puanı`, (p) => puan(p.son.min), true],
  [`${PUAN_YILI} tavan puanı`, (p) => puan(p.son.max), true],
  ["Yerleşen / kontenjan", (p) => `${sayi(p.son.yer)} / ${sayi(p.son.kont)}`, true],
  ["Kontenjan durumu", (p) => (p.yeni ? yeniEtiketi(p)! : dolmadi(p.son) ? `${PUAN_YILI}'da dolmadı; taban rekabetle oluşmadı` : "Doldu")],
  ["Başarı sırası barajı", (p) => (p.baraj ? `İlk ${sayi(p.baraj)}` : "Yok")],
  ["Fakülte / yüksekokul", (p) => p.fak],
  ["Şehir", (p) => p.sehir], ["Üniversite türü", (p) => p.tur],
  // Ayrıntıdaki "Genel" sekmesiyle aynı terimler ve aynı boş değer açıklaması
  ["Ücret durumu", (p) => p.ucret ?? BELIRTILMEMIS], ["Öğretim dili", (p) => p.dil ?? BELIRTILMEMIS],
  ["Öğretim süresi", (p) => `${p.sure} yıl`], ["Puan türü", (p) => p.pt], ["ÖSYM kodu", (p) => p.kod, true]];

export function Karsilastirma() {
  const kiyas = useKiyas(), siralar = useSiralar(), liste = useListe();
  const [durum, setDurum] = useState("");
  const bozuk = useBozuk("kiyas");
  const { harita, hata } = useKayitlar(kiyas);
  const bozukNotu = bozuk && <p role="status" className="mt-4 border-l-2 border-vurgu pl-3 text-sm">Bu cihazdaki karşılaştırma kaydının bir kısmı okunamadı (eski sürümden ya da bozulmuş); okunabilenler korundu.</p>;
  if (!kiyas.length) return (
    <div className="mt-6 border-t border-cizgi pt-6">{bozukNotu}
      <h2 className="text-lg font-bold">Karşılaştırılacak program seçmedin</h2>
      <p className="mt-2 mb-5 max-w-prose text-soluk">Program satırlarındaki “Karşılaştır” düğmesiyle en fazla <span className="rakam">{KIYAS_SINIRI}</span> program seçebilirsin.</p>
      <Link href="/" className="btn-ana">Program ara</Link>
    </div>);
  if (hata) return <p role="alert" className="mt-6 border-l-2 border-vurgu pl-3">Program bilgileri yüklenemedi; sayfayı yenile.</p>;
  if (!harita) return <div className="mt-6 h-96 animate-pulse rounded-kose bg-cizgi" />;
  const l = kiyas.map((k) => ({ k, p: harita.get(k.kod) }));
  // Mobilde her satır: ölçüt başlığı tam genişlikte, altında programlar yan yana (ızgara)
  // Sütun en az 5.5rem: tarayıcı yazısı büyütülünce sütunlar üst üste binmez, tablo kendi kutusunda yana kayar
  const kolon = { gridTemplateColumns: `repeat(${l.length}, minmax(5.5rem, 1fr))` };
  const satir = "grid gap-x-3 sm:table-row";
  return (
    <div className="mt-6 border-t border-metin">{bozukNotu}
      {l.length === 1 && <p className="border-b border-cizgi py-3 text-sm text-soluk">Yan yana görmek için <Link className="font-medium text-metin underline decoration-vurgu decoration-2 underline-offset-4" href="/">bir program daha ekle</Link> (en fazla <span className="rakam">{KIYAS_SINIRI}</span>).</p>}
      <div className="overflow-x-auto">
      <table className="block w-full border-collapse text-left sm:table sm:table-fixed">
        <caption className="sr-only">Seçilen programların karşılaştırması</caption>
        <thead className="block sm:table-header-group"><tr className={satir} style={kolon}>
          <td className="hidden sm:table-cell sm:w-44" />
          {l.map(({ k, p }) => {
            const o = p ? olasilik(p, siralar[k.pt] ?? null) : null;
            return (
              <th scope="col" key={k.kod} className="py-4 pr-3 align-top font-normal">
                <button className="btn-sade mb-3 border-cizgi px-0" aria-label={p ? `${p.ad}, ${p.uni}: karşılaştırmadan çıkar` : `${k.kod} kodlu programı karşılaştırmadan çıkar`} onClick={() => kiyasDegistir(k)}><X size={18} aria-hidden /></button>
                {/* Durum dili: ince sol şerit + etiket metni */}
                <span className={`block pl-2 ${seritSinifi(o)}`}>
                  {p ? <button className="-my-2.5 inline-flex min-h-11 items-center text-left text-sm leading-snug font-bold underline-offset-4 hover:underline sm:text-base"
                      onClick={() => ayrintiAc(k.kod)}>{p.ad}</button>
                    : <span className="block text-sm leading-snug font-bold sm:text-base">{k.kod}</span>}
                  <span className="mt-1 block text-xs text-soluk sm:text-sm">{p?.uni ?? "Güncel veride yok"}</span>
                  {o && <DurumAdi o={o} className="mt-1 block text-xs sm:text-sm" />}</span></th>);
          })}
        </tr></thead>
        <tbody className="block sm:table-row-group">{SATIR.map(([ad, al, rakam]) => (
          <tr key={ad} className={`${satir} border-t border-cizgi pt-3 pb-3 sm:p-0`} style={kolon}>
            <th scope="row" className="col-span-full pb-1 text-left align-top font-mono text-[11px] font-medium tracking-[.08em] text-soluk uppercase sm:py-3 sm:pr-3">{ad}</th>
            {l.map(({ k, p }) => <td key={k.kod} className={`pr-3 align-top text-sm sm:py-3 sm:text-base ${rakam ? "rakam font-semibold" : "font-medium"}`}>{p ? al(p) : "—"}</td>)}</tr>))}</tbody>
        {/* Kıyas bitince seçileni aramaya dönmeden listeye eklemek için */}
        <tfoot className="block sm:table-footer-group"><tr className={`${satir} border-t border-metin pt-3 sm:p-0`} style={kolon}>
          <td className="hidden sm:table-cell" />
          {l.map(({ k, p }) => {
            const listede = liste.some((x) => x.kod === k.kod);
            return (
              <td key={k.kod} className="pr-3 align-top sm:py-3">{p && (
                <button className={`${listede ? "btn-sade" : "btn-ana"} w-full px-1 text-sm whitespace-nowrap`} aria-pressed={listede}
                  aria-label={`${p.ad}, ${p.uni}: ${listede ? "listeden çıkar" : "listeye ekle"}`}
                  onClick={() => setDurum(!listeDegistir(k) ? `Listen dolu: en fazla ${TERCIH_SINIRI} tercih.` : listede ? "Listeden çıkarıldı." : "Listeye eklendi.")}>
                  {listede ? <><Check size={16} aria-hidden className="max-sm:hidden" />Listende</> : <><Plus size={16} aria-hidden /><span className="sm:hidden">Ekle</span><span className="max-sm:hidden">Listeye ekle</span></>}</button>)}</td>);
          })}</tr></tfoot>
      </table>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-soluk">{durum}{durum && liste.length > 0 && <> <Link className="font-medium text-metin underline underline-offset-4" href="/tercihlerim/">Listeni gör</Link></>}</p>
    </div>
  );
}
