"use client";
import { ArrowDown, ArrowUp, Copy, MessageCircle, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { OLASILIK, PUAN_YILI, SIRA_YILI, olasilik, puan, sayi, type Olasilik } from "@/lib/data";
import { TERCIH_SINIRI, listeDegistir, tasi, useListe, useSiralar, yaz } from "@/lib/store";
import type { Kayit } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";
import { OlasilikRozeti } from "./ProgramKarti";

const TURLER: Olasilik[] = ["surpriz", "hedef", "guvenli", "baraj"];

export function TercihListesi() {
  const liste = useListe(), siralar = useSiralar();
  const sira = (k: Kayit) => siralar[k.pt] ?? null;
  const eksik = [...new Set(liste.filter((k) => !sira(k)).map((k) => k.pt))];
  const { harita, hata } = useKayitlar(liste);
  const [durum, setDurum] = useState("");
  const dagilim: Record<Olasilik, number> = { surpriz: 0, hedef: 0, guvenli: 0, baraj: 0 };
  for (const k of liste) { const p = harita?.get(k.kod), o = p && olasilik(p, sira(k)); if (o) dagilim[o]++; }
  const bilinen = dagilim.surpriz + dagilim.hedef + dagilim.guvenli + dagilim.baraj;
  const metin = ["YKS tercih taslağım", ...liste.map((k, i) => {
    const p = harita?.get(k.kod);
    return p ? `${i + 1}. ${p.kod} ${p.ad} – ${p.uni} (${p.sehir}) · ${SIRA_YILI} sırası ${sayi(p.sira)}` : `${i + 1}. ${k.kod}`;
  }), "Resmî tercihler yalnızca ÖSYM AİS üzerinden yapılır."].join("\n");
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
    try { await navigator.clipboard.writeText(metin); setDurum("Liste kopyalandı."); }
    catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };

  if (!liste.length) return (
    <div className="mt-6 rounded-2xl border border-cizgi bg-kart p-6"><h2 className="text-lg font-bold">Listen henüz boş</h2>
      <p className="my-3 text-soluk">Program kartlarındaki “Listeye ekle” düğmesiyle en fazla {TERCIH_SINIRI} tercih ekleyebilirsin. Listen bu cihazda saklanır.</p>
      <Link className="btn-ana" href="/">Program ara</Link></div>);
  return (
    <>
      <p className="mt-1 text-soluk">{liste.length} / {TERCIH_SINIRI} tercih. En çok istediğin programı en üste koy.</p>
      {bilinen > 0 && <div className="mt-5">
        <div className="flex h-4 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {TURLER.map((o) => dagilim[o] > 0 && <i key={o} className={OLASILIK[o].dolgu} style={{ flex: dagilim[o] }} />)}</div>
        <p className="mt-2 flex flex-wrap gap-x-4 text-sm">{TURLER.filter((o) => o !== "baraj" || dagilim.baraj > 0).map((o) => <span key={o}><b>{dagilim[o]}</b> {OLASILIK[o].ad}</span>)}
          {liste.length > bilinen && <span className="text-soluk">{liste.length - bilinen} programın sırası bilinmiyor</span>}</p></div>}
      {eksik.length > 0 && <p className="mt-4 rounded-xl bg-ana-zemin p-3 text-sm">Dağılımı görmek için arama ekranında {eksik.join(", ")} başarı sıralamanı gir.</p>}
      <div className="yazdirma mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button className="btn-ana" onClick={() => window.print()}><Printer size={18} />PDF / Yazdır</button>
        <a className="btn-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp<span className="sr-only"> (yeni sekmede açılır)</span></a>
        <button className="btn-sade" onClick={kopyala}><Copy size={18} />Kopyala</button>
        <button className="btn-sade" onClick={() => window.confirm("Listedeki tüm tercihler silinsin mi?") && yaz("liste", [])}><Trash2 size={18} />Listeyi sil</button>
      </div>
      <p aria-live="polite" className="yazdirma mt-2 min-h-5 text-sm text-guvenli">{durum}</p>
      {hata && <p role="alert" className="mb-3">Program bilgileri yüklenemedi; sayfayı yenile. Listen silinmedi.</p>}
      <ol className="grid gap-2">
        {liste.map((k, i) => {
          const p = harita?.get(k.kod);
          return (
            <li key={k.kod} className="rounded-2xl border border-cizgi bg-kart p-3 sm:flex sm:items-center sm:gap-3">
              <div className="flex min-w-0 flex-1 gap-3">
                <b className="grid size-9 shrink-0 place-items-center rounded-lg bg-zemin">{i + 1}</b>
                <div className="min-w-0 flex-1">{p ? <>
                  <p className="leading-snug font-bold">{p.ad}</p><p className="text-sm">{p.uni}, {p.sehir}</p>
                  <p className="mt-1 text-sm text-soluk">{p.kod} · {SIRA_YILI} sırası {sayi(p.sira)} · {PUAN_YILI} taban {puan(p.son.min)}</p></>
                  : harita || hata ? <p>{k.kod} kodlu programın bilgisi gösterilemiyor.</p> : <div className="h-14 animate-pulse rounded bg-cizgi" />}</div>
                {p && <div><OlasilikRozeti program={p} sira={sira(k)} /></div>}
              </div>
              <div className="yazdirma mt-2 flex justify-end gap-1 sm:mt-0">
                <button className="btn-sade px-0" disabled={i === 0} onClick={() => tasiDuyur(k, i, -1)} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={18} /></button>
                <button className="btn-sade px-0" disabled={i === liste.length - 1} onClick={() => tasiDuyur(k, i, 1)} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={18} /></button>
                <button className="btn-sade px-0" onClick={() => sil(k, i)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={18} /></button>
              </div>
            </li>);
        })}
      </ol>
      <p className="mt-4 text-sm text-soluk">Bu bir taslaktır. Resmî tercihini yalnızca ÖSYM Aday İşlemleri Sistemi üzerinden yapabilirsin.</p>
    </>
  );
}
