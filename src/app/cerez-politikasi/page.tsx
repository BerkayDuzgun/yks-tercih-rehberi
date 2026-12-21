import Link from "next/link";
import { OnayiSifirla } from "@/components/Kabuk";
import { REKLAM, YASAL_GUNCELLEME, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Çerez politikası – Üniversite Yolu", "Üniversite Yolu'nun kullandığı yerel depolama ve çerez türleri ile bunları yönetme yolları.", "/cerez-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Çerez politikası</h1>
    <h2>Gerekli depolama</h2>
    <p>Sıralaman, listelerin ve görünüm tercihin çerez yerine tarayıcının yerel depolamasında “yks:” ön ekiyle saklanır. Sitenin çalışması için gereklidir ve takip amacı taşımaz.</p>
    <p>Bağlantı yokken de açılabilmesi için sitenin kendi sayfaları ve program verileri tarayıcının önbelleğinde tutulur. Bu önbelleğe sana ait bilgi ve reklam içeriği yazılmaz.</p>
    <p>Ziyaret istatistiği için kullandığımız Cloudflare Web Analytics çerez ve yerel depolama kullanmaz; ayrıntısı <Link href="/gizlilik-politikasi/">gizlilik politikasında</Link>.</p>
    <h2>Reklam çerezleri</h2>
    {REKLAM
      ? <p>Google AdSense ve iş ortakları reklam göstermek ve ölçmek için çerez kullanır. Bu çerezler yalnızca çerez bandında “Kabul et”i seçtiğinde devreye girer; “Reddet” dersen reklam betiği hiç yüklenmez ve reklam alanı gösterilmez. Kişiselleştirilmiş reklamları <a href="https://adssettings.google.com">Google reklam ayarlarından</a> kapatabilirsin. Üçüncü taraf satıcılar ve reklam ağları da bu çerezleri kullanabilir.</p>
      : <p>Sitede şu anda reklam veya analiz çerezi bulunmuyor.</p>}
    <h2>Tercihini değiştirme</h2>
    <p>Kaydedilen tüm bilgileri tarayıcının site ayarlarından silebilirsin. Bu işlem tercih listeni de siler.</p>
    <OnayiSifirla />
    <p className="text-sm text-soluk">Son güncelleme: {YASAL_GUNCELLEME}</p></article>;
}
