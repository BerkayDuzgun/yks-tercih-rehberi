import { OLASILIK, PUAN_YILI, SIRA_YILI, dolmadi, olasilik, puan, sayi, type Program, type PuanTuru, yeniEtiketi } from "@/lib/data";
import type { Kayit } from "@/lib/store";
import { useBugun } from "@/lib/useBugun";
import { BrandLogo } from "./BrandLogo";
import { SITE } from "@/lib/site";
import { VERI_TARIHI } from "./VeriDamgasi";

/**
 * Yalnızca yazdırmada görünen tercih taslağı: logo, tarih, adayın sırası ve
 * ÖSYM kılavuzundaki düzene benzeyen numaralı tablo. Ekranda .yalniz-yazdir ile gizli.
 * Not: liste değil tablo; sayfadaki tek `ol` ekrandaki tercih listesidir.
 */
export function TercihYazdirma({ liste, harita, siralar }: {
  liste: Kayit[]; harita: Map<string, Program> | null; siralar: Partial<Record<PuanTuru, number>>;
}) {
  const bugun = useBugun();
  const turler = [...new Set(liste.map((k) => k.pt))];
  const hucre = "border border-[#999] px-1 py-0.5 align-top";
  const kucuk = "block text-[7.5pt] leading-tight";
  return (
    <div className="yalniz-yazdir text-[8.5pt] leading-snug text-black">
      <div className="flex items-end justify-between border-b-2 border-black pb-2">
        <BrandLogo zemin="acik" />
        <p className="font-mono text-[9pt]">{bugun}</p>
      </div>
      <h2 className="mt-3 text-[14pt] font-extrabold">YKS tercih taslağı</h2>
      <p className="mt-1">
        {turler.map((pt, i) => (
          <span key={pt}>{i > 0 && " · "}{pt} başarı sırası: <b className="rakam">{siralar[pt] ? sayi(siralar[pt]) : "girilmedi"}</b></span>
        ))}
        <span> · {liste.length} tercih · olasılık etiketleri {SIRA_YILI} başarı sıralarına göre</span>
      </p>
      <table className="mt-3 w-full border-collapse text-left">
        <thead>
          <tr className="bg-[#eee]">
            <th scope="col" className={`${hucre} w-[3.2em] text-right whitespace-nowrap`}>Sıra</th>
            <th scope="col" className={hucre}>Kod</th>
            <th scope="col" className={hucre}>Program adı</th>
            <th scope="col" className={hucre}>Üniversite, fakülte</th>
            <th scope="col" className={hucre}>Tür</th>
            <th scope="col" className={`${hucre} text-right`}>{SIRA_YILI} sırası</th>
            <th scope="col" className={`${hucre} text-right`}>{PUAN_YILI} taban</th>
          </tr>
        </thead>
        <tbody>
          {liste.map((k, i) => {
            const p = harita?.get(k.kod);
            const o = p ? olasilik(p, siralar[k.pt] ?? null) : null;
            const not = !p ? null : p.yeni ? yeniEtiketi(p) : dolmadi(p.son) ? "Kontenjan dolmadı" : null;
            return (
              <tr key={k.kod}>
                <td className={`${hucre} rakam text-right font-bold`}>{i + 1}</td>
                <td className={`${hucre} rakam`}>{k.kod}</td>
                <td className={hucre}>{p?.ad ?? "Güncel veride bulunamadı"}
                  {(p?.baraj || not || o) && <span className={kucuk}>{[p?.baraj ? `Baraj: ilk ${sayi(p.baraj)}` : "", not ?? ""].filter(Boolean).join(" · ")}
                    {o && <b>{p?.baraj || not ? " · " : ""}{OLASILIK[o].ad}</b>}</span>}</td>
                <td className={hucre}>{p ? <>{p.uni}<span className={kucuk}>{p.sehir}, {p.tur} · {p.fak}</span></> : "—"}</td>
                <td className={`${hucre} whitespace-nowrap`}>{k.pt}</td>
                <td className={`${hucre} rakam text-right`}>{sayi(p?.sira)}</td>
                <td className={`${hucre} rakam text-right`}>{puan(p?.son.min)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 border-t border-black pt-2 text-[8.5pt]">
        Taslaktır, kesin değildir; resmî tercih ÖSYM AİS&apos;te yapılır. Program kodunu ve koşulları güncel ÖSYM kılavuzundan kontrol et. Sıra ve taban yalnızca genel kontenjana aittir; olasılık etiketleri geçmiş yılın sırasına dayanır, yerleşmeyi garanti etmez.
      </p>
      <p className="mt-1 text-[8.5pt]" data-yazdirma-kaynak>Kaynak: ÖSYM {PUAN_YILI}-YKS yerleştirme tabloları ({SIRA_YILI} başarı sıraları) ve tercih kılavuzu · veri güncellemesi {VERI_TARIHI} · {SITE.url.replace(/^https?:\/\//, "")}</p>
    </div>
  );
}
