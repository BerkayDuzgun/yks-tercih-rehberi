import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Hakkında ve veri kaynakları – İstikamet YKS", "İstikamet YKS'nin amacı, kullandığı ÖSYM verileri ve güncelleme yöntemi.", "/hakkinda/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Künye</p><h1>Hakkında</h1>
    <p>İstikamet YKS, üniversite adaylarının kalabalık kılavuz tablolarında kaybolmadan kendi sıralamalarına uygun programları bulması için hazırlandı. Üyelik istemez; listen yalnızca senin cihazında durur.</p>
    <h2>Veriler nereden geliyor?</h2>
    <ul><li>2024, 2025 ve 2026 puan ve kontenjanları: ÖSYM yerleştirme sonuçları, Tablo 3 ve Tablo 4.</li>
      <li>2025 başarı sıraları, öğretim süresi ve özel koşullar: ÖSYM 2026 Yükseköğretim Programları ve Kontenjanları Kılavuzu.</li></ul>
    <p>Dosyaların asıllarına <a href="https://www.osym.gov.tr">osym.gov.tr</a> üzerinden ulaşabilirsin. Veriler yalnızca genel kontenjana aittir (okul birincisi, depremzede, 34 yaş üstü kadın gibi özel kontenjanlar dahil değil). Ek yerleştirme sonuçları da dâhil değildir.</p>
    <h2>Nasıl kontrol ediliyor?</h2>
    <p>Her güncellemede kayıt sayısı, tekrarlanan kodlar, puan aralıkları ve Türkçe karakterler otomatik denetlenir. 2025 taban puanları iki ayrı ÖSYM dosyasından karşılaştırılır. Bulunmayan bilgi tahmin edilmez, çizgiyle gösterilir.</p>
    <h2>Şehir bilgisi</h2>
    <p>Gösterilen şehir üniversitenin merkezidir. Bazı fakülte ve meslek yüksekokulları başka ilçe veya illerde olabilir; tercih etmeden önce yerleşkeyi üniversiteden doğrula.</p></article>;
}
