import Link from "next/link";
import { GIZLILIK_GUNCELLEME, REKLAM, SITE, pageMeta } from "@/lib/site";
import { DisBaglanti } from "@/components/DisBaglanti";
export const metadata = pageMeta("Gizlilik politikası – Üniversite Yolu", "Üniversite Yolu'nda hangi bilgiler cihazında kalır, Google reklam çerezleri ne zaman çalışır ve onayını nasıl geri alırsın.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Gizlilik politikası</h1>
    <p>Üniversite Yolu üyelik, ad, T.C. kimlik numarası veya telefon istemez. Sıralaman ve tercih listen sunucularımıza gönderilmez.</p>
    <h2>Cihazında saklanan bilgiler</h2>
    <ul><li>Girdiğin başarı sıralaması ve seçtiğin puan türü</li><li>Tercih ve karşılaştırma listelerin</li><li>Görünüm tercihin ve çerez bildirimine verdiğin yanıt</li></ul>
    <p>Bunlar tarayıcının yerel depolama alanında tutulur. Tarayıcı verilerini temizlediğinde silinir. Ortak bilgisayarda işin bitince site verilerini temizlemeni öneririz.</p>
    <h2>Veri sorumlusu</h2>
    <p>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu Üniversite Yolu&apos;nun yöneticisidir. Sıralaman ve listelerin yalnızca kendi cihazında durur; biz bunlara erişemeyiz.</p>
    <h2>Barındırma kayıtları</h2>
    <p>Siteyi barındıran hizmet, güvenlik ve hata takibi için IP adresi ve tarayıcı türü gibi standart erişim kayıtları tutabilir. Bu kayıtlar sitenin güvenliğini sağlamak amacıyla, meşru menfaate dayanarak işlenir.</p>
    <h2>Ziyaret istatistiği</h2>
    <p>Kaç kişinin hangi sayfaları açtığını toplu olarak görmek için Cloudflare Web Analytics kullanıyoruz. Bu araç çerez veya yerel depolama kullanmaz, seni tanıyan bir kimlik oluşturmaz ve ziyaretlerini birbirine bağlamaz. Yalnızca açılan sayfa, gelinen site, tarayıcı ve cihaz türü, ülke ve sayfanın açılma süresi gibi bilgiler toplu sayılara dönüştürülür; kişisel profil çıkarılmaz ve reklam için kullanılmaz. Ayrıntılar için <DisBaglanti href="https://www.cloudflare.com/privacypolicy/">Cloudflare gizlilik politikasına</DisBaglanti> bakabilirsin.</p>
    <h2>Bize yazdığında</h2>
    {SITE.email
      ? <p>E-postayla yazarsan adresin ve mesajın yalnızca sana yanıt vermek ve bildirdiğin hatayı düzeltmek için kullanılır, üçüncü kişilerle paylaşılmaz.</p>
      : <p>Hata bildirimleri GitHub üzerinden alınır. GitHub&apos;da açtığın kayıt herkese açıktır ve GitHub&apos;ın kendi gizlilik koşullarına tabidir; oraya kişisel bilgi yazma.</p>}
    <h2>Reklamlar</h2>
    <p>Sitenin ücretsiz kalabilmesi için sayfalarda Google AdSense reklamları gösterilebilir. Reklam betiği ancak çerez bildiriminde “Kabul et”i seçersen yüklenir; “Reddet” dersen ya da hiç yanıt vermezsen yüklenmez ve reklam alanı çizilmez.{REKLAM ? "" : " Reklam alanları henüz açılmadı; açıldığında çerez bildirimi sana bu seçimi ayrıca soracak."}</p>
    <p>Onay verdiğinde Google dahil üçüncü taraf satıcılar, bu siteye ve başka sitelere yaptığın önceki ziyaretlere göre reklam sunmak için çerez kullanır. Google&apos;ın reklam çerezleri, Google&apos;ın ve iş ortaklarının sana bu siteye ve internetteki diğer sitelere yaptığın ziyaretlere göre reklam göstermesini sağlar. Bu sırada tarayıcın Google&apos;a IP adresi gibi teknik bilgiler gönderir ve bu veriler yurt dışındaki sunuculara aktarılabilir.</p>
    <ul><li>Kişiselleştirilmiş reklamları <DisBaglanti href="https://adssettings.google.com">Google Reklam Ayarları</DisBaglanti> sayfasından kapatabilirsin.</li>
      <li>Diğer üçüncü taraf satıcıların kişiselleştirilmiş reklam çerezlerini <DisBaglanti href="https://www.aboutads.info/choices">aboutads.info/choices</DisBaglanti> adresinden kapatabilirsin.</li>
      <li>Google&apos;ın, hizmetlerini kullanan sitelerdeki verileri nasıl kullandığı: <DisBaglanti href="https://policies.google.com/technologies/partner-sites">Google iş ortağı siteleri açıklaması</DisBaglanti>.</li></ul>
    <p>Verdiğin onayı istediğin zaman <Link href="/cerez-politikasi/#tercih">çerez tercihleri</Link> bölümünden geri alabilirsin; bu bağlantı her sayfanın altında da var.</p>
    <h2>Paylaşma düğmeleri</h2>
    <p>WhatsApp düğmesine bastığında listenin metni WhatsApp&apos;a aktarılır. Sen basmadıkça hiçbir bilgi gönderilmez.</p>
    <h2>Android uygulaması</h2>
    <p>Google Play&apos;deki Üniversite Yolu uygulaması bu siteyi Chrome üzerinden (Trusted Web Activity) açar. Uygulama kendi başına ayrıca veri toplamaz; sıralaman ve listelerin yine yalnızca cihazında durur. Çerez ve reklam tercihlerin sitedekiyle aynıdır ve aynı <Link href="/cerez-politikasi/#tercih">çerez tercihleri</Link> bölümünden değiştirilebilir.</p>
    <h2>Hakların</h2>
    <p>KVKK&apos;nin 11. maddesindeki haklarını (bilgi isteme, düzeltme, silme, itiraz) kullanmak için <Link href="/iletisim/">İletişim</Link> sayfasından bize ulaşabilirsin.</p>
    <p className="text-sm text-soluk">Son güncelleme: {GIZLILIK_GUNCELLEME}</p></article>;
}
