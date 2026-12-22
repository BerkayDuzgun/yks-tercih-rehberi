"use client";
import { OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Olasilik, type Program, yeniEtiketi } from "@/lib/data";
import { PuanKiyasi, PuanUyarisi } from "./PuanKiyasi";
import type { AdayPuani } from "@/lib/puanKiyas";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir } from "@/lib/store";
import { Sparkline } from "./Sparkline";
import { SITE } from "@/lib/site";
import { slug } from "@/lib/slug";

/** Durumun sol şerit rengi: kart ve tablo aynı dili konuşur (renk her zaman metin etiketiyle birlikte) */
export const SERIT: Record<Olasilik | "yok", string> = {
  guvenli: "border-l-guvenli", hedef: "border-l-hedef", surpriz: "border-l-surpriz", baraj: "border-l-soluk", yok: "border-l-cizgi",
};

/** Güvenli / Hedef / İddialı / Baraj dışı: renkli küçük kare + yazı; renk tek başına anlam taşımaz */
function OlasilikRozeti({ program, sira }: { program: Program; sira: number | null }) {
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
      {p.yeni && <span className="text-vurgu-metin">{yeniEtiketi(p)}</span>}
      {dol && <span className="text-surpriz">Kontenjan dolmadı</span>}
    </span>
  );
}

// Ölçek: program sırası / aday sırası oranı 0,6–1,4. Bölge sınırları data.ts olasilik() ile aynı (0,95 ve 1,15).
const ALT = 0.6, UST = 1.4;
const konum = (oran: number) => ((oran - ALT) / (UST - ALT)) * 100;
const HEDEF_SINIR = konum(0.95), GUVENLI_SINIR = konum(1.15);
const sinirla = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * Sıra konum ölçeği: soldan sağa İddialı / Hedef / Güvenli bölgeleri, ortadaki dik çizgi adayın sırası,
 * eşkenar dörtgen programın son yerleşen sırası. Sağa gittikçe daha rahat.
 */
function Mesafe({ program, sira }: { program: Program; sira: number }) {
  const o = olasilik(program, sira);
  if (o === "baraj") return <p className="text-sm text-soluk">Bu program yalnızca ilk <span className="rakam">{sayi(program.baraj)}</span> sıradaki adaylara açık.</p>;
  if (!o || !program.sira) return <p className="text-xs text-soluk">{SIRA_YILI} başarı sırası veride yok; senin sıranla kıyaslanamıyor.</p>;
  const oran = program.sira / sira, yer = sinirla(konum(oran), 2, 98), disarida = oran < ALT || oran > UST;
  const fark = program.sira - sira;
  const ozet = fark === 0 ? "Son yerleşenle aynı sıradasın"
    : `Son yerleşenden ${sayi(Math.abs(fark))} sıra ${fark > 0 ? "öndesin" : "geridesin"}`;
  const etiket = `Sıra konumu: senin sıran ${sayi(sira)}, programın ${SIRA_YILI} son yerleşen sırası ${sayi(program.sira)}. `
    + `${OLASILIK[o].ad} bölgesinde. ${ozet}.`;
  return (
    <div className="w-full max-w-sm">
      <div role="img" aria-label={etiket} className="relative pt-5 pb-5">
        {/* Adayın etiketi üstte, programınki altta: üst üste binmez */}
        <span className="absolute top-0 left-1/2 -translate-x-1/2 text-[11px] leading-4 font-semibold whitespace-nowrap">Sen <span className="rakam">{sayi(sira)}</span></span>
        <div className="relative flex h-6 overflow-hidden rounded-[2px] text-[10px] leading-6 font-semibold">
          <span className="bg-surpriz/12 pl-1 text-surpriz" style={{ width: `${HEDEF_SINIR}%` }}>İddialı</span>
          <span className="bg-hedef/12 text-center text-hedef" style={{ width: `${GUVENLI_SINIR - HEDEF_SINIR}%` }}>Hedef</span>
          <span className="flex-1 bg-guvenli/12 pr-1 text-right text-guvenli">Güvenli</span>
          <i className="absolute inset-x-0 bottom-0 h-[3px] bg-metin" />
        </div>
        <i className="absolute top-4 left-1/2 h-8 w-[3px] -translate-x-1/2 bg-metin" />
        <i className={`absolute top-[calc(1.25rem+0.75rem)] size-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 ring-2 ring-kart ${OLASILIK[o].dolgu}`} style={{ left: `${yer}%` }} />
        <span className={`absolute bottom-0 -translate-x-1/2 text-[11px] leading-4 whitespace-nowrap ${OLASILIK[o].sinif}`} style={{ left: `${sinirla(yer, 16, 84)}%` }}>
          {disarida ? (oran < ALT ? "◂ " : "") : ""}{SIRA_YILI} son <span className="rakam">{sayi(program.sira)}</span>{disarida && oran > UST ? " ▸" : ""}
        </span>
      </div>
      <p aria-hidden className="mt-1 text-xs text-soluk">
        {fark === 0 ? ozet
          : <>Son yerleşenden <span className="rakam text-metin">{sayi(Math.abs(fark))}</span> sıra {fark > 0 ? "öndesin" : "geridesin"}</>}
      </p>
    </div>
  );
}

