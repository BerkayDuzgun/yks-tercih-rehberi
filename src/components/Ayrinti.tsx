"use client";
import { ArrowLeftRight, Check, Plus, Share2 } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Olasilik, type Program, yeniEtiketi } from "@/lib/data";
import { ayrintiAdresi } from "@/lib/ayrintiUrl";
import { SITE } from "@/lib/site";
import { KIYAS_SINIRI, TERCIH_SINIRI, kiyasDegistir, listeDegistir, siraYaz, useKiyas, useListe, usePuanlar, useSiralar } from "@/lib/store";
import { gecerliPuan } from "@/lib/puanKiyas";
import { PuanKiyasi, PuanUyarisi } from "./PuanKiyasi";
import { seritSinifi } from "./AyrintiDurum";
import { AyrintiSekmeler } from "./AyrintiSekmeler";
import { Pencere } from "./Pencere";

export const GENEL_KONTENJAN_NOTU = "Veriler yalnızca genel kontenjana aittir (okul birincisi, 34 yaş üstü kadın, şehit yakını ve gazi kontenjanları dahil değil).";
export const AYRINTI_BASLIGI = "Program ayrıntısı";

/**
 * Adres çubuğuna bağlı olmadan açılan ayrıntı (geriye dönük uyumluluk).
 * Tercih edilen yol: ayrintiAc(p.kod) — pencereyi AyrintiKatmani açar, bağlantı paylaşılabilir olur.
 */
export function Ayrinti({ p, kapat }: { p: Program; kapat: () => void }) {
  const [acik, setAcik] = useState(p);
  const baslikId = useId();
  const ilk = useRef(true);
  useEffect(() => {
    if (ilk.current) { ilk.current = false; return; }
    ayrintiOdakla(baslikId);
  }, [acik, baslikId]);
  return (
    <Pencere tur="sayfa" baslik={AYRINTI_BASLIGI} kapat={kapat} etiketId={baslikId}>
      <AyrintiIcerik key={acik.kod} p={acik} baslikId={baslikId} gec={setAcik} />
    </Pencere>
  );
}

/** Başka programa geçince içerik başa kayar, odak yeni başlığa gelir */
export function ayrintiOdakla(baslikId: string) {
  const h = document.getElementById(baslikId);
  h?.closest("[data-kaydir]")?.scrollTo({ top: 0 });
  h?.focus({ preventScroll: true });
}

const DURUM_METNI: Record<Olasilik, (p: Program, aday: number) => string> = {
  guvenli: () => `${SIRA_YILI}'te son yerleşenin sırası seninkinden belirgin biçimde geride.`,
  hedef: () => `${SIRA_YILI}'te son yerleşenin sırası seninkine yakın; tutabilir de tutmayabilir de.`,
  surpriz: () => `${SIRA_YILI}'te son yerleşen senden önde; denemek için yazılır, güvenceye alınmaz.`,
  baraj: (p) => `Bu program yalnızca ilk ${sayi(p.baraj)} sıradaki adayları alıyor; mevcut sıranla yerleşemezsin.`,
};

function Durum({ p }: { p: Program }) {
  const aday = useSiralar()[p.pt] ?? null, puanim = gecerliPuan(usePuanlar()[p.pt], aday);
  const o = olasilik(p, aday);
  return (
    <div className={`mt-5 py-1 pl-3 ${seritSinifi(o ?? null)} ${o ? "" : "border-l-cizgi-alan!"}`}>
      {o ? <>
        <p className="flex flex-wrap items-baseline gap-x-3"><span className={`font-bold ${OLASILIK[o].sinif}`}>{OLASILIK[o].ad}</span><PuanUyarisi p={p} sira={aday} aday={puanim} /></p>
        <p className="text-sm">{DURUM_METNI[o](p, aday!)} <span className="text-soluk">Senin {p.pt} sıran <span className="rakam text-metin">{sayi(aday)}</span>.</span></p>
        <PuanKiyasi p={p} aday={puanim} className="mt-1 block text-sm" />
      </> : <p className="text-sm text-soluk">
        {aday ? <>Bu programın {SIRA_YILI} başarı sırası veride yok; Güvenli / Hedef / İddialı ayrımı yapılamıyor.</>
          : <>{p.pt} başarı sıranı yazarsan bu program için Güvenli / Hedef / İddialı durumu burada görünür.</>}
      </p>}
      {!aday && <SiraGir pt={p.pt} />}
    </div>
  );
}

/** Ayrıntıya dışarıdan (üniversite/bölüm sayfası, paylaşılan bağlantı) gelen, sırasını henüz yazmamış aday için */
function SiraGir({ pt }: { pt: Program["pt"] }) {
  const [s, setS] = useState("");
  const id = useId();
  const n = Number(s.replace(/\D/g, ""));
  return (
    <form className="mt-2 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (n > 0) siraYaz(pt, n); }}>
      <label htmlFor={id} className="w-full text-sm font-semibold">{pt} başarı sıran</label>
      <input id={id} className="alan rakam w-40" inputMode="numeric" enterKeyHint="done" autoComplete="off" placeholder="Örn. 85.000"
        value={s} onChange={(e) => { const r = e.target.value.replace(/\D/g, "").slice(0, 7); setS(r ? Number(r).toLocaleString("tr-TR") : ""); }} />
      <button className="btn-sade" disabled={!n}>Durumu göster</button>
    </form>
  );
}

