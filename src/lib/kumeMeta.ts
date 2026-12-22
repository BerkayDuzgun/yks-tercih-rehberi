import { aciklamaSec } from "./acilis";
import { PUAN_YILI, SIRA_YILI, sayi } from "./data";
import { PT_AD, TAM_BURSLU, kumeBasligi, kumeOzeti, type Kume } from "./kume";
import { KOK, pageMeta } from "./site";

export function kumeMeta(k: Kume) {
  const o = kumeOzeti(k.kayitlar), ad = k.kapsam ? `${k.kapsam === TAM_BURSLU ? "Tam burslu vakıf" : k.kapsam.ad} ${k.pt}` : PT_AD[k.pt];
  const m = pageMeta(kumeBasligi(k).title, aciklamaSec(`${ad}: ${sayi(o.bolum)} bölümde ${sayi(o.program)} programın ${PUAN_YILI} taban puanı, kontenjanı ve ${SIRA_YILI} başarı sırası aralığı.`,
    ...(o.enIyi && o.enGenis ? [`Sıralar ${sayi(o.enIyi.sira)} – ${sayi(o.enGenis.sira)} arasında.`] : [])), k.adres);
  // Çok örtüşen ya da zayıf sayfa: açık kalır, dizine girmez, kanonik öteki sayfa (lib/kume.ts)
  return k.kanonik ? { ...m, alternates: { canonical: KOK + k.kanonik }, openGraph: { ...m.openGraph, url: KOK + k.kanonik }, robots: { index: false, follow: true } } : m;
}
