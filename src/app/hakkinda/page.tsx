import { PUAN_YILI, PUAN_YILLARI, SIRA_YILI } from "@/lib/data";
import { JsonLd } from "@/components/Acilis";
import Link from "next/link";
import { VERI_TARIHI } from "@/components/VeriDamgasi";
import { KOK, SITE, VERI_GUNCELLEME, pageMeta } from "@/lib/site";
import { DisBaglanti } from "@/components/DisBaglanti";
export const metadata = pageMeta("Hakkında ve veri kaynakları – Üniversite Yolu", "Üniversite Yolu'nun amacı, kullandığı ÖSYM verileri ve güncelleme yöntemi.", "/hakkinda/");
export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "Dataset", name: `YKS ${PUAN_YILLARI[0]}–${PUAN_YILI} taban puanları, kontenjanları ve başarı sıraları`,
    description: "ÖSYM yerleştirme sonuçları ve tercih kılavuzlarından derlenen, programa göre taban puanı, kontenjan, yerleşen sayısı ve başarı sırası (genel kontenjan).",
    url: `${KOK}/hakkinda/`, inLanguage: "tr", temporalCoverage: `${PUAN_YILLARI[0]}/${PUAN_YILI}`, dateModified: VERI_GUNCELLEME, isAccessibleForFree: true,
    creator: { "@type": "Organization", "@id": `${KOK}/#kurum`, name: SITE.name, url: `${KOK}/` }, isBasedOn: "https://www.osym.gov.tr" };
  return <article className="yazi"><JsonLd veri={ld} /><p className="ust">Künye</p><h1>Hakkında</h1>
    <p>Üniversite Yolu, üniversite adaylarının kalabalık kılavuz tablolarında kaybolmadan kendi sıralamalarına uygun programları bulması için hazırlandı. Üyelik istemez; listen yalnızca senin cihazında durur.</p>
    <h2>Kimin için?</h2>
    <p>YKS&apos;ye girmiş ya da hazırlanan adaylar, onların aileleri ve rehber öğretmenleri için. Sıralamana göre programları süzebilir, netlerinden yaklaşık puan ve sıra hesaplayabilir, 24 sıralık tercih taslağını hazırlayıp programları yan yana karşılaştırabilirsin.</p>
    <h2>Resmî bir kurum değiliz</h2>
    <p>Üniversite Yolu bağımsız bir bilgilendirme sitesidir; ÖSYM, YÖK veya herhangi bir üniversiteyle resmî bağı yoktur. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır. Ayrıntı için <Link href="/kullanim-kosullari/">kullanım koşullarına</Link> bak.</p>
    <h2>Veriler nereden geliyor?</h2>
    <p>Yayım tarihi belgenin kendisinde ya da ÖSYM sayfasında yazıyorsa verilir; yazmıyorsa &quot;—&quot; gösterilir.</p>
    <ul><li>{PUAN_YILLARI.slice(0, -1).join(", ")} ve {PUAN_YILI} puan ve kontenjanları: ÖSYM yerleştirme sonuçları, Tablo 3 ve Tablo 4 (yayım tarihi: —).</li>
      <li>{SIRA_YILI - 1} başarı sıraları: ÖSYM {SIRA_YILI} tercih kılavuzu, Tablo 3 ve Tablo 4 (yayım tarihi: —).</li>
      <li>{SIRA_YILI} başarı sıraları, öğretim süresi, özel koşullar ve başarı sırası barajları: ÖSYM {PUAN_YILI} Yükseköğretim Programları ve Kontenjanları Kılavuzu (yayım tarihi: —; kılavuzda yayımlanmasının YÖK Genel Kurulunun 16.07.2026 tarihli kararıyla kabul edildiği yazar).</li>
      <li>Puan hesaplama (test ortalamaları, standart sapmalar, iptal edilen sorular, puandan sıraya dağılım tabloları): ÖSYM {PUAN_YILI}-YKS Sayısal Bilgiler (sonuçların açıklandığı 21.07.2026).</li>
      <li>2027 YKS tarihleri: ÖSYM sınav takvimi sayfası (yayım tarihi: —; 24.12.2026&apos;da okundu).</li></ul>
    <p>Dosyaların asıllarına <DisBaglanti href="https://www.osym.gov.tr">osym.gov.tr</DisBaglanti> üzerinden ulaşabilirsin. Veriler yalnızca genel kontenjana aittir (okul birincisi, 34 yaş üstü kadın, şehit yakını ve gazi gibi özel kontenjanlar dahil değil). Ek yerleştirme sonuçları da dâhil değildir.</p>
    <h2>Nasıl kontrol ediliyor?</h2>
    <p>Her güncellemede kayıt sayısı, tekrarlanan kodlar, puan aralıkları ve Türkçe karakterler otomatik denetlenir. {SIRA_YILI} taban puanları iki ayrı ÖSYM dosyasından karşılaştırılır. Ayrıca yayımlanan her sayı, ham dosyaları farklı bir yöntemle okuyan ikinci bir program tarafından yeniden okunur; son denetimde 405 bin alanda fark çıkmadı. Bulunmayan bilgi tahmin edilmez, çizgiyle gösterilir.</p>
    <h2>Ne sıklıkla güncelleniyor?</h2>
    <p>ÖSYM yeni bir yerleştirme tablosu, tercih kılavuzu veya kılavuz düzeltmesi yayımladığında veriler yeniden okunur ve yukarıdaki denetimlerden geçtikten sonra yayımlanır. Son veri güncellemesi: <time dateTime={VERI_GUNCELLEME}>{VERI_TARIHI}</time>.</p>
    <h2>Hata görürsen</h2>
    <p>Yanlış görünen bir değeri program koduyla birlikte <Link href="/iletisim/">İletişim</Link> sayfasından bildirebilirsin. Bildirim ÖSYM&apos;nin asıl dosyasıyla karşılaştırılır; hata doğrulanırsa bir sonraki güncellemede düzeltilir. Puan, sıra ve etiketlerin nasıl hesaplandığını <Link href="/rehber/">rehber</Link> yazılarında ve <Link href="/sss/">sık sorulan sorularda</Link> anlatıyoruz.</p>
    <h2>Şehir bilgisi</h2>
    <p>Gösterilen şehir üniversitenin merkezidir. Bazı fakülte ve meslek yüksekokulları başka ilçe veya illerde olabilir; tercih etmeden önce yerleşkeyi üniversiteden doğrula.</p></article>;
}
