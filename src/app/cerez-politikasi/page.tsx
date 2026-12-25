import Link from "next/link";
import { OnayiSifirla } from "@/components/Kabuk";
import { REKLAM, YASAL_GUNCELLEME, pageMeta } from "@/lib/site";
import { DisBaglanti } from "@/components/DisBaglanti";
export const metadata = pageMeta("Çerez politikası – Üniversite Yolu", "Üniversite Yolu'nun kullandığı yerel depolama, Google reklam çerezleri ve onayını değiştirme yolları.", "/cerez-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Çerez politikası</h1>
    <h2>Gerekli depolama</h2>
    <p>Sıralaman, listelerin, görünüm tercihin ve çerez bildirimine verdiğin yanıt çerez yerine tarayıcının yerel depolamasında “yks:” ön ekiyle saklanır. Sitenin çalışması için gereklidir, sunucuya gönderilmez ve takip amacı taşımaz.</p>
    <p>Bağlantı yokken de açılabilmesi için sitenin kendi sayfaları ve program verileri tarayıcının önbelleğinde tutulur. Bu önbelleğe sana ait bilgi ve reklam içeriği yazılmaz.</p>
    <p>Ziyaret istatistiği için kullandığımız Cloudflare Web Analytics çerez ve yerel depolama kullanmaz; ayrıntısı <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.</p>
    <h2>Reklam çerezleri</h2>
    <p>Sayfalarda Google AdSense reklamları gösterilebilir. Google ve üçüncü taraf satıcılar reklam göstermek, ölçmek ve önceki ziyaretlerine göre kişiselleştirmek için çerez kullanır. Bu çerezler yalnızca çerez bildiriminde “Kabul et”i seçtiğinde devreye girer; “Reddet” dersen reklam betiği hiç yüklenmez ve reklam alanı gösterilmez.{REKLAM ? "" : " Reklam alanları henüz açılmadı; şu an çerez bildirimi yalnızca bilgi verir, reklam alanları açıldığında seçimini ayrıca soracak."}</p>
    <p>Kişiselleştirilmiş reklamları <DisBaglanti href="https://adssettings.google.com">Google Reklam Ayarları</DisBaglanti> sayfasından, diğer satıcılarınkini <DisBaglanti href="https://www.aboutads.info/choices">aboutads.info/choices</DisBaglanti> adresinden kapatabilirsin. Google&apos;ın verileri nasıl kullandığı <DisBaglanti href="https://policies.google.com/technologies/partner-sites">Google iş ortağı siteleri açıklamasında</DisBaglanti> anlatılır.</p>
    <h2 id="tercih">Çerez tercihin</h2>
    <p>Verdiğin yanıtı aşağıdaki düğmeyle sıfırlayabilirsin; çerez bildirimi yeniden çıkar ve seçimini baştan yaparsın. Kabul ettikten sonra reddedersen reklam betiği bir sonraki sayfa açılışından itibaren yüklenmez. Bu bölüme her sayfanın altındaki “Çerez tercihleri” bağlantısıyla gelebilirsin.</p>
    <OnayiSifirla />
    <p>Kaydedilen tüm bilgileri tarayıcının site ayarlarından da silebilirsin. Bu işlem tercih listeni de siler.</p>
    <p className="text-sm text-soluk">Son güncelleme: {YASAL_GUNCELLEME}</p></article>;
}
