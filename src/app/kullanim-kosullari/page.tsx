import { YASAL_GUNCELLEME, pageMeta } from "@/lib/site";
export const metadata = pageMeta("Kullanım koşulları ve sorumluluk reddi – Üniversite Yolu", "Üniversite Yolu resmî bir ÖSYM veya YÖK hizmeti değildir. Kullanım koşulları ve sorumluluk reddi.", "/kullanim-kosullari/");
export default function Sayfa() {
  return <article className="yazi"><p className="ust">Yasal</p><h1>Kullanım koşulları</h1>
    <h2>Resmî bir site değildir</h2>
    <p><strong>Üniversite Yolu&apos;nun ÖSYM, YÖK, Millî Eğitim Bakanlığı veya herhangi bir üniversiteyle resmî bağı yoktur.</strong> Burada hazırladığın liste bir taslaktır ve hiçbir kuruma iletilmez. Tercih işlemleri yalnızca ÖSYM Aday İşlemleri Sistemi üzerinden yapılır.</p>
    <h2>Sorumluluk reddi</h2>
    <p>Veriler bilgilendirme amacıyla resmî dosyalardan derlenir. Aktarım hatası, sonradan yapılan kılavuz düzeltmesi veya güncelleme gecikmesi olabilir. Tercihini kesinleştirmeden önce program kodunu, koşulları ve kontenjanı güncel ÖSYM kılavuzundan kontrol etmek senin sorumluluğundadır. Bu sitedeki bilgiyle ÖSYM'nin kılavuzu ve duyuruları arasında fark olursa her zaman ÖSYM'nin yayımladığı bilgiler geçerlidir.</p>
    <p>Güvenli, Hedef ve İddialı etiketleri geçmiş sıralamalara dayanır. Yerleşme sözü, tahmin hizmeti veya profesyonel danışmanlık değildir.</p>
    <h2>Kullanım</h2>
    <p>Siteyi kişisel tercih hazırlığın için ücretsiz kullanabilirsin. Hizmeti aksatacak yoğunlukta otomatik istek gönderilmemelidir. Bu koşullar değişebilir; güncel hâli her zaman bu sayfadadır.</p>
    <p className="text-sm text-soluk">Son güncelleme: {YASAL_GUNCELLEME}</p></article>;
}
