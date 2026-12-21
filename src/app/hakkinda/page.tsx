import { PUAN_YILI, PUAN_YILLARI, SIRA_YILI } from "@/lib/data";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Hakkında ve veri kaynakları – Bölüm Yolu", "Bölüm Yolu'nun amacı, kullandığı ÖSYM verileri ve güncelleme yöntemi.", "/hakkinda/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Künye</p><h1>Hakkında</h1>
    <p>Bölüm Yolu, üniversite adaylarının kalabalık kılavuz tablolarında kaybolmadan kendi sıralamalarına uygun programları bulması için hazırlandı. Üyelik istemez; listen yalnızca senin cihazında durur.</p>
    <h2>Veriler nereden geliyor?</h2>
    <ul><li>{PUAN_YILLARI.slice(0, -1).join(", ")} ve {PUAN_YILI} puan ve kontenjanları: ÖSYM yerleştirme sonuçları, Tablo 3 ve Tablo 4.</li>
      <li>{SIRA_YILI - 1} başarı sıraları: ÖSYM {SIRA_YILI} tercih kılavuzu, Tablo 3 ve Tablo 4.</li>
      <li>{SIRA_YILI} başarı sıraları, öğretim süresi, özel koşullar ve başarı sırası barajları: ÖSYM {PUAN_YILI} Yükseköğretim Programları ve Kontenjanları Kılavuzu.</li>
      <li>Puan hesaplama (test ortalamaları, standart sapmalar, iptal edilen sorular, puandan sıraya dağılım tabloları): ÖSYM {PUAN_YILI}-YKS Sayısal Bilgiler (21.07.2026).</li></ul>
    <p>Dosyaların asıllarına <a href="https://www.osym.gov.tr">osym.gov.tr</a> üzerinden ulaşabilirsin. Veriler yalnızca genel kontenjana aittir (okul birincisi, depremzede, 34 yaş üstü kadın gibi özel kontenjanlar dahil değil). Ek yerleştirme sonuçları da dâhil değildir.</p>
    <h2>Nasıl kontrol ediliyor?</h2>
    <p>Her güncellemede kayıt sayısı, tekrarlanan kodlar, puan aralıkları ve Türkçe karakterler otomatik denetlenir. {SIRA_YILI} taban puanları iki ayrı ÖSYM dosyasından karşılaştırılır. Ayrıca yayımlanan her sayı, ham dosyaları farklı bir yöntemle okuyan ikinci bir program tarafından yeniden okunur; son denetimde 405 bin alanda fark çıkmadı. Bulunmayan bilgi tahmin edilmez, çizgiyle gösterilir.</p>
    <h2>Şehir bilgisi</h2>
    <p>Gösterilen şehir üniversitenin merkezidir. Bazı fakülte ve meslek yüksekokulları başka ilçe veya illerde olabilir; tercih etmeden önce yerleşkeyi üniversiteden doğrula.</p></article>;
}
