import Link from "next/link";
import { SITE, pageMeta } from "@/lib/site";
import { DisBaglanti } from "@/components/DisBaglanti";
export const metadata = pageMeta("İletişim ve hata bildirimi – Üniversite Yolu", "Üniversite Yolu'nda gördüğün bir veri hatasını veya önerini bildir.", "/iletisim/");
const ISSUES = "https://github.com/BerkayDuzgun/yks-tercih-rehberi/issues";
const kutu = "mb-4 rounded-kose border border-cizgi bg-kart p-4";
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Hata bildirimi</p><h1>İletişim</h1>
    <p>Bir puan, kontenjan veya program bilgisi yanlış görünüyorsa, önerin varsa ya da gizlilikle ilgili bir isteğin olursa bize ulaşabilirsin.</p>
    {SITE.email
      ? <div className={kutu}><p className="mb-1 text-sm text-soluk">E-posta</p>
          <p className="mb-0 text-lg"><a href={`mailto:${SITE.email}?subject=${encodeURIComponent("Üniversite Yolu")}`} className="break-all">{SITE.email}</a></p></div>
      : <div className={kutu}><p className="mb-1 text-sm text-soluk">Hata bildirimi</p>
          <p className="mb-1"><DisBaglanti href={ISSUES}>GitHub&apos;da kayıt aç</DisBaglanti></p>
          <p className="mb-0 text-sm">Kayıt açmak için ücretsiz bir GitHub hesabı gerekir. Kayıtlar herkese açıktır; kişisel bilgi yazma.</p></div>}
    <h2>Ne yazmalısın?</h2>
    <ul><li>9 haneli ÖSYM program kodu (program sayfasında ve listede yazar)</li>
      <li>Sitede gördüğün değer ve doğru olduğunu düşündüğün değer</li>
      <li>Doğru değerin geçtiği resmî kaynak: ÖSYM tablosunun adı ve sayfası</li></ul>
    <p>Böylece kaydı kaynakla doğrudan karşılaştırabiliriz. Doğrulanan hata bir sonraki veri güncellemesinde düzeltilir; verinin nasıl hazırlandığını <Link href="/hakkinda/">Hakkında</Link> sayfasında anlatıyoruz.</p>
    <h2>Bize gönderme</h2>
    <p>Tercih işlemi, şifre, sonuç ve kayıt sorunları için doğrudan <DisBaglanti href="https://www.osym.gov.tr">ÖSYM</DisBaglanti> ile iletişime geçmelisin; bu konularda yardım edemeyiz. Bize T.C. kimlik numarası, ÖSYM şifresi veya sınav sonuç belgesi gönderme.</p></article>;
}
