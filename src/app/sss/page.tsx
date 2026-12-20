import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("YKS tercih rehberi ve sık sorulan sorular – YKS Pusula", "Kaç tercih yapılır, sıralama mı puan mı önemli, başarı sırası barajları ve ek yerleştirme: YKS tercih döneminin temel soruları.", "/sss/");

const SORULAR: [string, string][] = [
  ["Puanıma mı, başarı sıralamama mı bakmalıyım?", "Önce başarı sıralamana bak. Sınavın zorluğu her yıl değiştiği için aynı puan bir yıl 60 bininci, ertesi yıl 90 bininci sıraya denk gelebilir. Sıralama ise seni aynı yıl yarışan adaylara göre konumlandırır ve yıllar arasında daha tutarlı bir ölçü verir."],
  ["YKS'de kaç tercih yapabilirim?", "Merkezî yerleştirmede en fazla 24 tercih yapabilirsin. 24 satırın tamamını doldurmak zorunda değilsin. Kazansan bile kaydolmayacağın bir programı listene yazmamalısın."],
  ["Tercihlerimi hangi sırayla yazmalıyım?", "En çok istediğin programdan başlayarak istek sırana göre yaz. ÖSYM kılavuzu da bunu önerir. Yerleştirme listenin başından başlar ve puanının yettiği ilk programa yerleşirsin; bu yüzden daha çok istediğin bir programı alta yazmak sana avantaj sağlamaz."],
  ["Güvenli, Hedef ve Sürpriz etiketleri nasıl hesaplanıyor?", "Programın 2025'teki son yerleşen sırasını senin sıranla karşılaştırıyoruz. Son sıra seninkinden en az yüzde 15 gerideyse Güvenli, yüzde 5 önde ile yüzde 15 geride arasındaysa Hedef, daha öndeyse Sürpriz yazar. Bu yalnızca geçmişe dayalı bir yön göstergesidir; kontenjan ve talep değişince sonuç da değişir."],
  ["Neden 2026 taban puanı var ama 2026 başarı sırası yok?", "ÖSYM'nin 2026 yerleştirme puan tabloları kontenjan, yerleşen sayısı, en küçük ve en büyük puanı içeriyor, başarı sırasını içermiyor. Sıra bilgisini 2026 tercih kılavuzundan alıyoruz ve orada bir önceki yılın, yani 2025'in sırası yayımlanıyor. Tahmini bir sıra üretmek yerine yılı açıkça belirtiyoruz."],
  ["Bazı bölümlerde başarı sırası şartı var mı?", "Evet. 2026 kılavuzunda genel şartlar şöyle: tıp için ilk 50 bin, diş hekimliği için 80 bin, hukuk ve eczacılık için 100 bin, mimarlık için 250 bin, mühendislik ve öğretmenlik için 300 bin. Ziraat ve orman gibi alanlardaki bazı mühendislikler bu şartın dışındadır, bazı üniversiteler ise daha sıkı şart koyar. Programın ayrıntı penceresindeki koşulları mutlaka oku."],
  ["Bu yıl yerleşirsem gelecek yıl puanım düşer mi?", "2026-YKS ile bir programa yerleşip 2027'de yeniden sınava girersen ortaöğretim başarı puanının çarpıldığı katsayı yarıya düşer. Bu nedenle gitmeyeceğin bir programı “boş kalmasın” diye yazmak sonraki yılını olumsuz etkileyebilir."],
  ["Ek yerleştirmeye kimler başvurabilir?", "Merkezî yerleştirmede bir programa yerleşen adaylar, kayıt yaptırmasalar bile ek yerleştirmeye başvuramaz. Ek yerleştirmede ayrıca programın ilk yerleştirmedeki en küçük puanının altında puanı olan adaylar yerleştirilmez."],
  ["Burslu, %50 indirimli ve ücretli programlar farklı tercih mi sayılır?", "Evet. Aynı bölümün her ücret seçeneğinin ayrı ÖSYM kodu, kontenjanı ve taban puanı vardır. Listene eklerken program adının sonundaki ifadeyi ve kodu kontrol et. Bursun hangi koşullarda süreceğini üniversiteden öğren."],
  ["Bir programda neden sıra veya puan yerine çizgi görüyorum?", "Çizgi, resmî tabloda o bilginin bulunmadığını gösterir. Program yeni açılmış olabilir, genel kontenjana kimse yerleşmemiş olabilir ya da geçen yılki kod başka bir programa ait olabilir. Bu durumlarda eksik bilgiyi tahminle doldurmuyoruz."],
];

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: SORULAR.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <article className="yazi">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1>YKS tercih rehberi</h1>
      <p>Tercih döneminde en çok karıştırılan konular. Kurallar ÖSYM&apos;nin 2026 tercih kılavuzuna göre yazıldı; yeni yılın kılavuzu yayımlanınca onu esas al.</p>
      {SORULAR.map(([q, a]) => <section key={q}><h2>{q}</h2><p>{a}</p></section>)}
    </article>
  );
}
