import { OnayiSifirla } from "@/components/Kabuk";
import { REKLAM, YASAL_GUNCELLEME, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Çerez politikası – İstikamet YKS", "İstikamet YKS'nin kullandığı yerel depolama ve çerez türleri ile bunları yönetme yolları.", "/cerez-politikasi/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Çerez politikası</h1>
    <h2>Gerekli depolama</h2>
    <p>Sıralaman, listelerin ve görünüm tercihin çerez yerine tarayıcının yerel depolamasında “yks:” ön ekiyle saklanır. Sitenin çalışması için gereklidir ve takip amacı taşımaz.</p>
    <h2>Reklam çerezleri</h2>
    <p>{REKLAM ? "Google AdSense çerezleri yalnızca “Kabul et” seçeneğini kullandığında devreye girer." : "Sitede şu anda reklam veya analiz çerezi bulunmuyor."}</p>
    <h2>Tercihini değiştirme</h2>
    <p>Kaydedilen tüm bilgileri tarayıcının site ayarlarından silebilirsin. Bu işlem tercih listeni de siler.</p>
    <OnayiSifirla />
    <p className="text-sm text-soluk">Son güncelleme: {YASAL_GUNCELLEME}</p></article>;
}
