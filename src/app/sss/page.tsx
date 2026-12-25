import { Fragment } from "react";
import { KAYNAK_YILI, yillariCoz } from "@/lib/kaynakYili";
import Link from "next/link";
import { JsonLd } from "@/components/Acilis";
import { AdSlot } from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";
import { SSS_BAGLANTI, SSS_CEVAP } from "@/lib/takvim";
export const metadata = pageMeta("YKS tercih rehberi ve sık sorulan sorular – Üniversite Yolu", "Kaç tercih yapılır, sıralama mı puan mı önemli, başarı sırası barajları ve ek yerleştirme: YKS tercih döneminin temel soruları.", "/sss/");

const SORULAR: [string, string][] = [["2027 YKS ne zaman, başvurular hangi tarihte?", SSS_CEVAP], ...yillariCoz<[string, string][]>([
  ["Puanıma mı, başarı sıralamama mı bakmalıyım?", "Önce başarı sıralamana bak. Sınavın zorluğu her yıl değiştiği için örneğin aynı puan bir yıl 60 bininci, ertesi yıl 90 bininci sıraya denk gelebilir. Sıralama ise seni aynı yıl yarışan adaylara göre konumlandırır ve yıllar arasında daha tutarlı bir ölçü verir."],
  ["YKS'de kaç tercih yapabilirim?", "Merkezî yerleştirmede en fazla 24 tercih yapabilirsin. 24 satırın tamamını doldurmak zorunda değilsin. Kazansan bile kaydolmayacağın bir programı listene yazmamalısın."],
  ["Tercihlerimi hangi sırayla yazmalıyım?", "En çok istediğin programdan başlayarak istek sırana göre yaz. ÖSYM kılavuzu da bunu önerir. Yerleştirme listenin başından başlar ve puanının yettiği ilk programa yerleşirsin; bu yüzden daha çok istediğin bir programı alta yazmak sana avantaj sağlamaz."],
  ["Güvenli, Hedef ve İddialı etiketleri nasıl hesaplanıyor?", "Programın {Y-1:da}ki son yerleşen sırasını senin sıranla karşılaştırıyoruz. Son sıra seninkinden en az yüzde 15 gerideyse Güvenli, yüzde 5 önde ile yüzde 15 geride arasındaysa Hedef, daha öndeyse İddialı yazar. Bu yalnızca geçmişe dayalı bir yön göstergesidir; kontenjan ve talep değişince sonuç da değişir. Hesaplama sayfasında yerleştirme puanını kesin olarak girdiysen (yerleştirme puanını ya da sınav puanınla diploma notunu yazarak), kartlarda bu puanın programın {Y} taban puanından kaç puan yüksek ya da düşük olduğu da yazar. Taban puan, ÖSYM tablosunda programın genel kontenjan en küçük puanıdır ve bu bir yerleştirme puanıdır; bu yüzden OBP eklenmemiş sınav puanınla değil, diploma notu katkısı eklenmiş yerleştirme puanınla karşılaştırılır. Netlerden hesaplanan puan tahmini olduğu için karşılaştırılmaz. Sıra Güvenli dediği hâlde puanın {Y} tabanının altındaysa etiketin yanında “Puanın {Y} tabanının altında, dikkat” uyarısı çıkar ve “Önce güvenliler” diziliminde bu programlar güvenlilerin sonuna alınır."],
  ["Neden {Y} taban puanı var ama {Y} başarı sırası yok?", "ÖSYM'nin {Y} yerleştirme puan tabloları kontenjan, yerleşen sayısı, en küçük ve en büyük puanı içeriyor, başarı sırasını içermiyor. Sıra bilgisini tercih kılavuzlarından alıyoruz ve her kılavuzda bir önceki yılın sırası yayımlanıyor: {Y-1} sırası {Y} kılavuzundan, {Y-2} sırası {Y-1} kılavuzundan. Program ayrıntısındaki “Geçmiş yıllar” sekmesinde ikisini yan yana görürsün. Tahmini bir sıra üretmek yerine yılı açıkça belirtiyoruz."],
  ["Bazı bölümlerde başarı sırası şartı var mı?", "Evet. {Y} kılavuzuna göre programın puan türündeki ek puansız başarı sıran şu sınırların içinde olmalı: tıp 50 bin, diş hekimliği 80 bin, hukuk (EA) ve eczacılık 100 bin, mimarlık 250 bin, mühendislik ve öğretmenlik (rehberlik dâhil) 300 bin. Ziraat, orman ve su ürünleri fakültelerindeki bazı mühendislikler bu şartın dışındadır. Vakıf üniversiteleri ve bazı programlar daha sıkı sınır koyabilir (örneğin bazı hukuk programlarında 50 bin). Özel yetenekle öğrenci alan öğretmenliklerde TYT'de 800 bin şartı vardır. Programın ayrıntı penceresindeki koşulları mutlaka oku."],
  ["Bu yıl yerleşirsem gelecek yıl puanım düşer mi?", "{Y}-YKS ile bir programa (ek yerleştirme dâhil) yerleşip {Y+1:da} yeniden sınava girersen ortaöğretim başarı puanının çarpıldığı katsayı yarıya düşer. Bu nedenle gitmeyeceğin bir programı “boş kalmasın” diye yazmak sonraki yılını olumsuz etkileyebilir."],
  ["Ek yerleştirmeye kimler başvurabilir?", "Merkezî yerleştirmede bir programa yerleşen adaylar, kayıt yaptırmasalar bile ek yerleştirmeye başvuramaz. Ek yerleştirmede ayrıca programın ilk yerleştirmedeki en küçük puanının altında puanı olan adaylar yerleştirilmez."],
  ["Burslu, %50 indirimli ve ücretli programlar farklı tercih mi sayılır?", "Evet. Aynı bölümün her ücret seçeneğinin ayrı ÖSYM kodu, kontenjanı ve taban puanı vardır. Listene eklerken program adının sonundaki ifadeyi ve kodu kontrol et. Bursun hangi koşullarda süreceğini üniversiteden öğren."],
  ["“Kontenjan dolmadı” notu ne anlatıyor?", "O yıl programa kontenjandan az aday yerleşmiş demektir. Bu durumda taban puan, yerleşen son adayın puanıdır ama rekabetle oluşmamıştır: şartları sağlayan daha düşük puanlı bir aday tercih etseydi o da yerleşebilirdi. Böyle bir tabanı sınır gibi okuma ve ertesi yıl talep artarsa yükselebileceğini hesaba kat."],
  ["Özel kontenjanlar da burada var mı?", "Hayır. Veriler yalnızca genel kontenjana aittir (okul birincisi, 34 yaş üstü kadın, şehit yakını ve gazi gibi özel kontenjanlar dahil değil). Bu kontenjanlardan birine başvurabiliyorsan taban ve sıraları ÖSYM'nin ilgili tablolarından ayrıca kontrol et."],
  ["Yeni açılan programları nasıl ayırt ederim?", "Kılavuzda {Y:da} yeni açılan diye işaretlenen programlarda “{Y:da} yeni açılan” etiketi görürsün. {Y-2:da} öğrenci alıp {Y-1:da} açılmayan, {Y:da} yeniden açılan programlarda ise “{Y-1:da} yoktu, {Y:da} yeniden açıldı” yazar; bunların {Y-2} verisi geçmiş sekmesinde görünür. Bunların {Y-1} başarı sırası yoktur, ilk yılın tabanı da tek başına güvenilir bir ölçü değildir. Bu yüzden sıralamada kontenjanı dolmayan programlarla birlikte en alta alınırlar ve Güvenli, Hedef ya da İddialı etiketi almazlar."],
  ["Üniversite veya bölüm kısaltmasıyla arayabilir miyim?", "Evet, kesin karşılığı olan kısaltmalar tanınır: ODTÜ, İTÜ, YTÜ, BOUN (Boğaziçi), KTÜ (Karadeniz Teknik), DEÜ (Dokuz Eylül); bölümlerde YBS (Yönetim Bilişim Sistemleri), PDR (Rehberlik ve Psikolojik Danışmanlık), CENG (Bilgisayar Mühendisliği), EEM (Elektrik-Elektronik Mühendisliği) ve Tıp. EÜ gibi birden çok üniversiteye karşılık gelen kısaltmalar tek bir okula bağlanmaz; Ege, Erciyes, Erzurum Teknik gibi eşleşenlerin hepsi listelenir."],
  ["Tercih listesindeki denge notları ne anlatıyor?", "Listende hiç Güvenli tercih yoksa, tercihlerinin tamamında geçen yıl son yerleşen senden daha iyi sıradaysa ya da sıran bir programın başarı sırası barajını aşıyorsa listenin üstünde kısa bir not görürsün. Baraj notu kesindir: o programa bu sırayla yerleşemezsin. Diğerleri geçmiş veriye dayalı uyarılardır ve açıkta kalma ihtimaline dikkat çeker. Sıranı girmediğin puan türlerinde denge hesaplanamaz; not bunu da söyler."],
  ["Siteyi telefonuma uygulama gibi ekleyebilir miyim?", "Evet. iPhone'da siteyi Safari'de aç, Paylaş düğmesine dokun ve “Ana Ekrana Ekle”yi seç. Android'de Chrome menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”ye dokun. Tercih listen, deneme kayıtların ve daha önce açtığın puan türlerinin verisi bağlantı yokken de açılır. Liste cihazda ve tarayıcıda saklandığı için iPhone'da ana ekrandan açılan sürümün listesi Safari'dekinden ayrı olabilir."],
  ["Bir programda neden sıra veya puan yerine çizgi görüyorum?", "Çizgi, resmî tabloda o bilginin bulunmadığını gösterir. Program {Y:da} yeni açılmış olabilir ya da {Y-1:da} kontenjanı dolmadığı için ÖSYM bir başarı sırası yayımlamamış olabilir. Geçen yılki kod başka bir programa ait olduğunda da geçmiş bilgiyi göstermiyoruz. Eksik bilgiyi tahminle doldurmuyoruz."],
])];
/** Cevaptaki bu ifade takvim sayfasına bağlanır; görünen metin FAQPage cevabıyla birebir aynı kalır */
const bagla = (a: string) => { const i = a.indexOf(SSS_BAGLANTI); return i < 0 ? a : <>{a.slice(0, i)}<Link prefetch={false} href="/takvim/">{SSS_BAGLANTI}</Link>{a.slice(i + SSS_BAGLANTI.length)}</>; };

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <p className="ust">Rehber · {KAYNAK_YILI} kılavuzu</p>
      <h1>YKS tercih rehberi</h1>
      <p>Tercih döneminde en çok karıştırılan konular. Kurallar ÖSYM&apos;nin {KAYNAK_YILI} tercih kılavuzuna göre yazıldı; yeni yılın kılavuzu yayımlanınca onu esas al. Konu konu, kaynak sayfalarıyla anlatım için <Link prefetch={false} href="/rehber/">rehber yazılarına</Link> bak.</p>
      {SORULAR.map(([q, a], i) => <Fragment key={q}>
        <section><h2>{q}</h2><p>{bagla(a)}</p></section>
        {(i === 4 || i === 9) && <AdSlot yer="icerik" />}
      </Fragment>)}
    </article>
  );
}
