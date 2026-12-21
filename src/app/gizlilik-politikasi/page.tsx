import Link from "next/link";
import { REKLAM, YASAL_GUNCELLEME, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Gizlilik politikası – Üniversite Yolu", "Üniversite Yolu'nda hangi bilgiler cihazında saklanır, hangileri üçüncü taraflarla paylaşılır.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Gizlilik politikası</h1>
    <p>Üniversite Yolu üyelik, ad, T.C. kimlik numarası veya telefon istemez. Sıralaman ve tercih listen sunucularımıza gönderilmez.</p>
    <h2>Cihazında saklanan bilgiler</h2>
    <ul><li>Girdiğin başarı sıralaması ve seçtiğin puan türü</li><li>Tercih ve karşılaştırma listelerin</li><li>Görünüm ve çerez tercihin</li></ul>
    <p>Bunlar tarayıcının yerel depolama alanında tutulur. Tarayıcı verilerini temizlediğinde silinir. Ortak bilgisayarda işin bitince site verilerini temizlemeni öneririz.</p>
    <h2>Veri sorumlusu</h2>
    <p>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu Üniversite Yolu&apos;nun yöneticisidir. Sıralaman ve listelerin yalnızca kendi cihazında durur; biz bunlara erişemeyiz.</p>
    <h2>Barındırma kayıtları</h2>
    <p>Siteyi barındıran hizmet, güvenlik ve hata takibi için IP adresi ve tarayıcı türü gibi standart erişim kayıtları tutabilir. Bu kayıtlar sitenin güvenliğini sağlamak amacıyla, meşru menfaate dayanarak işlenir.</p>
    <h2>Ziyaret istatistiği</h2>
    <p>Kaç kişinin hangi sayfaları açtığını toplu olarak görmek için Cloudflare Web Analytics kullanıyoruz. Bu araç çerez veya yerel depolama kullanmaz, seni tanıyan bir kimlik oluşturmaz ve ziyaretlerini birbirine bağlamaz. Yalnızca açılan sayfa, gelinen site, tarayıcı ve cihaz türü, ülke ve sayfanın açılma süresi gibi bilgiler toplu sayılara dönüştürülür; kişisel profil çıkarılmaz ve reklam için kullanılmaz. Ayrıntılar için <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare gizlilik politikasına</a> bakabilirsin.</p>
    <h2>Bize yazdığında</h2>
    <p>E-postayla yazarsan adresin ve mesajın yalnızca sana yanıt vermek için kullanılır ve üçüncü kişilerle paylaşılmaz.</p>
    <h2>Reklam ve analiz</h2>
    {REKLAM
      ? <p>Onay verirsen Google AdSense reklam göstermek ve ölçmek için çerez kullanabilir. Google ve iş ortakları önceki ziyaretlerine göre reklam sunabilir. Google dahil üçüncü taraf satıcılar, bu siteye ve başka sitelere yaptığın önceki ziyaretlere göre reklam sunmak için çerez kullanır. Kişiselleştirmeyi <a href="https://adssettings.google.com">Google reklam ayarlarından</a> kapatabilirsin. Onay vermezsen reklam betiği yüklenmez. Reklam hizmeti kullanıldığında veriler Google'ın yurt dışındaki sunucularına aktarılabilir; ayrıntılar için <a href="https://policies.google.com/technologies/partner-sites">Google'ın iş ortağı siteler açıklamasına</a> bakabilirsin.</p>
      : <p>Şu anda reklam ve çerezli analiz aracı kullanılmıyor. İleride eklenirse bu sayfa güncellenir ve gerekli onay ayrıca istenir.</p>}
    <h2>Paylaşma düğmeleri</h2>
    <p>WhatsApp düğmesine bastığında listenin metni WhatsApp&apos;a aktarılır. Sen basmadıkça hiçbir bilgi gönderilmez.</p>
    <h2>Hakların</h2>
    <p>KVKK&apos;nin 11. maddesindeki haklarını (bilgi isteme, düzeltme, silme, itiraz) kullanmak için <Link href="/iletisim/">İletişim</Link> sayfasından bize ulaşabilirsin.</p>
    <p className="text-sm text-soluk">Son güncelleme: {YASAL_GUNCELLEME}</p></article>;
}
