import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("İletişim ve hata bildirimi – Üniversite Yolu", "Üniversite Yolu'nda gördüğün bir veri hatasını veya önerini bildir.", "/iletisim/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Hata bildirimi</p><h1>İletişim</h1>
    <p>Yanlış görünen bir puan veya kontenjan bildirirken 9 haneli ÖSYM program kodunu, gördüğün değeri ve doğru olduğunu düşündüğün resmî kaynağı yaz. Böylece kaydı kaynakla doğrudan karşılaştırabiliriz.</p>
    {SITE.email ? <p>E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p> : <p>İletişim adresi yakında burada yayımlanacak.</p>}
    <p>Tercih işlemi, şifre, sonuç ve kayıt sorunları için doğrudan <a href="https://www.osym.gov.tr">ÖSYM</a> ile iletişime geçmelisin. Bize T.C. kimlik numarası, şifre veya sınav sonuç belgesi gönderme.</p></article>;
}
