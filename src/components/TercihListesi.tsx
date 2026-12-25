"use client";
import { ArrowDown, ArrowUp, Check, Copy, Link2, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Olasilik, type Program, yeniEtiketi } from "@/lib/data";
import { dengeAnalizi } from "@/lib/denge";
import { TERCIH_SINIRI, listeDegistir, tasi, useBozuk, useListe, useSiralar, yaz } from "@/lib/store";
import type { Kayit } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";
import { KOK, SITE } from "@/lib/site";
import { ayrintiAc } from "@/lib/ayrintiUrl";
import { DurumAdi, seritSinifi } from "./AyrintiDurum";
import { TercihYazdirma } from "./YazdirmaBasligi";
import { PaylasilanListe } from "./PaylasilanListe";
import { PAYLASIM_PARAMETRESI, listeKodla } from "@/lib/paylasim";

const TURLER: Olasilik[] = ["surpriz", "hedef", "guvenli", "baraj"];

function Etiketler({ p, sira }: { p: Program; sira: number | null }) {
  const o = olasilik(p, sira);
  // Renkler kart ve ayrıntıyla aynı: yeni açılan vurgu, kontenjan dolmadı turuncu
  const ek = p.yeni ? { t: yeniEtiketi(p)!, c: "text-vurgu-metin" } : dolmadi(p.son) ? { t: "Kontenjan dolmadı", c: "text-surpriz" } : null;
  if (!o && !p.baraj && !ek) return null;
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      {o && <DurumAdi o={o} />}
      {p.baraj ? <span className="text-soluk">Baraj: ilk <span className="rakam text-metin">{sayi(p.baraj)}</span></span> : null}
      {ek && <span className={`font-semibold ${ek.c}`}>{ek.t}</span>}
    </p>
  );
}

