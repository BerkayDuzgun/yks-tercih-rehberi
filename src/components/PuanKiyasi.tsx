import { PUAN_YILI, puan, type Program } from "@/lib/data";
import { celiskili, puanFarki, type AdayPuani } from "@/lib/puanKiyas";

/** Sıra Güvenli derken puan aynı yılın tabanının altındaysa etiketin yanındaki kısa uyarı */
export function PuanUyarisi({ p, sira, aday }: { p: Program; sira: number | null; aday: AdayPuani | null }) {
  if (!celiskili(p, sira, aday)) return null;
  return <span className="text-xs font-semibold text-surpriz" data-puan-uyari>Puanın {PUAN_YILI} tabanının altında, dikkat</span>;
}

/** "2026 yerleştirme puanın bu programın 2026 tabanından 3,34 puan düşük" — aynı yıl, aynı ölçek, tahmin yok */
export function PuanKiyasi({ p, aday, className = "mt-1 block text-xs" }: { p: Program; aday: AdayPuani | null; className?: string }) {
  const f = puanFarki(p, aday);
  if (f === null) return null;
  return (
    <span className={className} data-puan-farki={f}>
      {PUAN_YILI} yerleştirme puanın (<span className="rakam">{puan(aday!.puan)}</span>) bu programın {PUAN_YILI} tabanından{" "}
      {f === 0 ? <b>eşit</b> : <><b className="rakam">{puan(Math.abs(f))}</b> puan <b>{f > 0 ? "yüksek" : "düşük"}</b></>}.
    </span>
  );
}
