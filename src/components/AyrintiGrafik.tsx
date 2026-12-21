import { dolmadi, puan, type Yil } from "@/lib/data";

/*
 * Yıllara göre taban puanı çizgisi. Yalnızca veride olan değerler çizilir:
 * taban (min) null olan yıl boş kalır ve çizgi o yılda kesilir; ara değer uydurulmaz.
 * Başarı sırası veride yalnızca kılavuz yıllarında var (son yıl yok), bu yüzden çizgi puan için çizilir.
 * data-degerler: "2024:333.46626,2025:358.12963,2026:" (artan yıl, ham değer, eksikse boş) testte veriyle karşılaştırılır.
 */
const G = 320, Y = 150, SOL = 22, SAG = 22, UST = 30, ALT = 28;

export function TabanGrafigi({ yillar }: { yillar: Yil[] }) {
  const s = [...yillar].sort((a, b) => a.yil - b.yil);
  if (!s.length) return null;
  const dolu = s.filter((y) => y.min != null).map((y) => y.min!);
  const ilkYil = s[0]!.yil, sonYil = s.at(-1)!.yil;
  const x = (yil: number) => (sonYil === ilkYil ? G / 2 : SOL + ((yil - ilkYil) / (sonYil - ilkYil)) * (G - SOL - SAG));
  let lo = Math.min(...dolu), hi = Math.max(...dolu);
  if (!dolu.length) { lo = 0; hi = 1; } else if (hi - lo < 1) { lo -= 5; hi += 5; }
  const y = (v: number) => UST + (1 - (v - lo) / (hi - lo)) * (Y - UST - ALT);
  // Yalnızca ardışık iki yılın ikisinde de taban varsa birleştir
  const parcalar: [Yil, Yil][] = [];
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!, b = s[i]!;
    if (a.min != null && b.min != null && b.yil - a.yil === 1) parcalar.push([a, b]);
  }
  const etiket = `${ilkYil}–${sonYil} taban puanı: ` + s.map((v) => `${v.yil} ${v.min == null ? "veri yok" : puan(v.min)}${dolmadi(v) ? " (kontenjan dolmadı)" : ""}`).join("; ");
  const bosVar = s.some((v) => v.min != null && dolmadi(v));
  return (
    <figure className="mt-1">
      <svg viewBox={`0 0 ${G} ${Y}`} role="img" aria-label={etiket} className="block h-auto w-full max-w-md"
        data-degerler={s.map((v) => `${v.yil}:${v.min ?? ""}`).join(",")}>
        <line x1={SOL - 10} x2={G - SAG + 10} y1={Y - ALT + 8} y2={Y - ALT + 8} stroke="var(--cizgi)" strokeWidth={1} />
        {parcalar.map(([a, b]) => (
          <line key={a.yil} x1={x(a.yil)} y1={y(a.min!)} x2={x(b.yil)} y2={y(b.min!)} stroke="var(--marka)" strokeWidth={2} strokeLinecap="round" />))}
        {s.map((v) => (
          <g key={v.yil}>
            <text x={x(v.yil)} y={Y - 6} textAnchor="middle" fontSize={11} fill="var(--soluk)" className="font-mono">{v.yil}</text>
            {v.min == null
              ? <text x={x(v.yil)} y={(Y - ALT + UST) / 2} textAnchor="middle" fontSize={12} fill="var(--soluk)">—</text>
              : <>
                  <circle cx={x(v.yil)} cy={y(v.min)} r={4.5} fill={dolmadi(v) ? "var(--kart)" : "var(--marka)"} stroke="var(--marka)" strokeWidth={2}>
                    <title>{`${v.yil}: ${puan(v.min)}`}</title></circle>
                  <text x={x(v.yil)} y={y(v.min) - 10} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--metin)" className="font-mono">{puan(v.min)}</text>
                </>}
          </g>))}
      </svg>
      <figcaption className="mt-1 text-xs text-soluk">
        Taban puanı (genel kontenjan, en düşük yerleşen puan).{bosVar && " İçi boş nokta: o yıl kontenjan dolmadı, taban rekabetle oluşmadı."}
      </figcaption>
    </figure>
  );
}