export function TercihListesi() {
  const liste = useListe(), siralar = useSiralar(), bozuk = useBozuk("liste");
  const sira = (k: Kayit) => siralar[k.pt] ?? null;
  const { harita, hata } = useKayitlar(liste);
  const [durum, setDurum] = useState("");
  const [kopyalandi, setKopyalandi] = useState(false);
  const [baglantiKopya, setBaglantiKopya] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(zaman.current), []);

  const dagilim: Record<Olasilik, number> = { surpriz: 0, hedef: 0, guvenli: 0, baraj: 0 };
  for (const k of liste) { const p = harita?.get(k.kod), o = p && olasilik(p, sira(k)); if (o) dagilim[o]++; }
  const bilinen = dagilim.surpriz + dagilim.hedef + dagilim.guvenli + dagilim.baraj;
  // 1-2 tercihte denge yorumu anlamsız: yalnız kesin baraj notu kalır
  const azListe = liste.length < 3;
  const notlar = (harita ? dengeAnalizi(liste.map((k, i) => ({ no: i + 1, pt: k.pt, p: harita.get(k.kod), aday: sira(k) }))) : []).filter((n) => !azListe || n.kod === "baraj");

  // Bağlantı yalnızca program kodlarını ve sırasını taşır (lib/paylasim.ts); başarı sırası ya da puan eklenmez
  const baglanti = `${KOK}/tercihlerim/?${PAYLASIM_PARAMETRESI}=${listeKodla(liste)}`;
  // Paylaşılan metin tek başına anlaşılmalı (veli siteyi açmadan okur): adayın sırası, durum etiketi, üniversite türü ve site adresi
  const ptler = [...new Set(liste.map((k) => k.pt))];
  const metin = ["YKS tercih taslağım",
    ...ptler.map((pt) => `${pt} başarı sıram: ${siralar[pt] ? sayi(siralar[pt]) : "yazılmadı"}`), "",
    ...liste.map((k, i) => {
      const p = harita?.get(k.kod), o = p && olasilik(p, sira(k));
      return p ? `${i + 1}. ${p.kod} ${p.ad} – ${p.uni} (${p.sehir}, ${p.tur}) · ${SIRA_YILI} son sırası ${sayi(p.sira)}${o ? ` · ${OLASILIK[o].ad}` : ""}` : `${i + 1}. ${k.kod}`;
    }), "",
    `Güvenli, Hedef ve İddialı etiketleri ${SIRA_YILI} başarı sıralarına göredir; garanti değildir. Resmî tercihler yalnızca ÖSYM Aday İşlemleri Sistemi (AİS) üzerinden yapılır.`,
    `Listeyi sitede aç: ${baglanti}`,
    `${SITE.name}: ${KOK}/`].join("\n");
  // Taşıma/silme sonrası odağı kaybetme ve değişikliği ekran okuyucuya duyur
  const odakla = (etiket: string) => requestAnimationFrame(() =>
    (document.querySelector<HTMLElement>(`[aria-label="${etiket}"]:not(:disabled)`) ?? document.querySelector<HTMLElement>("main h1"))?.focus());
  const ad = (k: Kayit) => harita?.get(k.kod)?.ad ?? `${k.kod} kodlu program`;
  const tasiDuyur = (k: Kayit, i: number, yon: -1 | 1) => {
    const j = i + yon;
    tasi(i, yon);
    setDurum(`${ad(k)} ${j + 1}. sıraya taşındı.`);
    if (j === 0) odakla(`1. tercihi aşağı taşı`);
    else if (j === liste.length - 1) odakla(`${j + 1}. tercihi yukarı taşı`);
  };
  const sil = (k: Kayit, i: number) => {
    listeDegistir(k);
    setDurum(`${ad(k)} listeden çıkarıldı.`);
    odakla(`${Math.min(i + 1, liste.length - 1)}. tercihi sil`);
  };
  const kopyala = async () => {
    try {
      await navigator.clipboard.writeText(metin);
      setDurum("Liste kopyalandı.");
      setKopyalandi(true);
      clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setKopyalandi(false), 2000);
    } catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };

  const baglantiPaylas = async () => {
    // Paylaşım menüsü yalnız dokunmatik cihazda: masaüstünde sistem penceresi geri bildirimsiz kalıyordu, orada bağlantı kopyalanır
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      try { await navigator.share({ title: "YKS tercih taslağım", url: baglanti }); setDurum("Liste bağlantısı paylaşıldı."); return; }
      catch (e) { if ((e as Error).name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(baglanti);
      setDurum("Liste bağlantısı kopyalandı. Açan kişi listeni görür; kendi listesine aktarıp aktarmamayı kendisi seçer.");
      setBaglantiKopya(true);
      clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setBaglantiKopya(false), 2000);
    } catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };
  const paylasilan = <PaylasilanListe onDurum={setDurum} />;

  if (!liste.length) return (
    <>
    {paylasilan}
    <div className="mt-6 border-t border-cizgi pt-6">
      {bozuk && <p role="status" className="mt-4 border-l-2 border-vurgu pl-3 text-sm">Bu cihazdaki kayıtlı listenin bir kısmı okunamadı (eski sürümden ya da bozulmuş). Okunabilen tercihler korundu; eksik varsa yeniden ekle.</p>}
      <h2 className="text-lg font-bold">Listen henüz boş</h2>
      <p className="mt-2 mb-5 max-w-prose text-soluk">Program satırlarındaki “Listeye ekle” düğmesiyle en fazla <span className="rakam">{TERCIH_SINIRI}</span> tercih ekleyebilirsin. Listen yalnızca bu cihazda saklanır.</p>
      <Link className="btn-ana" href="/">Program ara</Link>
    </div>
    </>);

  return (
    <>
      {paylasilan}
      <div className="yazdirma">
        {bozuk && <p role="status" className="mt-4 border-l-2 border-vurgu pl-3 text-sm">Bu cihazdaki kayıtlı listenin bir kısmı okunamadı (eski sürümden ya da bozulmuş). Okunabilen tercihler korundu; eksik varsa yeniden ekle.</p>}
        <p className="mt-2 text-soluk"><span className="rakam text-metin">{liste.length}/{TERCIH_SINIRI}</span> tercih. En çok istediğin program en üstte dursun.</p>

        {bilinen > 0 && <div className="mt-6">
          <div className="flex h-2 gap-px" aria-hidden>
            {TURLER.map((o) => dagilim[o] > 0 && <i key={o} className={OLASILIK[o].dolgu} style={{ flex: dagilim[o] }} />)}</div>
          <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {TURLER.filter((o) => o !== "baraj" || dagilim.baraj > 0).map((o) =>
              <span key={o}><b className="rakam">{dagilim[o]}</b> <span className={OLASILIK[o].sinif}>{OLASILIK[o].ad}</span></span>)}
            {liste.length > bilinen && <span className="text-soluk"><span className="rakam">{liste.length - bilinen}</span> programda değerlendirme yok</span>}</p>
        </div>}


        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button className="btn-ana" onClick={() => window.print()}><Printer size={18} aria-hidden />PDF / Yazdır</button>
          <button className="btn-sade max-sm:gap-1.5 max-sm:px-2" onClick={baglantiPaylas}>{baglantiKopya ? <><Check size={18} aria-hidden />Bağlantı kopyalandı</> : <><Link2 size={18} aria-hidden />Bağlantıyı paylaş</>}</button>
          <a className="btn-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer">WhatsApp<span className="sr-only"> (yeni sekmede açılır)</span></a>
          <button className="btn-sade" onClick={kopyala}>{kopyalandi ? <><Check size={18} aria-hidden />Kopyalandı</> : <><Copy size={18} aria-hidden />Kopyala</>}</button>
        </div>
        <p aria-live="polite" className="mt-2 min-h-5 text-sm text-soluk">{durum}</p>
        {hata && <p role="alert" className="mb-3 border-l-2 border-vurgu pl-3">Program bilgileri yüklenemedi; sayfayı yenile. Listen silinmedi.</p>}

        <ol className="border-t border-metin">
          {liste.map((k, i) => {
            const p = harita?.get(k.kod);
            // Durum dili her yerde aynı: ince sol şerit + etiket metni (Etiketler içinde)
            return (
              <li key={k.kod} className={`grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 border-b border-cizgi py-4 pl-2 sm:grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:items-start ${seritSinifi(p && olasilik(p, sira(k)))}`}>
                <span className="rakam pt-px text-lg leading-snug font-bold">{i + 1}</span>
                <div className="min-w-0">{p ? <>
                  <p className="leading-snug font-bold"><button className="-my-3 block w-full py-3 text-left underline-offset-4 hover:underline" onClick={() => ayrintiAc(k.kod)}
                    aria-label={`${p.ad}, ${p.uni}: ayrıntıları aç`}>{p.ad}</button></p>
                  <p className="text-sm">{p.uni} <span className="text-soluk">· {p.sehir}</span></p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-soluk">
                    <span className="rakam">{p.kod}</span>
                    <span>{SIRA_YILI} sırası <span className="rakam text-metin">{sayi(p.sira)}</span></span>
                    <span>{PUAN_YILI} taban <span className="rakam text-metin">{puan(p.son.min)}</span></span>
                  </p>
                  <Etiketler p={p} sira={sira(k)} /></>
                  : harita ? <p data-eksik><span className="rakam">{k.kod}</span> kodlu program güncel {PUAN_YILI} verisinde yok: kapanmış ya da kodu değişmiş olabilir. Satırı silip programı aramadan yeniden ekleyebilirsin.</p> : hata ? <p><span className="rakam">{k.kod}</span> kodlu programın bilgisi yüklenemedi.</p> : <div className="h-14 animate-pulse rounded-kose bg-cizgi" />}</div>
                <div className="col-start-2 mt-3 flex justify-end gap-1 sm:col-start-3 sm:mt-0">
                  <button className="btn-sade border-cizgi px-0 enabled:hover:border-metin" disabled={i === 0} onClick={() => tasiDuyur(k, i, -1)} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={18} aria-hidden /></button>
                  <button className="btn-sade border-cizgi px-0 enabled:hover:border-metin" disabled={i === liste.length - 1} onClick={() => tasiDuyur(k, i, 1)} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={18} aria-hidden /></button>
                  <button className="btn-sade border-cizgi px-0 hover:border-metin" onClick={() => sil(k, i)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={18} aria-hidden /></button>
                </div>
              </li>);
          })}
        </ol>
        {harita && <section aria-labelledby="denge-baslik" className="mt-6 border-y border-cizgi py-4">
          <h2 id="denge-baslik" className="ust">Listenin dengesi</h2>
          {notlar.length ? <ul className="mt-3 grid gap-4">
            {notlar.map((n) => (
              <li key={n.kod + (n.puanTuru ?? "")} className={`border-l-2 pl-3 ${n.derece === "uyari" ? "border-vurgu" : "border-cizgi-alan"}`}>
                <p className="leading-snug font-semibold">{n.baslik}</p>
                <p className="mt-1 max-w-prose text-sm text-soluk">{n.metin}{n.puanTuru && <> <Link className="inline-flex min-h-11 items-center font-medium text-metin underline decoration-vurgu decoration-2 underline-offset-4" href={`/?pt=${encodeURIComponent(n.puanTuru)}`}>{n.puanTuru} sıranı gir</Link></>}</p>
              </li>))}
          </ul> : !azListe && <p className="mt-2 max-w-prose text-sm">Belirgin bir denge sorunu görünmüyor. Yine de her satıra gerçekten gitmek isteyeceğin bir program yaz.</p>}
          {azListe && <p className="mt-2 max-w-prose text-sm" data-az-liste>Denge yorumu için en az 3 tercih ekle.</p>}
        </section>}
        {/* Geri dönüşü olmayan eylem listenin altında, eylem düğmelerinden ayrı */}
        <button className="btn mt-4 px-0 font-medium text-vurgu-metin underline-offset-4 hover:underline" onClick={() => window.confirm("Listedeki tüm tercihler silinsin mi?") && yaz("liste", [])}><Trash2 size={18} aria-hidden />Listeyi sil</button>
        <p className="mt-2 text-sm text-soluk">Bu bir taslaktır. Resmî tercihini yalnızca ÖSYM Aday İşlemleri Sistemi üzerinden yapabilirsin.</p>
      </div>
      <TercihYazdirma liste={liste} harita={harita} siralar={siralar} />
    </>
  );
}
