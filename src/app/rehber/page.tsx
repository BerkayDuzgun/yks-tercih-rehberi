import { PUAN_YILI } from "@/lib/data";
import { KAYNAK_YILI } from "@/lib/kaynakYili";
import { VeriDamgasi } from "@/components/VeriDamgasi";
import Link from "next/link";
import { Kirinti } from "@/components/Acilis";
import { YAZILAR } from "@/lib/rehber";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("YKS tercih rehberi: kılavuzdan kaynaklı yazılar", `YKS tercihi, puan hesabı ve OBP, başarı sırası, ek tercih, 24 tercihin sıralanması, burs türleri: ÖSYM ${KAYNAK_YILI} belgelerine dayanan kısa rehber yazıları.`, "/rehber/");
export default function Sayfa() {
  return (
    <article className="yazi">
      <Kirinti yol={[["Rehber", "/rehber/"]]} />
      <h1>YKS tercih rehberi</h1>
      <VeriDamgasi kaynak={`ÖSYM ${PUAN_YILI}-YKS kılavuzları`} className="mb-3" />
      <p>Her yazı yalnızca ÖSYM&apos;nin {KAYNAK_YILI} belgelerinde yazan kurallara dayanır ve her bölümün altında belge adı ile sayfası verilir. Yeni yılın kılavuzu yayımlanınca tarihleri ve kuralları ondan kontrol et.</p>
      <p>Sınav tarihleri için <Link prefetch={false} href="/takvim/">2027 YKS takvimine</Link> bak: başvuru, sınav ve sonuç günleri ÖSYM takviminden.</p>
      {/* Liste bağlantıları dokunmaya uygun yükseklikte (≥44 px) */}
      <ul className="[&_li]:mb-1 [&_li>a]:inline-flex [&_li>a]:min-h-11 [&_li>a]:items-center">{YAZILAR.map((y) => <li key={y.slug}><Link prefetch={false} href={`/rehber/${y.slug}/`}>{y.h1}</Link>: {y.aciklama.split(/[?:]/)[0]!.trim()}.</li>)}
        <li><Link prefetch={false} href="/takvim/">2027 YKS takvimi</Link>: başvuru, sınav ve sonuç tarihleri.</li>
        <li><Link prefetch={false} href="/sss/">Sık sorulan sorular</Link>: kısa cevaplar.</li></ul>
    </article>
  );
}
