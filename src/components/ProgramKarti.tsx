"use client";
import { OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Program } from "@/lib/data";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir } from "@/lib/store";

/** Güvenli / Hedef / Sürpriz / Baraj dışı: renkli küçük kare + yazı; renk tek başına anlam taşımaz */
export function OlasilikRozeti({ program, sira }: { program: Program; sira: number | null }) {
  const o = olasilik(program, sira);
  if (!o) return null;
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold ${OLASILIK[o].sinif}`}>
      <i aria-hidden className={`size-2 ${OLASILIK[o].dolgu}`} />{OLASILIK[o].ad}
    </span>
  );
}

/** Programın sınav kuralı etiketleri: baraj, yeni açılan, kontenjan dolmadı */
export function Etiketler({ p }: { p: Program }) {
  const dol = !p.yeni && dolmadi(p.son);
  if (!p.baraj && !p.yeni && !dol) return null;
  return (
    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
      {p.baraj && <span className="text-soluk">Baraj: ilk <span className="rakam">{sayi(p.baraj)}</span></span>}
      {p.yeni && <span className="text-vurgu-metin">{PUAN_YILI}&apos;da yeni açılan</span>}
      {dol && <span className="text-surpriz">Kontenjan dolmadı</span>}
    </span>
  );
}

/** Adayın sırası ortadaki çizgi; kare programın son sırası. Sağa gittikçe daha rahat. */
function Mesafe({ program, sira }: { program: Program; sira: number }) {
  const o = olasilik(program, sira);
  if (o === "baraj") return <p className="text-sm text-soluk">Bu program yalnızca ilk <span className="rakam">{sayi(program.baraj)}</span> sıradaki adaylara açık.</p>;
  if (!o || !program.sira) return null;
  const yer = Math.min(97, Math.max(3, ((program.sira / sira - 0.6) / 0.8) * 100));
  const fark = program.sira - sira;
  return (
    <div className="w-full max-w-xs">
      <div className="relative h-3" aria-hidden>
        <i className="absolute inset-x-0 top-1/2 h-px bg-cizgi-alan" />
        <i className="absolute top-0 left-1/2 h-3 w-px bg-metin" />
        <i className={`absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 ${OLASILIK[o].dolgu}`} style={{ left: `${yer}%` }} />
      </div>
      <p className="mt-1 text-xs text-soluk">
        {fark === 0 ? "Son yerleşenle aynı sıradasın"
          : <>Son yerleşenden <span className="rakam text-metin">{sayi(Math.abs(fark))}</span> sıra {fark > 0 ? "öndesin" : "geridesin"}</>}
      </p>
    </div>
  );
}

function Deger({ d, ad }: { d: string; ad: string }) {
  return <span className="md:text-right"><b className="rakam block text-base font-semibold md:text-lg">{d}</b><small className="text-xs text-soluk">{ad}</small></span>;
}

/** Sonuç listesinde tek satır: çizgiyle ayrılır, kutu ve gölge yok */
export function ProgramKarti({ p, sira, listede, kiyasta, listeDolu, kiyasDolu, ac }: {
  p: Program; sira: number | null; listede: boolean; kiyasta: boolean; listeDolu: boolean; kiyasDolu: boolean; ac: () => void;
}) {
  const dol = !p.yeni && dolmadi(p.son);
  return (
    <li className="border-b border-cizgi py-5">
      <button onClick={ac} className="group grid w-full gap-x-8 gap-y-3 text-left md:grid-cols-[minmax(0,1fr)_auto]" aria-label={`${p.ad}, ${p.uni} ayrıntıları`}>
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-[17px] leading-snug font-bold decoration-vurgu decoration-2 underline-offset-4 group-hover:underline">{p.ad}</span>
            <OlasilikRozeti program={p} sira={sira} />
          </span>
          <span className="mt-1 block text-sm">{p.uni}</span>
          <span className="mt-0.5 block text-sm text-soluk">{p.sehir} · {p.tur} · {p.sure} yıl · <span className="rakam">{p.kod}</span></span>
          <Etiketler p={p} />
          {dol && <span className="mt-1 block text-xs text-soluk">{PUAN_YILI}&apos;da <span className="rakam">{sayi(p.son.kont)}</span> kontenjana <span className="rakam">{sayi(p.son.yer)}</span> kişi yerleşti; taban rekabetle oluşmadı.</span>}
        </span>
        <span className="grid grid-cols-3 gap-4 md:w-[19rem]">
          <Deger d={sayi(p.sira)} ad={`${SIRA_YILI} sırası`} />
          <Deger d={puan(p.son.min)} ad={`${PUAN_YILI} taban`} />
          <Deger d={sayi(p.son.kont)} ad="kontenjan" />
        </span>
      </button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {sira ? <Mesafe program={p} sira={sira} /> : <span />}
        <div className="flex w-full gap-2 sm:w-auto">
          <button className={`flex-1 sm:flex-none ${listede ? "btn-sade border-metin" : "btn-ana"}`} aria-pressed={listede}
            disabled={!listede && listeDolu} title={!listede && listeDolu ? `Liste ${TERCIH_SINIRI} tercihle dolu` : undefined} onClick={() => listeDegistir(p)}>
            {listede ? "Listende" : "Listeye ekle"}
          </button>
          <button className={`btn-sade flex-1 sm:flex-none ${kiyasta ? "border-vurgu text-vurgu-metin" : ""}`} aria-pressed={kiyasta}
            aria-label={kiyasta ? "Karşılaştırmadan çıkar" : undefined} disabled={!kiyasta && kiyasDolu}
            title={!kiyasta && kiyasDolu ? `En fazla ${KIYAS_SINIRI} program` : undefined} onClick={() => kiyasDegistir(p)}>
            {kiyasta ? "Karşılaştırmada" : "Karşılaştırmaya ekle"}
          </button>
        </div>
      </div>
    </li>
  );
}
