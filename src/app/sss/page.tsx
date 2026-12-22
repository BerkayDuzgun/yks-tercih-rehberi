import { Fragment } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/Acilis";
import { AdSlot } from "@/components/AdSlot";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("YKS tercih rehberi ve sık sorulan sorular – Üniversite Yolu", "Kaç tercih yapılır, sıralama mı puan mı önemli, başarı sırası barajları ve ek yerleştirme: YKS tercih döneminin temel soruları.", "/sss/");

const SORULAR: [string, string][] = [
  ["Puanıma mı, başarı sıralamama mı bakmalıyım?", "Önce başarı sıralamana bak. Sınavın zorluğu her yıl değiştiği için örneğin aynı puan bir yıl 60 bininci, ertesi yıl 90 bininci sıraya denk gelebilir. Sıralama ise seni aynı yıl yarışan adaylara göre konumlandırır ve yıllar arasında daha tutarlı bir ölçü verir."],
  ["YKS'de kaç tercih yapabilirim?", "Merkezî yerleştirmede en fazla 24 tercih yapabilirsin. 24 satırın tamamını doldurmak zorunda değilsin. Kazansan bile kaydolmayacağın bir programı listene yazmamalısın."],
  ["Tercihlerimi hangi sırayla yazmalıyım?", "En çok istediğin programdan başlayarak istek sırana göre yaz. ÖSYM kılavuzu da bunu önerir. Yerleştirme listenin başından başlar ve puanının yettiği ilk programa yerleşirsin; bu yüzden daha çok istediğin bir programı alta yazmak sana avantaj sağlamaz."],
  ["Güvenli, Hedef ve İddialı etiketleri nasıl hesaplanıyor?", "Programın 2025'teki son yerleşen sırasını senin sıranla karşılaştırıyoruz. Son sıra seninkinden en az yüzde 15 gerideyse Güvenli, yüzde 5 önde ile yüzde 15 geride arasındaysa Hedef, daha öndeyse İddialı yazar. Bu yalnızca geçmişe dayalı bir yön göstergesidir; kontenjan ve talep değişince sonuç da değişir."],
  ["Neden 2026 taban puanı var ama 2026 başarı sırası yok?", "ÖSYM'nin 2026 yerleştirme puan tabloları kontenjan, yerleşen sayısı, en küçük ve en büyük puanı içeriyor, başarı sırasını içermiyor. Sıra bilgisini tercih kılavuzlarından alıyoruz ve her kılavuzda bir önceki yılın sırası yayımlanıyor: 2025 sırası 2026 kılavuzundan, 2024 sırası 2025 kılavuzundan. Program ayrıntısındaki “Geçmiş yıllar” sekmesinde ikisini yan yana görürsün. Tahmini bir sıra üretmek yerine yılı açıkça belirtiyoruz."],
  ["Bazı bölümlerde başarı sırası şartı var mı?", "Evet. 2026 kılavuzuna göre programın puan türündeki ek puansız başarı sıran şu sınırların içinde olmalı: tıp 50 bin, diş hekimliği 80 bin, hukuk (EA) ve eczacılık 100 bin, mimarlık 250 bin, mühendislik ve öğretmenlik (rehberlik dâhil) 300 bin. Ziraat, orman ve su ürünleri fakültelerindeki bazı mühendislikler bu şartın dışındadır. Vakıf üniversiteleri ve bazı programlar daha sıkı sınır koyabilir (örneğin bazı hukuk programlarında 50 bin). Özel yetenekle öğrenci alan öğretmenliklerde TYT'de 800 bin şartı vardır. Programın ayrıntı penceresindeki koşulları mutlaka oku."],
  ["Bu yıl yerleşirsem gelecek yıl puanım düşer mi?", "2026-YKS ile bir programa (ek yerleştirme dâhil) yerleşip 2027'de yeniden sınava girersen ortaöğretim başarı puanının çarpıldığı katsayı yarıya düşer. Bu nedenle gitmeyeceğin bir programı “boş kalmasın” diye yazmak sonraki yılını olumsuz etkileyebilir."],
  ["Ek yerleştirmeye kimler başvurabilir?", "Merkezî yerleştirmede bir programa yerleşen adaylar, kayıt yaptırmasalar bile ek yerleştirmeye başvuramaz. Ek yerleştirmede ayrıca programın ilk yerleştirmedeki en küçük puanının altında puanı olan adaylar yerleştirilmez."],
  ["Burslu, %50 indirimli ve ücretli programlar farklı tercih mi sayılır?", "Evet. Aynı bölümün her ücret seçeneğinin ayrı ÖSYM kodu, kontenjanı ve taban puanı vardır. Listene eklerken program adının sonundaki ifadeyi ve kodu kontrol et. Bursun hangi koşullarda süreceğini üniversiteden öğren."],
  ["“Kontenjan dolmadı” notu ne anlatıyor?", "O yıl programa kontenjandan az aday yerleşmiş demektir. Bu durumda taban puan, yerleşen son adayın puanıdır ama rekabetle oluşmamıştır: şartları sağlayan daha düşük puanlı bir aday tercih etseydi o da yerleşebilirdi. Böyle bir tabanı sınır gibi okuma ve ertesi yıl talep artarsa yükselebileceğini hesaba kat."],
  ["Özel kontenjanlar da burada var mı?", "Hayır. Veriler yalnızca genel kontenjana aittir (okul birincisi, depremzede, 34 yaş üstü kadın gibi özel kontenjanlar dahil değil). Bu kontenjanlardan birine başvurabiliyorsan taban ve sıraları ÖSYM'nin ilgili tablolarından ayrıca kontrol et."],
  ["Yeni açılan programları nasıl ayırt ederim?", "Kılavuzda 2026'da yeni açılan diye işaretlenen programlarda “2026'da yeni açılan” etiketi görürsün. 2024'te öğrenci alıp 2025'te açılmayan, 2026'da yeniden açılan programlarda ise “2025'te yoktu, 2026'da yeniden açıldı” yazar; bunların 2024 verisi geçmiş sekmesinde görünür. Bunların 2025 başarı sırası yoktur, ilk yılın tabanı da tek başına güvenilir bir ölçü değildir. Bu yüzden sıralamada kontenjanı dolmayan programlarla birlikte en alta alınırlar ve Güvenli, Hedef ya da İddialı etiketi almazlar."],
  ["Üniversite veya bölüm kısaltmasıyla arayabilir miyim?", "Evet, kesin karşılığı olan kısaltmalar tanınır: ODTÜ, İTÜ, YTÜ, BOUN (Boğaziçi), KTÜ (Karadeniz Teknik), DEÜ (Dokuz Eylül); bölümlerde YBS (Yönetim Bilişim Sistemleri), PDR (Rehberlik ve Psikolojik Danışmanlık), CENG (Bilgisayar Mühendisliği), EEM (Elektrik-Elektronik Mühendisliği) ve Tıp. EÜ gibi birden çok üniversiteye karşılık gelen kısaltmalar tek bir okula bağlanmaz; Ege, Erciyes, Erzurum Teknik gibi eşleşenlerin hepsi listelenir."],
  ["Tercih listesindeki denge notları ne anlatıyor?", "Listende hiç Güvenli tercih yoksa, tercihlerinin tamamında geçen yıl son yerleşen senden daha iyi sıradaysa ya da sıran bir programın başarı sırası barajını aşıyorsa listenin üstünde kısa bir not görürsün. Baraj notu kesindir: o programa bu sırayla yerleşemezsin. Diğerleri geçmiş veriye dayalı uyarılardır ve açıkta kalma ihtimaline dikkat çeker. Sıranı girmediğin puan türlerinde denge hesaplanamaz; not bunu da söyler."],
  ["Siteyi telefonuma uygulama gibi ekleyebilir miyim?", "Evet. iPhone'da siteyi Safari'de aç, Paylaş düğmesine dokun ve “Ana Ekrana Ekle”yi seç. Android'de Chrome menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”ye dokun. Tercih listen, deneme kayıtların ve daha önce açtığın puan türlerinin verisi bağlantı yokken de açılır. Liste cihazda ve tarayıcıda saklandığı için iPhone'da ana ekrandan açılan sürümün listesi Safari'dekinden ayrı olabilir."],
  ["Bir programda neden sıra veya puan yerine çizgi görüyorum?", "Çizgi, resmî tabloda o bilginin bulunmadığını gösterir. Program 2026'da yeni açılmış olabilir ya da 2025'te kontenjanı dolmadığı için ÖSYM bir başarı sırası yayımlamamış olabilir. Geçen yılki kod başka bir programa ait olduğunda da geçmiş bilgiyi göstermiyoruz. Eksik bilgiyi tahminle doldurmuyoruz."],
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <JsonLd veri={ld} />
      <p className="ust">Rehber · 2026 kılavuzu</p>
      <h1>YKS tercih rehberi</h1>
      <p>Tercih döneminde en çok karıştırılan konular. Kurallar ÖSYM&apos;nin 2026 tercih kılavuzuna göre yazıldı; yeni yılın kılavuzu yayımlanınca onu esas al. Konu konu, kaynak sayfalarıyla anlatım için <Link prefetch={false} href="/rehber/">rehber yazılarına</Link> bak.</p>
      {SORULAR.map(([q, a], i) => <Fragment key={q}>
        <section><h2>{q}</h2><p>{a}</p></section>
        {(i === 4 || i === 9) && <AdSlot yer="icerik" />}
      </Fragment>)}
    </article>
  );
}
