"use client";
import { useSyncExternalStore } from "react";
import { adimTarihi, siradaki, simdiTR } from "@/lib/takvim";

const abonesiz = () => () => {};
/**
 * "Sıradaki adım" kutusu: okuyanın günü (Türkiye saati) istemcide okunur. Statik HTML'de ve ilk çizimde boş
 * (hidrasyon uyuşmazlığı olmasın); kutunun yüksekliği sabit, metin gelince sayfa kaymaz.
 */
export function TakvimSiradaki() {
  const simdi = useSyncExternalStore(abonesiz, () => simdiTR().slice(0, 16), () => "");
  const s = simdi ? siradaki(simdi) : undefined;
  let metin = "";
  if (s === null) metin = "2027-YKS takvimindeki bütün adımlar geçti. Tercih ve yerleştirme tarihleri ÖSYM'nin tercih kılavuzunda duyurulur.";
  else if (s) {
    const kalan = s.gun === 0 ? "bugün" : `${s.gun} gün`;
    metin = s.durum === "suruyor"
      ? `${s.adim.ad} sürüyor: ${adimTarihi(s.adim)}. ${s.gun === 0 ? "Bugün son gün." : `Bitmesine ${kalan} var.`}`
      : `${s.adim.ad}: ${adimTarihi(s.adim)}${s.gun === 0 ? ", bugün başlıyor." : `, ${kalan} kaldı.`}`;
  }
  return (
    <div className="my-4 min-h-[7.25rem] sm:min-h-[5.5rem] rounded-2xl border-2 border-vurgu p-4" data-siradaki data-js-yukleniyor>
      <p className="mb-1 text-sm font-semibold text-soluk">Sıradaki adım</p>
      <p className="mb-0 font-semibold" aria-live="polite">{metin || " "}</p>
    </div>
  );
}
