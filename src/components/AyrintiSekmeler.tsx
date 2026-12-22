"use client";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, geride, kosullar, olasilik, programlar, puan, sade, sayi, type Program, yeniEtiketi, yenidenAcildi } from "@/lib/data";
import { yilda } from "@/lib/bicim";
import { SITE } from "@/lib/site";
import { bolumAdi, slug } from "@/lib/slug";
import { useSiralar } from "@/lib/store";
import { DurumAdi, seritSinifi } from "./AyrintiDurum";
import { TabanGrafigi } from "./AyrintiGrafik";

const SEKMELER = [["genel", "Genel"], ["gecmis", "Geçmiş yıllar"], ["kosul", "Koşullar"], ["benzer", "Benzerleri"]] as const;
type Sekme = (typeof SEKMELER)[number][0];

/** WAI-ARIA sekmeleri: ok tuşları, Home/End; seçim odakla birlikte değişir */
export function AyrintiSekmeler({ p, gec }: { p: Program; gec: (q: Program) => void }) {
  const [secili, setSecili] = useState<Sekme>("genel");
  const kok = useId(), dugmeler = useRef<(HTMLButtonElement | null)[]>([]);
  const tus = (e: KeyboardEvent, i: number) => {
    const n = SEKMELER.length;
    const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    setSecili(SEKMELER[j]![0]);
    dugmeler.current[j]?.focus();
  };
  return (
    <div className="mt-8">
      <div role="tablist" aria-label="Program bilgileri" className="relative flex overflow-x-auto border-b border-cizgi">
        {SEKMELER.map(([k, ad], i) => (
          <button key={k} ref={(el) => { dugmeler.current[i] = el; }} role="tab" id={`${kok}-${k}`} aria-controls={`${kok}-${k}-panel`}
            aria-selected={secili === k} tabIndex={secili === k ? 0 : -1} onClick={() => setSecili(k)} onKeyDown={(e) => tus(e, i)}
            className={`-mb-px min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold whitespace-nowrap sm:px-4 ${secili === k ? "border-vurgu text-metin" : "border-transparent text-soluk hover:text-metin"}`}>
            {ad}</button>))}
      </div>
      <div role="tabpanel" id={`${kok}-${secili}-panel`} aria-labelledby={`${kok}-${secili}`} tabIndex={0} className="pt-5">
        {secili === "genel" && <Genel p={p} />}
        {secili === "gecmis" && <Gecmis p={p} />}
        {secili === "kosul" && <Kosullar p={p} />}
        {secili === "benzer" && <Benzerleri p={p} gec={gec} />}
      </div>
    </div>
  );
}

function Genel({ p }: { p: Program }) {
  const bilgi: [string, string, boolean?][] = [["Üniversite", p.uni], ["Fakülte / MYO", p.fak], ["Şehir", p.sehir],
    ["Üniversite türü", p.tur], ["Puan türü", p.pt], ["ÖSYM kodu", p.kod, true], ["Öğretim süresi", `${p.sure} yıl (${PUAN_YILI} kılavuzu)`],
    ["Ücret durumu", p.ucret ?? "Program adında belirtilmemiş"], ["Öğretim dili", p.dil ?? "Program adında belirtilmemiş"],
    [`${PUAN_YILI} tavan puanı`, puan(p.son.max), true],
    [`Başarı sırası barajı (${PUAN_YILI} kılavuzu)`, p.baraj ? `İlk ${sayi(p.baraj)}` : "Yok", !!p.baraj]];
  return (
    <>
      <SiraOlcegi p={p} />
      <dl className="mt-6 grid border-t border-cizgi sm:grid-cols-2 sm:gap-x-6">
        {bilgi.map(([a, b, r]) => (
          <div key={a} className="border-b border-cizgi py-2.5">
            <dt className="ust">{a}</dt><dd className={`mt-0.5 font-medium ${r ? "rakam" : ""}`}>{b}</dd>
          </div>))}
      </dl>
      <p className="yazdirma mt-4 flex flex-wrap gap-2">
        <a className="btn-sade" href={`${SITE.base}/universite/${slug(p.uni)}/`}>Üniversitenin tüm programları</a>
        <a className="btn-sade" href={`${SITE.base}/bolum/${slug(bolumAdi(p.ad))}/`}>Bölümü tüm üniversitelerde gör</a>
        <a className="btn-sade" href={`${SITE.base}/il/${slug(p.sehir)}/`}>{p.sehir}: tüm programlar</a>
      </p>
    </>
  );
}

