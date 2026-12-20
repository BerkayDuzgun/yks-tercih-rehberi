import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Hakkında ve veri kaynakları – YKS Pusula", "YKS Pusula'nın amacı, kullandığı ÖSYM verileri ve güncelleme yöntemi.", "/hakkinda/");
export default function Sayfa() {
  return <article className="yazi"><h1>Hakkında</h1>
    <p>YKS Pusula, üniversite adaylarının kalabalık kılavuz tablolarında kaybolmadan kendi sıralamalarına uygun programları bulması için hazırlandı. Ücretsizdir ve üyelik istemez.</p>
    <h2>Veriler nereden geliyor?</h2>
    <ul><li>2024, 2025 ve 2026 puan ve kontenjanları: ÖSYM yerleştirme sonuçları, Tablo 3 ve Tablo 4.</li>
      <li>2025 başarı sıraları, öğretim süresi ve özel koşullar: ÖSYM 2026 Yükseköğretim Programları ve Kontenjanları Kılavuzu.</li></ul>
    <p>Dosyaların asıllarına <a href="https://www.osym.gov.tr">osym.gov.tr</a> üzerinden ulaşabilirsin. Puanlar genel kontenjana aittir; okul birincisi gibi özel kontenjanlar gösterilmez. Ek yerleştirme sonuçları dâhil değildir.</p>
    <h2>Nasıl kontrol ediliyor?</h2>
    <p>Her güncellemede kayıt sayısı, tekrarlanan kodlar, puan aralıkları ve Türkçe karakterler otomatik denetlenir. 2025 taban puanları iki ayrı ÖSYM dosyasından karşılaştırılır. Bulunmayan bilgi tahmin edilmez, çizgiyle gösterilir.</p>
    <h2>Şehir bilgisi</h2>
    <p>Gösterilen şehir üniversitenin merkezidir. Bazı fakülte ve meslek yüksekokulları başka ilçe veya illerde olabilir; tercih etmeden önce yerleşkeyi üniversiteden doğrula.</p></article>;
}
