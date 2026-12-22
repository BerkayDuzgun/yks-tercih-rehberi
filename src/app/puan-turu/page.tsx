import Link from "next/link";
import { BaglantiListesi, Kirinti } from "@/components/Acilis";
import { VeriDamgasi } from "@/components/VeriDamgasi";
import { PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { KUME_BOLUM, KUME_PROGRAM, KUME_UNI, PT_AD, TAM_BURSLU, kumeler, kumeOzeti, turSayfalari } from "@/lib/kume";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(`Puan türlerine göre bölümler: taban puanları ${PUAN_YILI}`, `SAY, EA, SÖZ, DİL ve 2 yıllık (TYT) bölümlerin ${PUAN_YILI} taban puanı ve ${SIRA_YILI} başarı sırası aralıkları; devlet, vakıf, KKTC ve tam burslu ayrımıyla.`, "/puan-turu/");
export default function Sayfa() {
  const ana = kumeler().filter((k) => !k.kapsam);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Puan türleri", "/puan-turu/"]]} />
      <h1 className="mt-4 text-3xl font-extrabold">Puan türlerine göre bölümler ve {PUAN_YILI} taban puanları</h1>
      <VeriDamgasi />
      <p className="mt-3 max-w-3xl">Her puan türü sayfasında, o puanla öğrenci alan bölümlerin program sayısı, {PUAN_YILI} kontenjanı, taban puan aralığı ve {SIRA_YILI} başarı sırası aralığı var. Üniversite türüne göre ayrılmış sayfalar ancak en az {KUME_PROGRAM} program, {KUME_BOLUM} bölüm ve {KUME_UNI} üniversite içeriyorsa yayımlanır.</p>
      {ana.map((k) => { const o = kumeOzeti(k.kayitlar), alt = kumeler().filter((x) => x.pt === k.pt && x.kapsam); return (
        <section key={k.pt} className="mt-8 border-t border-cizgi pt-6">
          <h2 className="text-xl font-bold"><Link prefetch={false} href={k.adres} className="underline underline-offset-4">{PT_AD[k.pt]} bölümler</Link></h2>
          <p className="mt-1 text-sm text-soluk">{sayi(o.bolum)} bölüm, {sayi(o.program)} program, {sayi(o.kontenjan)} genel kontenjan</p>
          <ul className="baglanti mt-3">{alt.map((x) => <li key={x.adres}><Link prefetch={false} href={x.adres}>{x.kapsam === TAM_BURSLU ? "Tam burslu vakıf" : x.kapsam!.ad} ({sayi(x.kayitlar.length)})</Link></li>)}</ul>
        </section>); })}
      <BaglantiListesi baslik="Üniversite türüne göre" ogeler={turSayfalari().map((t) => [t.kapsam === TAM_BURSLU ? "Tam burslu vakıf programları" : t.kapsam.ad, t.adres])} />
    </div>
  );
}
