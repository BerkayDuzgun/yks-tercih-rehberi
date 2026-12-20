"use client";
import { X } from "lucide-react";
import Link from "next/link";
import { PUAN_YILI, SIRA_YILI, puan, sayi, type Program } from "@/lib/data";
import { KIYAS_SINIRI, kiyasDegistir, useKiyas } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";

const SATIR: [string, (p: Program) => string][] = [
  [`${SIRA_YILI} başarı sırası`, (p) => sayi(p.sira)], [`${PUAN_YILI} taban puanı`, (p) => puan(p.son.min)],
  [`${PUAN_YILI} tavan puanı`, (p) => puan(p.son.max)], ["Yerleşen / kontenjan", (p) => `${sayi(p.son.yer)} / ${sayi(p.son.kont)}`],
  ["Başarı sırası barajı", (p) => (p.baraj ? `İlk ${sayi(p.baraj)}` : "Yok")], ["Şehir", (p) => p.sehir], ["Üniversite türü", (p) => p.tur], ["Ücret durumu", (p) => p.ucret ?? "—"],
  ["Süre", (p) => `${p.sure} yıl`], ["Puan türü", (p) => p.pt]];

export function Karsilastirma() {
  const kiyas = useKiyas();
  const { harita, hata } = useKayitlar(kiyas);
  if (!kiyas.length) return (
    <div className="mt-6 rounded-2xl border border-cizgi bg-kart p-6"><h2 className="text-lg font-bold">Karşılaştırılacak program seçmedin</h2>
      <p className="my-3 text-soluk">Kartlardaki çift oklu düğmeyle en fazla {KIYAS_SINIRI} program seçebilirsin.</p><Link href="/" className="btn-ana">Program ara</Link></div>);
  if (hata) return <p role="alert" className="mt-6">Program bilgileri yüklenemedi; sayfayı yenile.</p>;
  if (!harita) return <div className="mt-6 h-96 animate-pulse rounded-2xl bg-cizgi" />;
  const l = kiyas.map((k) => ({ k, p: harita.get(k.kod) }));
  const kolon = { gridTemplateColumns: `repeat(${l.length}, minmax(0, 1fr))` };
  return (
    <div className="mt-6 rounded-2xl border border-cizgi bg-kart p-3 sm:p-5">
      <div className="grid gap-3" style={kolon}>{l.map(({ k, p }) => (
        <div key={k.kod}><button className="btn-sade mb-2 px-0" aria-label={`${p?.ad ?? k.kod} programını çıkar`} onClick={() => kiyasDegistir(k)}><X size={18} /></button>
          <h2 className="text-sm leading-snug font-bold sm:text-base">{p?.ad ?? k.kod}</h2><p className="text-xs text-soluk sm:text-sm">{p?.uni ?? "Güncel veride yok"}</p></div>))}</div>
      <dl>{SATIR.map(([ad, al]) => (
        <div key={ad} className="mt-3 border-t border-cizgi pt-3"><dt className="mb-1 text-xs text-soluk">{ad}</dt>
          <dd className="grid gap-3" style={kolon}>{l.map(({ k, p }) => <span key={k.kod} className="text-sm font-semibold sm:text-base">{p ? al(p) : "—"}</span>)}</dd></div>))}</dl>
    </div>
  );
}
