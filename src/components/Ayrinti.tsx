"use client";
import { useEffect, useState } from "react";
import { PUAN_YILI, SIRA_YILI, dolmadi, kosullar, puan, sayi, type Program } from "@/lib/data";
import { Pencere } from "./Pencere";

export function Ayrinti({ p, kapat }: { p: Program; kapat: () => void }) {
  const [metin, setMetin] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    let canli = true;
    if (p.kosul.length) kosullar().then((k) => canli && setMetin(k), () => canli && setMetin({}));
    return () => { canli = false; };
  }, [p]);
  const bilgi: [string, string][] = [["ÖSYM kodu", p.kod], ["Fakülte / MYO", p.fak], ["Üniversitenin bulunduğu il", p.sehir],
    ["Puan türü", p.pt], ["Ücret durumu", p.ucret ?? "Program adında belirtilmemiş"], ["Öğretim dili", p.dil ?? "Program adında belirtilmemiş"],
    ...(p.baraj ? [["Başarı sırası barajı", `İlk ${sayi(p.baraj)}`] as [string, string]] : [])];
  return (
    <Pencere baslik={p.ad} kapat={kapat}>
      <p className="mb-4 text-soluk">{p.uni}</p>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {bilgi.map(([a, b]) => <div key={a}><dt className="text-xs text-soluk">{a}</dt><dd className="font-medium">{b}</dd></div>)}
      </dl>
      <h3 className="mt-6 mb-2 font-bold">Yıllara göre (genel kontenjan)</h3>
      <div className="grid gap-2">
        {p.yillar.map((y) => (
          <div key={y.yil} className="rounded-xl bg-zemin p-3 text-sm">
            <b className="text-base">{y.yil}</b>
            <div className="mt-1 grid grid-cols-2 gap-x-4 gap-y-1">
              <span>Taban: <b>{puan(y.min)}</b></span><span>Tavan: <b>{puan(y.max)}</b></span>
              <span>Yerleşen: <b>{sayi(y.yer)} / {sayi(y.kont)}</b></span><span>Sıra: <b>{sayi(y.sira)}</b></span>
              {dolmadi(y) && <span className="col-span-2 text-xs font-semibold text-surpriz">Kontenjan dolmadı: taban bu yıl rekabetle oluşmadı</span>}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-soluk">
        Başarı sırası yalnızca {SIRA_YILI} için gösterilir; ÖSYM&apos;nin {PUAN_YILI} puan tablosunda sıra bilgisi yer almıyor. Puanlar yıldan yıla doğrudan kıyaslanamaz.
      </p>
      {p.kosul.length > 0 && <>
        <h3 className="mt-6 mb-2 font-bold">Özel koşul ve açıklamalar</h3>
        {!metin && <div className="h-24 animate-pulse rounded-xl bg-cizgi" />}
        {metin && p.kosul.map((k) => metin[k]
          ? <details key={k} className="border-b border-cizgi">
              <summary className="min-h-11 py-3 text-sm font-semibold">Koşul {k}: <span className="font-normal text-soluk">{metin[k].slice(0, 70)}…</span></summary>
              <p className="pb-3 text-sm leading-relaxed">{metin[k]}</p>
            </details>
          : <p key={k} className="py-2 text-sm">Koşul {k}: metni için ÖSYM kılavuzuna bakın.</p>)}
      </>}
    </Pencere>
  );
}
