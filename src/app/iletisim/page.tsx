import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("İletişim ve hata bildirimi – YKS Pusula", "YKS Pusula'da gördüğün bir veri hatasını veya önerini bildir.", "/iletisim/");
export default function Sayfa() {
  return <article className="yazi"><h1>İletişim</h1>
    <p>Yanlış görünen bir puan veya kontenjan bildirirken 9 haneli ÖSYM program kodunu, gördüğün değeri ve doğru olduğunu düşündüğün resmî kaynağı yaz. Böylece kaydı hızlıca karşılaştırabiliriz.</p>
    {SITE.email ? <p>E-posta: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p> : <p>İletişim adresi yakında burada yayımlanacak.</p>}
    <p>Tercih işlemi, şifre, sonuç ve kayıt sorunları için doğrudan <a href="https://www.osym.gov.tr">ÖSYM</a> ile iletişime geçmelisin. Bize T.C. kimlik numarası, şifre veya sınav sonuç belgesi gönderme.</p></article>;
}