/** Adayın sırası ile programın son sırası aynı ölçekte; sola doğru daha iyi sıra */
function SiraOlcegi({ p }: { p: Program }) {
  const aday = useSiralar()[p.pt] ?? null;
  const o = olasilik(p, aday);
  if (!aday) return <p className="text-sm text-soluk">{p.pt} başarı sıranı arama ekranında girersen bu programın {SIRA_YILI} sırasıyla kıyaslanır.</p>;
  if (!p.sira) return <p className="text-sm text-soluk">Bu programın {SIRA_YILI} başarı sırası veride yok; senin sıranla (<span className="rakam text-metin">{sayi(aday)}</span>) kıyaslanamıyor.</p>;
  const ust = Math.max(aday, p.sira) * 1.25;
  const yer = (v: number, k = 3) => `${Math.min(100 - k, Math.max(k, (v / ust) * 100))}%`;
  const fark = p.sira - aday;
  return (
    <section aria-label="Sıra ölçeği">
      <h3 className="ust">Sıra ölçeği</h3>
      <div role="img" className="relative mt-8 mb-8 h-1 bg-cizgi"
        aria-label={`Senin sıran ${sayi(aday)}, ${SIRA_YILI}'te son yerleşenin sırası ${sayi(p.sira)}. Solda daha iyi sıra.`}>
        <span className="absolute bottom-2 -translate-x-1/2 text-center text-xs whitespace-nowrap" style={{ left: yer(aday, 14) }}>
          <span className="block text-soluk">Sen</span><b className="rakam">{sayi(aday)}</b></span>
        <i className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-metin" style={{ left: yer(aday) }} />
        <i className={`absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 ${o ? OLASILIK[o].dolgu : "bg-soluk"}`} style={{ left: yer(p.sira) }} />
        <span className="absolute top-3 -translate-x-1/2 text-center text-xs whitespace-nowrap" style={{ left: yer(p.sira, 14) }}>
          <b className="rakam">{sayi(p.sira)}</b><span className="block text-soluk">{SIRA_YILI} son</span></span>
      </div>
      <p className="text-sm">
        {fark === 0 ? "Son yerleşenle aynı sıradasın." : <>Son yerleşenden <b className="rakam">{sayi(Math.abs(fark))}</b> sıra {fark > 0 ? "öndesin" : "geridesin"}.</>}
        {" "}<span className="text-soluk">Güvenli: son sıra seninkinin en az 1,15 katı; Hedef: 0,95–1,15 katı; İddialı: daha az.</span>
      </p>
    </section>
  );
}

function Gecmis({ p }: { p: Program }) {
  return (
    <>
      <h3 className="ust">Taban puanı</h3>
      <TabanGrafigi yillar={p.yillar} />
      <p className="mt-2 text-sm font-medium">Puan ölçeği yıldan yıla değişir; sıra daha güvenilir kıyastır.</p>
      <div className="relative mt-6 overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <caption className="sr-only">Yıllara göre kontenjan, yerleşen, taban, tavan ve başarı sırası</caption>
          <thead><tr className="border-b border-metin [&>th]:py-2 [&>th]:pr-3 [&>th]:font-medium [&>th]:text-soluk">
            <th scope="col">Yıl</th><th scope="col" className="text-right">Kontenjan</th><th scope="col" className="text-right">Yerleşen</th>
            <th scope="col" className="text-right">Taban</th><th scope="col" className="text-right">Tavan</th><th scope="col" className="text-right">Sıra</th>
          </tr></thead>
          {[...p.yillar, ...(yenidenAcildi(p) && !p.yillar.some((y) => y.yil === SIRA_YILI) ? [SIRA_YILI] : [])]
            .sort((x, z) => (typeof z === "number" ? z : z.yil) - (typeof x === "number" ? x : x.yil)).map((y) => typeof y === "number" ? (
            <tbody key={y} className="border-b border-cizgi">
              <tr><th scope="row" className="rakam py-2 pr-3 font-semibold">{y}</th><td colSpan={5} className="py-2 text-xs font-semibold text-soluk">Program bu yıl açılmadı (ÖSYM yerleştirme sonuçlarında yok).</td></tr>
            </tbody>) : (
            <tbody key={y.yil} className="border-b border-cizgi">
              <tr className="rakam [&>td]:py-2 [&>td]:pr-3 [&>td]:text-right">
                <th scope="row" className="py-2 pr-3 font-semibold">{y.yil}</th>
                <td>{sayi(y.kont)}</td><td>{sayi(y.yer)}</td><td>{puan(y.min)}</td><td>{puan(y.max)}</td><td>{sayi(y.sira)}</td>
              </tr>
              {dolmadi(y) && <tr><td colSpan={6} className="pb-2 text-xs font-semibold text-surpriz">Kontenjan dolmadı: {sayi(y.kont)} kontenjana {sayi(y.yer)} yerleşen; taban {yilda(y.yil)} rekabetle oluşmadı.</td></tr>}
            </tbody>))}
        </table>
      </div>
      <p className="mt-2 text-xs text-soluk">
        Başarı sıraları tercih kılavuzlarından: {SIRA_YILI} sırası {PUAN_YILI} kılavuzundan, {SIRA_YILI - 1} sırası {SIRA_YILI} kılavuzundan. ÖSYM&apos;nin puan tablolarında sıra yok; {PUAN_YILI} sırası {PUAN_YILI + 1} kılavuzuyla gelecek.
        {p.yeni && <> {yeniEtiketi(p)}: bu program {PUAN_YILI} kılavuzunda yeni olarak işaretli; geçmiş yıl verisi sınırlı.</>}
      </p>
    </>
  );
}

