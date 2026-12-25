import { PUAN_YILLARI, SIRA_YILI, puan, sayi, type Program } from "@/lib/data";

const SPARK_YILLAR = PUAN_YILLARI;
export const PUAN_OLCEK_NOTU = "Puan ölçeği yıldan yıla değişir; sıra daha güvenilir kıyastır.";

/**
 * Taban puanı 2024–2026 mini çizgisi (el yazımı SVG). Yalnızca veride olan yıllar çizilir:
 * kaydı olmayan ya da tabanı oluşmamış (min null) yıl boş kalır ve çizgi orada kesilir; ara değer uydurulmaz.
 * Başarı sırası ölçeği yıldan yıla değişmediği için çizgi yerine bir önceki yılın sırası yazıyla eklenir (2025 sırası kartta zaten var).
 */
export function Sparkline({ p, className }: { p: Program; className?: string }) {
  const d = SPARK_YILLAR.map((yil) => ({ yil, v: p.yillar.find((y) => y.yil === yil)?.min ?? null }));
  const dolu = d.filter((x) => x.v !== null) as { yil: number; v: number }[];
  const onceki = p.yillar.find((y) => y.yil === SIRA_YILI - 1)?.sira ?? null;
  if (!dolu.length) return null;
  const W = 84, H = 26, PX = 4, PY = 4;
  const lo = Math.min(...dolu.map((x) => x.v)), hi = Math.max(...dolu.map((x) => x.v));
  const x = (i: number) => PX + (i * (W - 2 * PX)) / (SPARK_YILLAR.length - 1);
  const y = (v: number) => (hi === lo ? H / 2 : PY + ((hi - v) * (H - 2 * PY)) / (hi - lo));
  const parcalar: string[] = [];
  for (let i = 1; i < d.length; i++) {
    const a = d[i - 1]!.v, b = d[i]!.v;
    if (a !== null && b !== null) parcalar.push(`M${x(i - 1).toFixed(1)} ${y(a).toFixed(1)}L${x(i).toFixed(1)} ${y(b).toFixed(1)}`);
  }
  const etiket = `Taban puanı ${SPARK_YILLAR[0]}–${SPARK_YILLAR[SPARK_YILLAR.length - 1]}: `
    + d.map((z) => `${z.yil} ${z.v === null ? "veri yok" : puan(z.v)}`).join(", ") + ". " + PUAN_OLCEK_NOTU
    + (onceki != null ? ` ${SIRA_YILI - 1} başarı sırası ${sayi(onceki)}.` : "");
  return (
    // Önceki yılın başarı sırası taban puanı çizgisinden ayrı satırda: yıllar karışmasın
    <span className={`grid gap-1 ${className ?? ""}`}>
    <span className="inline-flex items-center gap-2" title={PUAN_OLCEK_NOTU}>
      <svg role="img" aria-label={etiket} viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="shrink-0 overflow-visible text-marka"
        data-degerler={d.map((z) => `${z.yil}:${z.v ?? ""}`).join(",")}>
        <line x1={PX} x2={W - PX} y1={H - 0.5} y2={H - 0.5} className="stroke-cizgi" strokeWidth="1" />
        {parcalar.map((s) => <path key={s} d={s} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />)}
        {d.map((z, i) => z.v === null
          ? <line key={z.yil} x1={x(i) - 2} x2={x(i) + 2} y1={H - 3} y2={H - 3} className="stroke-soluk" strokeWidth="1" />
          : <circle key={z.yil} cx={x(i)} cy={y(z.v)} r={i === d.length - 1 ? 2.75 : 2} className={i === d.length - 1 ? "fill-vurgu" : "fill-current"} />)}
      </svg>
      <span aria-hidden className="text-[11px] leading-tight text-soluk">Taban puanı<br /><span className="rakam">{SPARK_YILLAR[0]}–{SPARK_YILLAR[SPARK_YILLAR.length - 1]}</span></span>
    </span>
    {onceki != null && <span aria-hidden className="text-[11px] leading-tight text-soluk" data-onceki-sira={onceki}>Bir önceki yıl başarı sırası ({SIRA_YILI - 1}): <span className="rakam text-metin">{sayi(onceki)}</span></span>}
    </span>
  );
}
