import { SITE, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Gizlilik politikası – YKS Pusula", "YKS Pusula'da hangi bilgiler cihazında saklanır, hangileri üçüncü taraflarla paylaşılır.", "/gizlilik-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><h1>Gizlilik politikası</h1>
    <p>YKS Pusula üyelik, ad, T.C. kimlik numarası veya telefon istemez. Sıralaman ve tercih listen sunucularımıza gönderilmez.</p>
    <h2>Cihazında saklanan bilgiler</h2>
    <ul><li>Girdiğin başarı sıralaması ve seçtiğin puan türü</li><li>Tercih ve karşılaştırma listelerin</li><li>Görünüm ve çerez tercihin</li></ul>
    <p>Bunlar tarayıcının yerel depolama alanında tutulur. Tarayıcı verilerini temizlediğinde silinir. Ortak bilgisayarda işin bitince site verilerini temizlemeni öneririz.</p>
    <h2>Barındırma kayıtları</h2>
    <p>Siteyi barındıran hizmet, güvenlik ve hata takibi için IP adresi ve tarayıcı türü gibi standart erişim kayıtları tutabilir.</p>
    <h2>Reklam ve analiz</h2>
    {SITE.adClient
      ? <p>Onay verirsen Google AdSense reklam göstermek ve ölçmek için çerez kullanabilir. Google ve iş ortakları önceki ziyaretlerine göre reklam sunabilir. Kişiselleştirmeyi <a href="https://adssettings.google.com">Google reklam ayarlarından</a> kapatabilirsin. Onay vermezsen reklam betiği yüklenmez.</p>
      : <p>Şu anda reklam veya analiz aracı kullanılmıyor. İleride eklenirse bu sayfa güncellenir ve gerekli onay ayrıca istenir.</p>}
    <h2>Paylaşma düğmeleri</h2>
    <p>WhatsApp düğmesine bastığında listenin metni WhatsApp&apos;a aktarılır. Sen basmadıkça hiçbir bilgi gönderilmez.</p></article>;
}