function Kosullar({ p }: { p: Program }) {
  const [metin, setMetin] = useState<Record<string, string> | null>(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    let canli = true;
    if (p.kosul.length) kosullar().then((k) => canli && setMetin(k), () => canli && setHata(true));
    return () => { canli = false; };
  }, [p]);
  if (!p.kosul.length) return <p className="text-sm">Kılavuzda bu program için özel koşul veya açıklama yok.</p>;
  if (hata) return <p role="alert" className="border-l-2 border-vurgu pl-3 text-sm">Koşul metinleri yüklenemedi; koşul numaraları: <span className="rakam">{p.kosul.join(", ")}</span>.</p>;
  if (!metin) return <div className="h-24 animate-pulse bg-cizgi" />;
  return (
    <ol className="border-t border-cizgi">
      {p.kosul.map((k) => (
        <li key={k} className="border-b border-cizgi py-3 text-sm leading-relaxed">
          <span className="ust mb-1 block">Koşul <span className="rakam">{k}</span></span>
          {metin[k] ?? "Metni için ÖSYM kılavuzuna bak."}
        </li>))}
    </ol>
  );
}

/** Parantez içindeki etiketler (dil, burs, ücret, şube) atılmış, Türkçe harften bağımsız temel ad */
export const temelAd = (ad: string) => sade(ad.replace(/\s*\([^)]*\)/g, " ").replace(/\s+/g, " ").trim());
const ILK = 30;

function Benzerleri({ p, gec }: { p: Program; gec: (q: Program) => void }) {
  const [liste, setListe] = useState<Program[] | null>(null);
  const [hata, setHata] = useState(false);
  const [tumu, setTumu] = useState(false);
  const aday = useSiralar()[p.pt] ?? null;
  useEffect(() => {
    let canli = true;
    programlar(p.pt).then((l) => canli && setListe(l), () => canli && setHata(true));
    return () => { canli = false; };
  }, [p.pt]);
  const benzer = useMemo(() => {
    if (!liste) return null;
    const t = temelAd(p.ad);
    const grup = (q: Program) => (geride(q) ? 2 : q.sira ? 0 : 1);
    return liste.filter((q) => temelAd(q.ad) === t).sort((a, b) =>
      grup(a) - grup(b) || (a.sira ?? Infinity) - (b.sira ?? Infinity) || a.uni.localeCompare(b.uni, "tr"));
  }, [liste, p.ad]);
  if (hata) return <p role="alert" className="border-l-2 border-vurgu pl-3 text-sm">Program listesi yüklenemedi; sayfayı yenile.</p>;
  if (!benzer) return <div className="h-40 animate-pulse bg-cizgi" />;
  if (benzer.length < 2) return <p className="text-sm">Bu bölüm {p.pt} puan türünde başka bir programda yok.</p>;
  const gorunen = tumu ? benzer : benzer.slice(0, ILK);
  return (
    <>
      <p className="text-sm text-soluk">
        {p.pt} puan türünde aynı bölüm (dil, burs ve şube etiketleri yok sayılarak): <b className="rakam text-metin">{sayi(benzer.length)}</b> program,
        {" "}{SIRA_YILI} başarı sırasına göre. Sırası olmayan, kontenjanı dolmayan ve yeni açılanlar sonda.
      </p>
      <ol className="mt-3 border-t border-cizgi">
        {gorunen.map((q) => {
          const o = olasilik(q, aday), bu = q.kod === p.kod;
          const ic = <>
            <span className="min-w-0">
              <span className="block leading-snug font-semibold">{q.uni}</span>
              <span className="block text-xs text-soluk">{q.ad} · {q.sehir}{bu && <b className="ml-1 text-metin">· Şu an açık</b>}</span>
              <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
                {o && <DurumAdi o={o} />}
                {q.yeni ? <span className="font-semibold text-vurgu-metin">{yeniEtiketi(q)}</span>
                  : dolmadi(q.son) && <span className="font-semibold text-surpriz">Kontenjan dolmadı</span>}
              </span>
            </span>
            <span className="shrink-0 text-right text-xs text-soluk">
              <b className="rakam block text-sm text-metin">{sayi(q.sira)}</b>{SIRA_YILI} sıra
              <b className="rakam mt-1 block text-sm text-metin">{puan(q.son.min)}</b>{PUAN_YILI} taban
            </span>
          </>;
          const sinif = `flex w-full items-start justify-between gap-3 py-3 pr-1 pl-3 text-left ${seritSinifi(o)}`;
          return (
            <li key={q.kod} className="border-b border-cizgi">
              {bu ? <div aria-current="true" className={`${sinif} bg-marka-zemin`}>{ic}</div>
                : <button className={`${sinif} min-h-11 hover:bg-zemin`} onClick={() => gec(q)}>{ic}</button>}
            </li>);
        })}
      </ol>
      {!tumu && benzer.length > ILK && (
        <button className="btn-sade mt-4" onClick={() => setTumu(true)}>Tümünü göster (<span className="rakam">{sayi(benzer.length)}</span>)</button>)}
    </>
  );
}