function Deger({ d, ad }: { d: string; ad: string }) {
  return <span className="md:text-right"><b className="rakam block text-base font-semibold md:text-lg">{d}</b><small className="text-xs text-soluk">{ad}</small></span>;
}

/**
 * Sonuç listesinde tek satır: sol durum şeridi + çizgiyle ayrılır, kutu ve gölge yok.
 * Yalnızca başlık bir düğmedir; ::after katmanı satırın tamamını tıklanır yapar. Böylece sıra, taban,
 * kontenjan ve durum ekran okuyucuda düz metin olarak okunur (düğme içindeki içerik okunmaz).
 */
export function ProgramKarti({ p, sira, aday = null, listede, kiyasta, listeDolu, kiyasDolu, ac }: {
  p: Program; sira: number | null; /** Hesaptan gelen kesin yerleştirme puanı (aynı yılın tabanıyla kıyas) */ aday?: AdayPuani | null; listede: boolean; kiyasta: boolean; listeDolu: boolean; kiyasDolu: boolean; ac: () => void;
}) {
  const dol = !p.yeni && dolmadi(p.son);
  const o = olasilik(p, sira);
  return (
    <li className={`group relative cursor-pointer border-b border-l-4 border-cizgi py-5 pl-3 md:pl-5 ${SERIT[o ?? "yok"]}`}>
      <div className="grid w-full gap-x-8 gap-y-3 text-left md:grid-cols-[minmax(0,1fr)_auto]">
        <span className="min-w-0">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <button type="button" onClick={ac} aria-label={`${p.ad}, ${p.uni} ayrıntıları`}
              className="-my-2.5 inline-flex min-h-11 min-w-11 items-center text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-[var(--odak)]">
              <span className="text-[17px] leading-snug font-bold decoration-vurgu decoration-2 underline-offset-4 group-hover:underline">{p.ad}</span>
            </button>
            <OlasilikRozeti program={p} sira={sira} />
            <PuanUyarisi p={p} sira={sira} aday={aday} />
          </span>
          <span className="mt-1 block text-sm">{p.uni}</span>
          <span className="mt-0.5 block text-sm text-soluk"><a href={`${SITE.base}/il/${slug(p.sehir)}/`} onClick={(e) => e.stopPropagation()} className="relative z-10 -my-3 inline-flex min-h-11 min-w-11 items-center underline decoration-cizgi-alan underline-offset-4 hover:decoration-metin">{p.sehir}</a> · {p.tur} · {p.sure} yıl · <span className="rakam">{p.kod}</span></span>
          <Etiketler p={p} />
          <PuanKiyasi p={p} aday={aday} />
          {dol && <span className="mt-1 block text-xs text-soluk">{PUAN_YILI}&apos;da <span className="rakam">{sayi(p.son.kont)}</span> kontenjana <span className="rakam">{sayi(p.son.yer)}</span> kişi yerleşti; taban rekabetle oluşmadı.</span>}
        </span>
        <span className="grid content-start gap-3 md:w-[19rem]">
          <span className="grid grid-cols-3 gap-4">
            <Deger d={sayi(p.sira)} ad={`${SIRA_YILI} sırası`} />
            <Deger d={puan(p.son.min)} ad={`${PUAN_YILI} taban`} />
            <Deger d={sayi(p.son.kont)} ad="kontenjan" />
          </span>
          <Sparkline p={p} className="md:justify-self-end" />
        </span>
      </div>
      {/* Ölçek tıklamayı satır katmanına geçirir; eylem düğmeleri katmanın üstünde */}
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        {sira ? <div className="pointer-events-none w-full max-w-sm"><Mesafe program={p} sira={sira} /></div> : <span />}
        <div className="relative z-10 flex w-full gap-2 sm:w-auto">
          <button className={`flex-1 sm:flex-none ${listede ? "btn-sade border-metin" : "btn-ana"}`} aria-pressed={listede}
            disabled={!listede && listeDolu} title={!listede && listeDolu ? `Liste ${TERCIH_SINIRI} tercihle dolu` : undefined} onClick={() => listeDegistir(p)}>
            {listede ? "Listende" : "Listeye ekle"}
          </button>
          <button className={`btn-sade flex-1 sm:flex-none ${kiyasta ? "border-vurgu text-vurgu-metin" : ""}`} aria-pressed={kiyasta}
            aria-label={kiyasta ? "Karşılaştırmadan çıkar" : "Karşılaştırmaya ekle"} disabled={!kiyasta && kiyasDolu}
            title={!kiyasta && kiyasDolu ? `En fazla ${KIYAS_SINIRI} program` : undefined} onClick={() => kiyasDegistir(p)}>
            {kiyasta ? "Karşılaştırmada" : "Karşılaştır"}
          </button>
        </div>
      </div>
    </li>
  );
}
