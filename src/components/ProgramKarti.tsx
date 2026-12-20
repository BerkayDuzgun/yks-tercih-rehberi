"use client";
import { Check, GitCompareArrows, MapPin, Plus } from "lucide-react";
import { OLASILIK, PUAN_YILI, SIRA_YILI, olasilik, puan, sayi, type Program, dolmadi } from "@/lib/data";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir } from "@/lib/store";

export function OlasilikRozeti({ program, sira }: { program: Program; sira: number | null }) {
  const o = olasilik(program, sira);
  if (!o) return null;
  return <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${OLASILIK[o].sinif}`}>{OLASILIK[o].ad}</span>;
}

/** Adayın sırası ortada; nokta programın son sırası. Sağa gittikçe daha rahat. */
function Mesafe({ program, sira }: { program: Program; sira: number }) {
  const o = olasilik(program, sira);
  if (o === "baraj") return <p className="mt-3 text-sm">Bu program yalnızca ilk {sayi(program.baraj)} sıradaki adaylara açık.</p>;
  if (!o || !program.sira) return null;
  const yer = Math.min(97, Math.max(3, ((program.sira / sira - 0.6) / 0.8) * 100));
  const fark = program.sira - sira;
  return (
    <div className="mt-3">
      <div className="relative h-2 rounded-full bg-cizgi" aria-hidden>
        <i className="absolute -top-1 left-1/2 h-4 w-0.5 bg-metin" />
        <i className={`absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-kart ${OLASILIK[o].dolgu}`} style={{ left: `${yer}%` }} />
      </div>
      <p className="mt-2 text-xs text-soluk">
        {fark === 0 ? "Son yerleşenle aynı sıradasın" : fark > 0 ? `Son yerleşenden ${sayi(fark)} sıra öndesin` : `Son yerleşenden ${sayi(-fark)} sıra geridesin`}
      </p>
    </div>
  );
}

export function ProgramKarti({ p, sira, listede, kiyasta, listeDolu, kiyasDolu, ac }: {
  p: Program; sira: number | null; listede: boolean; kiyasta: boolean; listeDolu: boolean; kiyasDolu: boolean; ac: () => void;
}) {
  return (
    <li className="flex flex-col rounded-2xl border border-cizgi bg-kart p-4">
      <button onClick={ac} className="flex-1 text-left" aria-label={`${p.ad}, ${p.uni} ayrıntıları`}>
        <span className="flex items-start justify-between gap-3">
          <span className="font-baslik text-base leading-snug font-bold">{p.ad}</span>
          <OlasilikRozeti program={p} sira={sira} />
        </span>
        <span className="mt-1 block text-sm">{p.uni}</span>
        <span className="mt-1 flex items-center gap-1 text-sm text-soluk"><MapPin size={14} className="shrink-0" />{p.sehir} · {p.tur} · {p.sure} yıl</span>
        <span className="mt-3 grid grid-cols-3 gap-2">
          <span><b className="block text-lg leading-tight">{sayi(p.sira)}</b><small className="text-xs text-soluk">{SIRA_YILI} sırası</small></span>
          <span><b className="block text-lg leading-tight">{puan(p.son.min)}</b><small className="text-xs text-soluk">{PUAN_YILI} taban</small></span>
          <span><b className="block text-lg leading-tight">{sayi(p.son.kont)}</b><small className="text-xs text-soluk">kontenjan</small></span>
        </span>
        {dolmadi(p.son) && <span className="mt-2 block text-xs font-semibold text-surpriz">{PUAN_YILI}'da kontenjan dolmadı ({sayi(p.son.yer)} / {sayi(p.son.kont)}); taban rekabetle oluşmadı</span>}
      </button>
      {sira && <Mesafe program={p} sira={sira} />}
      <div className="mt-3 flex gap-2">
        <button className={`flex-1 ${listede ? "btn bg-ana-zemin text-ana-metin" : "btn-ana"}`} aria-pressed={listede}
          disabled={!listede && listeDolu} title={!listede && listeDolu ? `Liste ${TERCIH_SINIRI} tercihle dolu` : undefined} onClick={() => listeDegistir(p)}>
          {listede ? <><Check size={18} />Listende</> : <><Plus size={18} />Listeye ekle</>}
        </button>
        <button className={`btn border px-3 ${kiyasta ? "border-mercan text-surpriz" : "border-cizgi"}`} aria-pressed={kiyasta}
          aria-label={kiyasta ? "Karşılaştırmadan çıkar" : "Karşılaştırmaya ekle"} disabled={!kiyasta && kiyasDolu}
          title={!kiyasta && kiyasDolu ? `En fazla ${KIYAS_SINIRI} program` : undefined} onClick={() => kiyasDegistir(p)}>
          <GitCompareArrows size={18} />
        </button>
      </div>
    </li>
  );
}
