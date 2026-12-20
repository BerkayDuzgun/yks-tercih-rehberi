"use client";
import { useEffect, useState } from "react";
import { PUAN_YILI, SIRA_YILI, dolmadi, kosullar, puan, sayi, type Program } from "@/lib/data";
import { Pencere } from "./Pencere";
import { Etiketler } from "./ProgramKarti";

export const GENEL_KONTENJAN_NOTU = "Veriler yalnızca genel kontenjana aittir (okul birincisi, depremzede, 34 yaş üstü kadın kontenjanları dahil değil).";

export function Ayrinti({ p, kapat }: { p: Program; kapat: () => void }) {
  const [metin, setMetin] = useState<Record<string, string> | null>(null);
  useEffect(() => {
    let canli = true;
    if (p.kosul.length) kosullar().then((k) => canli && setMetin(k), () => canli && setMetin({}));
    return () => { canli = false; };
  }, [p]);
  const bilgi: [string, string, boolean?][] = [["ÖSYM kodu", p.kod, true], ["Fakülte / MYO", p.fak], ["Şehir", p.sehir],
    ["Üniversite türü", p.tur], ["Puan türü", p.pt], ["Öğretim süresi", `${p.sure} yıl`],
    ["Ücret durumu", p.ucret ?? "Program adında belirtilmemiş"], ["Öğretim dili", p.dil ?? "Program adında belirtilmemiş"],
    ["Başarı sırası barajı", p.baraj ? `Baraj: ilk ${sayi(p.baraj)}` : "Yok", !!p.baraj]];
  return (
    <Pencere baslik={p.ad} kapat={kapat}>
      <p className="text-soluk">{p.uni}</p>
      <Etiketler p={p} />
      <dl className="mt-4 grid border-t border-cizgi sm:grid-cols-2 sm:gap-x-6">
        {bilgi.map(([a, b, r]) => (
          <div key={a} className="border-b border-cizgi py-2.5">
            <dt className="ust">{a}</dt><dd className={`mt-0.5 font-medium ${r ? "rakam" : ""}`}>{b}</dd>
          </div>))}
      </dl>

      <h3 className="mt-6 mb-1 font-bold">Yıllara göre</h3>
      <p className="mb-2 text-xs text-soluk">{GENEL_KONTENJAN_NOTU}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[13px]">
          <thead><tr className="border-b border-metin [&>th]:py-2 [&>th]:pr-3 [&>th]:font-medium [&>th]:text-soluk">
            <th scope="col">Yıl</th><th scope="col">Taban</th><th scope="col">Tavan</th><th scope="col">Yerleşen / kont.</th><th scope="col">Sıra</th>
          </tr></thead>
          {p.yillar.map((y) => (
            <tbody key={y.yil} className="border-b border-cizgi">
              <tr className="rakam [&>td]:py-2 [&>td]:pr-3">
                <th scope="row" className="py-2 pr-3 font-semibold">{y.yil}</th>
                <td>{puan(y.min)}</td><td>{puan(y.max)}</td><td>{sayi(y.yer)} / {sayi(y.kont)}</td><td>{sayi(y.sira)}</td>
              </tr>
              {dolmadi(y) && <tr><td colSpan={5} className="pb-2 text-xs font-semibold text-surpriz">Kontenjan dolmadı: taban {y.yil}&apos;da rekabetle oluşmadı.</td></tr>}
            </tbody>))}
        </table>
      </div>
      <p className="mt-2 text-xs text-soluk">
        Başarı sırası yalnızca {SIRA_YILI} için gösterilir; ÖSYM&apos;nin {PUAN_YILI} puan tablosunda sıra bilgisi yer almıyor. Puanlar yıldan yıla doğrudan kıyaslanamaz.
        {p.yeni && <> Bu program {PUAN_YILI} kılavuzunda yeni açılan olarak işaretli; geçmiş yıl verisi sınırlı.</>}
      </p>

      {p.kosul.length > 0 && <>
        <h3 className="mt-6 mb-1 font-bold">Özel koşul ve açıklamalar</h3>
        {!metin && <div className="h-24 animate-pulse bg-cizgi" />}
        {metin && <div className="border-t border-cizgi">{p.kosul.map((k) => metin[k]
          ? <details key={k} className="border-b border-cizgi">
              <summary className="min-h-11 py-3 text-sm font-semibold">Koşul <span className="rakam">{k}</span>: <span className="font-normal text-soluk">{metin[k].slice(0, 70)}…</span></summary>
              <p className="pb-3 text-sm leading-relaxed">{metin[k]}</p>
            </details>
          : <p key={k} className="border-b border-cizgi py-3 text-sm">Koşul <span className="rakam">{k}</span>: metni için ÖSYM kılavuzuna bak.</p>)}</div>}
      </>}
    </Pencere>
  );
}