function Kutucuk({ ad, deger }: { ad: string; deger: string }) {
  return (
    <div className="border-t-2 border-metin pt-2">
      <dt className="text-xs text-soluk">{ad}</dt>
      <dd className="rakam mt-1 text-2xl font-bold md:text-3xl">{deger}</dd>
    </div>
  );
}

function Eylemler({ p }: { p: Program }) {
  const liste = useListe(), kiyas = useKiyas();
  const listede = liste.some((k) => k.kod === p.kod), kiyasta = kiyas.some((k) => k.kod === p.kod);
  const [durum, setDurum] = useState("");
  const [kopyalandi, setKopyalandi] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(zaman.current), []);
  const adres = () => ayrintiAdresi(p.kod, SITE.base);
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(adres());
      setKopyalandi(true); setDurum("Bağlantı kopyalandı.");
      clearTimeout(zaman.current);
      zaman.current = setTimeout(() => { setKopyalandi(false); setDurum(""); }, 2000);
    } catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };
  const paylas = async () => {
    if (!navigator.share) return kopyala();
    try { await navigator.share({ title: `${p.ad} – ${p.uni}`, text: `${p.ad} – ${p.uni} (${p.sehir})`, url: adres() }); }
    catch (e) { if ((e as Error)?.name !== "AbortError") kopyala(); }
  };
  const liste1 = () => {
    if (!listeDegistir(p)) return setDurum(`Listen dolu: en fazla ${TERCIH_SINIRI} tercih ekleyebilirsin.`);
    setDurum(listede ? "Listeden çıkarıldı." : `Listeye eklendi (${liste.length + 1}/${TERCIH_SINIRI}).`);
  };
  const kiyas1 = () => {
    if (!kiyasDegistir(p)) return setDurum(`Karşılaştırmada en fazla ${KIYAS_SINIRI} program olabilir.`);
    setDurum(kiyasta ? "Karşılaştırmadan çıkarıldı." : "Karşılaştırmaya eklendi.");
  };
  return (
    <>
      <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button className="btn-ana col-span-2 min-h-12 text-base sm:col-span-1" aria-pressed={listede} onClick={liste1}>
          {listede ? <><Check size={18} aria-hidden />Listende</> : <><Plus size={18} aria-hidden />Listeye ekle</>}</button>
        <button className="btn-sade col-span-2 sm:col-span-1" aria-pressed={kiyasta} onClick={kiyas1}>
          <ArrowLeftRight size={18} aria-hidden />{kiyasta ? "Karşılaştırmada" : "Karşılaştırmaya ekle"}</button>
        {/* Paylaş: paylaşım menüsü yoksa bağlantıyı kopyalar (tek düğme, telefonda satır bölünmez) */}
        <button className="btn-sade col-span-2 sm:col-span-1" onClick={paylas}>
          {kopyalandi ? <><Check size={18} aria-hidden />Bağlantı kopyalandı</> : <><Share2 size={18} aria-hidden />Paylaş</>}</button>
      </div>
      <p aria-live="polite" className="mt-2 min-h-5 text-sm text-soluk">{durum}</p>
    </>
  );
}

/** Ayrıntının içeriği: başlık + künye, durum, 4 istatistik, eylemler, sekmeler */
export function AyrintiIcerik({ p, baslikId, gec }: { p: Program; baslikId: string; gec: (q: Program) => void }) {
  const dol = !p.yeni && dolmadi(p.son);
  return (
    <article>
      <p className="ust">{p.uni}</p>
      <h2 id={baslikId} tabIndex={-1} className="mt-1 text-2xl leading-tight font-extrabold md:text-3xl">{p.ad}</h2>
      <p className="mt-2 text-sm text-soluk">
        {p.fak} · {p.sehir} · {p.tur} · {p.pt} · ÖSYM kodu <span className="rakam text-metin">{p.kod}</span>
      </p>
      {(p.baraj || p.yeni || dol) && (
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
          {p.baraj && <span className="text-soluk">Baraj ({PUAN_YILI} kılavuzu): ilk <span className="rakam text-metin">{sayi(p.baraj)}</span></span>}
          {p.yeni && <span className="text-vurgu-metin">{yeniEtiketi(p)}</span>}
          {dol && <span className="text-surpriz">Kontenjan dolmadı</span>}
        </p>)}
      <Durum p={p} />
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
        <Kutucuk ad={`${p.son.yil} taban puanı`} deger={puan(p.son.min)} />
        <Kutucuk ad={`${SIRA_YILI} başarı sırası`} deger={sayi(p.sira)} />
        <Kutucuk ad={`${p.son.yil} kontenjan`} deger={sayi(p.son.kont)} />
        <Kutucuk ad={`${p.son.yil} yerleşen`} deger={sayi(p.son.yer)} />
      </dl>
      <Eylemler p={p} />
      <p className="mt-1 text-xs text-soluk">{GENEL_KONTENJAN_NOTU}</p>
      <AyrintiSekmeler p={p} gec={gec} />
    </article>
  );
}
