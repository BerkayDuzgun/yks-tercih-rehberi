/**
 * Rehber yazıları. Her bölüm yalnızca elimizdeki ÖSYM belgelerinde birebir yazan kurala dayanır; kaynak satırı
 * belge adı, kabul tarihi ve basılı sayfayı verir. Belgede bulunmayan kural (ör. baraj puanı, ek yerleştirme tarihi) yazılmaz.
 * Kaynak metinler: data/raw/yks2026_kilavuz.pdf, data/raw/sb/*.pdf (DATA_SOURCES.md).
 */
import { yillariCoz } from "./kaynakYili";

export const BELGE = yillariCoz({
  K: "{Y}-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu (ÖSYM; YÖK Genel Kurulu kabulü 16.07.2026)",
  B: "{Y}-YKS Kılavuzu (ÖSYM başvuru kılavuzu; YÖK Genel Kurulu kabulü 05.02.2026)",
  Y: "{Y}-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler (ÖSYM; belgede yayım tarihi yok)",
} as const);
type Belge = keyof typeof BELGE;
export interface Bolum { baslik: string; metin: string[]; kaynak: [Belge, string][]; /** başlık, değer satırları */ tablo?: [string, string][]; tabloBaslik?: [string, string] }
export interface Yazi {
  slug: string; baslik: string; h1: string; aciklama: string; giris: string; bolumler: Bolum[];
  /** Sayfada görünen kısa soru-cevaplar: FAQPage yalnızca bunlardan üretilir */
  sorular: [string, string][];
  ilgili: [string, string][];
}

export const YAZILAR: Yazi[] = yillariCoz<Yazi[]>([
  {
    slug: "yks-tercihi-nasil-yapilir",
    baslik: "YKS tercihi nasıl yapılır? {Y} adım adım",
    h1: "YKS tercihi nasıl yapılır?",
    aciklama: "YKS tercihi nereden, ne zaman ve nasıl yapılır? 24 tercih, yerleştirme sırası, eşit puan, koşullar ve kayıt: {Y} kılavuzundan kaynaklı özet.",
    giris: "Tercih dönemi kısa ve geri dönüşü yok. Aşağıdaki her madde ÖSYM'nin {Y} belgelerinden alındı; yeni yılın kılavuzu yayımlanınca tarihleri ve kuralları ondan kontrol et.",
    bolumler: [
      { baslik: "Ne zaman ve nereden?", metin: [
        "{Y:da} tercih süresi 29 Temmuz–10 Ağustos arasındaydı. Tercihler yalnızca internetten, T.C. kimlik numaran ve şifrenle ÖSYM'nin ais.osym.gov.tr adresinden yapılır; posta, faks veya e-postayla tercih bildirilemez.",
        "Süre içinde tercihlerini istediğin kadar değiştirebilirsin. İşlemin bittiğinde ekranda “{Y}-YKS Tercihleriniz ÖSYM'ye bildirilmiştir.” yazısını görmelisin. Süre dolduktan sonra değişiklik yapılamaz."],
        kaynak: [["K", "kapak ve s.1, s.4"]] },
      { baslik: "Kaç tercih, hangi programlar?", metin: [
        "En fazla 24 tercih yapabilirsin; hepsini doldurmak zorunlu değil. TYT puanın hesaplandıysa ön lisans programlarını (Tablo 3), ilgili puan türünde (SAY, EA, SÖZ, DİL) puanın hesaplandıysa o türdeki lisans programlarını (Tablo 4) tercih edebilirsin."],
        kaynak: [["K", "s.3"]] },
      { baslik: "Yerleştirme nasıl işler?", metin: [
        "Bir programa, onu listesine yazan adaylar arasından yerleştirme puanı yüksek olan önce yerleşir. Sen de puanının yettiği en üst tercihine yerleşirsin; altındaki tercihler işleme alınmaz. Yerleştiğin programı sonradan daha düşük puanlı başka bir programla değiştiremezsin.",
        "Puanlar eşitse önce ilgili sınav puanı (örneğin SAY) yüksek olana, sonra o programı daha üst sırada yazana, sonra OBP'si yüksek olana, en son yaşı küçük olana öncelik verilir."],
        kaynak: [["K", "s.3, s.7"]] },
      { baslik: "Koşulları kendin kontrol et", metin: [
        "ÖSYM, tercih ettiğin programların bazı koşullarını karşılayıp karşılamadığını kontrol etmez. Yerleştirmeden önce yapılan kontrollerde koşulunu taşımadığın tespit edilen tercihlerin geçersiz sayılır; tespit edilemeyen bir programa puanın yettiği için yerleşsen bile kaydın yapılmaz. Başarı sırası şartı gibi bazı koşullar ise kesin uygulanır. Bu yüzden programın ayrıntısındaki koşul maddelerini mutlaka oku."],
        kaynak: [["K", "s.3"]] },
      { baslik: "Sonuç ve kayıt", metin: [
        "Sonuçlar sonuc.osym.gov.tr ve ÖSYM'nin mobil uygulamasından duyurulur. {Y:da} kayıtlar 24–28 Ağustos, elektronik kayıtlar 24–26 Ağustos arasındaydı."],
        kaynak: [["K", "s.9"]] },
    ],
    sorular: [
      ["YKS'de kaç tercih yapılır?", "En fazla 24 tercih yapılır; 24 satırın hepsini doldurmak zorunlu değildir ({Y}-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu, s.3)."],
      ["Tercih süresi bitince değişiklik yapabilir miyim?", "Hayır. Tercih süresi tamamlandıktan sonra tercihlerde değişiklik yapılamaz ({Y} kılavuzu, s.4)."],
      ["Puanlar eşitse kim yerleşir?", "Sırasıyla ilgili sınav puanı yüksek olan, programı daha üst tercihinde yazan, OBP'si yüksek olan ve yaşı küçük olan aday öne geçer ({Y} kılavuzu, s.7)."],
    ],
    ilgili: [["/", "Sıralamana göre program ara"], ["/tercihlerim/", "24'lük tercih listeni hazırla"], ["/rehber/24-tercih-nasil-siralanir/", "24 tercih nasıl sıralanır?"]],
  },
  {
    slug: "basari-sirasi-ve-taban-puan",
    baslik: "Başarı sırası ve taban puan farkı nedir?",
    h1: "Başarı sırası ile taban puan arasındaki fark",
    aciklama: "Taban puan (en küçük puan) ve başarı sırası nedir, hangisine bakmalı? Tıp, hukuk, mühendislik başarı sırası şartları: {Y} kılavuzundan kaynaklı açıklama.",
    giris: "“Taban puan” günlük dildeki adı; ÖSYM tablolarda “en küçük puan” der. Başarı sırası ise o puanın aynı yıl kaçıncı sıraya denk geldiğidir.",
    bolumler: [
      { baslik: "Tablolarda ne var?", metin: [
        "Kılavuzun Tablo 3 ve Tablo 4'ünde her programın bir önceki yıldaki genel kontenjan en küçük puanı ve bu puana karşılık gelen başarı sırası yer alır. {Y} kılavuzunda bunlar {Y-1} değerleridir. Yeni açılan programlarda “- - - -” işareti bulunur, kontenjanı dolmayan programlarda işaret yoktur; Tablo 4'te puan türü değişen programlarda “* * * *” işareti vardır.",
        "Senin sonuç belgende de her yerleştirme puanının başarı sırası yazar."],
        kaynak: [["K", "s.3, s.16–17"]] },
      { baslik: "Hangisine bakmalı?", metin: [
        "ÖSYM, geçen yılın başarı sıralarını kendi başarı sıranla karşılaştırmanın yol gösterici olabileceğini, ancak yeni programlar, kontenjan değişiklikleri ve başka etkenlerin bu yılın sıralarını değiştirebileceğini yazar."],
        kaynak: [["K", "s.17"]] },
      { baslik: "Başarı sırası şartı olan programlar", metin: [
        "Bazı programları tercih edebilmek için en düşük bir başarı sırası gerekir: tıp 50 bin (SAY), diş hekimliği 80 bin (SAY), eczacılık 100 bin (SAY), hukuk 100 bin (EA), mimarlık 250 bin (SAY), mühendislik 300 bin (SAY; orman, ziraat ve su ürünleri fakülteleri gibi kılavuzda sayılan bazı istisnalar dışında), öğretmenlik (rehberlik dâhil) ilgili puan türünde 300 bin. Mühendislik ve öğretmenlikte ek puansız yerleştirme puanının sırası dikkate alınır.",
        "Vakıf üniversiteleri senato kararıyla daha üst bir sıra şartı koyabilir. Şartı sağlamayan aday o programı tercih edemez."],
        kaynak: [["K", "s.16 (Tablo 1B), koşul maddeleri s.543"]] },
    ],
    sorular: [
      ["Taban puan ile en küçük puan aynı şey mi?", "Evet. ÖSYM tablolarında programa yerleşen son adayın puanı “en küçük puan” olarak geçer; taban puan bunun günlük dildeki adıdır."],
      ["Tıp için başarı sırası şartı kaç?", "{Y} kılavuzuna göre SAY puan türünde en düşük 50 bininci sıra (Tablo 1B, s.16)."],
    ],
    ilgili: [["/", "Sıralamana göre programları gör"], ["/bolum/tip/", "Tıp taban puanları"], ["/bolum/hukuk/", "Hukuk taban puanları"]],
  },
  {
    slug: "yks-puani-nasil-hesaplanir",
    baslik: "YKS puanı nasıl hesaplanır? OBP dahil",
    h1: "YKS puanı nasıl hesaplanır?",
    aciklama: "Net, standart puan, test ağırlıkları, OBP (diploma notu × 5) ve 0,12 katsayısı: YKS yerleştirme puanının hesabı {Y} başvuru kılavuzundan kaynaklı.",
    giris: "Hesap dört adımda yapılır: net, standart puan, ağırlıklı puan ve OBP katkısı. Kendi netlerinle denemek için puan hesaplama sayfasını kullanabilirsin.",
    bolumler: [
      { baslik: "1. Net (ham puan)", metin: ["Her testte doğru sayısından yanlış sayısının dörtte biri çıkarılır: 4 yanlış 1 doğruyu götürür."], kaynak: [["B", "s.29"]] },
      { baslik: "2. Standart puan", metin: [
        "Her testin ortalaması ve standart sapması son sınıftaki adayların ham puanlarıyla bulunur; bunlar kullanılarak tüm adaylar için ortalaması 50, standart sapması 10 olan standart puanlar hesaplanır. Bu yüzden aynı net farklı yıllarda farklı puan eder."],
        kaynak: [["B", "s.29"]] },
      { baslik: "3. Ağırlıklı puan ve puan türleri", metin: [
        "Standart puanlar testlerin ağırlıklarıyla toplanır ve en küçüğü 100, en büyüğü 500 olacak şekilde ölçeklenir. TYT puanının hesaplanması için Türkçe veya Temel Matematik testinden en az 0,5 ham puan gerekir; TYT puanı olmayanın SAY, EA, SÖZ ve DİL puanı hesaplanmaz.",
        "Testlerin puan türlerindeki ağırlıkları (yüzde):"],
        tabloBaslik: ["Puan türü", "Testlerin ağırlığı (%)"],
        tablo: [["TYT", "Türkçe 33 · Sosyal Bilimler 17 · Temel Matematik 33 · Fen Bilimleri 17"],
          ["SAY", "TYT 40 · Matematik 30 · Fizik 10 · Kimya 10 · Biyoloji 10"],
          ["EA", "TYT 40 · Matematik 30 · Türk Dili ve Edebiyatı 18 · Tarih-1 7 · Coğrafya-1 5"],
          ["SÖZ", "TYT 40 · Türk Dili ve Edebiyatı 18 · Tarih-1 7 · Coğrafya-1 5 · Tarih-2 8 · Coğrafya-2 8 · Felsefe Grubu 9 · Din Kültürü/ek Felsefe 5"],
          ["DİL", "TYT 40 · Yabancı Dil 60"]],
        kaynak: [["B", "s.29, s.47–48 (Tablo 1C, 1E)"]] },
      { baslik: "4. OBP ve yerleştirme puanı", metin: [
        "Ortaöğretim Başarı Puanı (OBP), 100 üzerinden diploma notunun 5 ile çarpılmasıyla bulunur: 50 olan en düşük not 250, 100 olan not 500 OBP eder. OBP 0,12 ile çarpılıp sınav puanına eklenir; sonuç yerleştirme puanıdır. Örneğin 80 diploma notu 400 OBP, 400 × 0,12 = 48 puan katkı demektir.",
        "Meslek lisesi mezunları alanlarıyla ilgili programlarda ayrıca OBP × 0,06 ek puan alır (kılavuzdaki kayıt tarihi şartıyla).",
        "{Y-1:da} ÖSYM tarafından bir programa yerleştirilen adayların (kayıt olsun ya da olmasın) {Y:da} OBP'ye uygulanan katsayıları yarıya düşer. İstisna: {Y-1:da} lise son sınıftayken yerleşip belirlenen tarihe kadar mezun olamadığı için kayıt yaptıramayanların katsayısı yarıya düşürülmez."],
        kaynak: [["B", "s.32–33"]] },
    ],
    sorular: [
      ["OBP nasıl hesaplanır?", "Diploma notu (100 üzerinden) 5 ile çarpılır; OBP 250 ile 500 arasındadır ({Y}-YKS Kılavuzu, s.32)."],
      ["OBP puana ne kadar ekler?", "OBP 0,12 ile çarpılıp sınav puanına eklenir; en fazla 60 puan eder. Önceki yıl yerleşenlerde katsayı yarıya iner; o yıl mezun olamadığı için kayıt yaptıramayanlar hariç ({Y}-YKS Kılavuzu, s.32–33)."],
      ["Kaç yanlış bir doğruyu götürür?", "Dört yanlış bir doğruyu götürür: yanlış sayısının dörtte biri doğrudan çıkarılır ({Y}-YKS Kılavuzu, s.29)."],
    ],
    ilgili: [["/hesapla/", "Netlerinden puanını ve sıranı hesapla"], ["/rehber/basari-sirasi-ve-taban-puan/", "Başarı sırası ve taban puan"]],
  },
  {
    slug: "ek-yerlestirme",
    baslik: "Ek tercih (ek yerleştirme) kimler yapabilir?",
    h1: "Ek tercih ve ek yerleştirme",
    aciklama: "YKS ek tercihine kimler başvurabilir, puan sınırı ve ücreti nedir, ek yerleştirme sonraki yılı nasıl etkiler? {Y} kılavuzundan kaynaklı özet.",
    giris: "Ek yerleştirme, kayıtlardan sonra boş kalan kontenjanlar için ÖSYM'nin yaptığı ikinci merkezî yerleştirmedir. Tarihleri her yıl ayrıca duyurulur; elimizdeki belgelerde tarih yok.",
    bolumler: [
      { baslik: "Kimler başvurabilir?", metin: [
        "Merkezî yerleştirmede bir programa yerleşen adaylar ek yerleştirmeye başvuramaz."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Puan sınırı", metin: [
        "Ek yerleştirmede bir programa, o programın ilk (genel) yerleştirmedeki en küçük puanının altında puanı olan aday yerleştirilmez. Yani ek tercihte bir programın tabanı düşmez."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Ücret", metin: [
        "{Y:da} ek yerleştirme tercih ücreti 170 TL'ydi; ücret yatırılmazsa tercihler geçersiz sayılır. Şehit eşi ve çocukları, gazi, gazi eşi ve çocuklarından bu ücret alınmaz."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Sonraki yıla etkisi", metin: [
        "Ek yerleştirmeyle bir programa yerleşmek de merkezî yerleştirme sayılır: ertesi yıl yeniden sınava girersen OBP'nin çarpıldığı katsayı yarıya düşer. Gitmeyi düşünmediğin programı ek tercihte de yazma."],
        kaynak: [["K", "s.1"]] },
    ],
    sorular: [
      ["İlk yerleştirmede bir programa yerleştim; ek tercih yapabilir miyim?", "Hayır. Merkezî yerleştirmede bir programa yerleştirilen adaylar ek yerleştirmeye başvuramaz ({Y} kılavuzu, s.9)."],
      ["Ek tercihte taban puan düşer mi?", "Hayır. Programın ilk yerleştirmedeki en küçük puanının altındaki aday ek yerleştirmede yerleştirilmez ({Y} kılavuzu, s.9)."],
    ],
    ilgili: [["/?dolmayan=yalniz&aralik=tumu", "Kontenjanı dolmayan programlar"], ["/sss/", "Tercih rehberi: sık sorulanlar"]],
  },
  {
    slug: "24-tercih-nasil-siralanir",
    baslik: "24 tercih nasıl sıralanır? Güvenli, hedef, iddialı",
    h1: "24 tercih nasıl sıralanmalı?",
    aciklama: "Tercih sırası neden istek sırası olmalı, kaç tercih güvenli olmalı? ÖSYM kılavuzunun önerileri ve {Y} yerleştirme verisiyle 24 tercih sıralama rehberi.",
    giris: "Yerleştirme listenin başından başlar ve puanının yettiği ilk programda durur. Bu yüzden sıralama stratejisi basittir: istek sırası, ama sonunda açıkta kalmamak için yeterince sağlam seçenek.",
    bolumler: [
      { baslik: "ÖSYM ne öneriyor?", metin: [
        "Kaydolmayı en çok istediğin programı en üste, sonra istediğini ikinci sıraya yaz ve bütün listeyi böyle sırala. 24 tercihin ilk birkaçını “puanım yetmeyebilir” kaygısı olmadan, yalnızca ilgine göre seçebilirsin.",
        "Kılavuz şu soruyu sormanı önerir: beşinci tercihini kazansan “keşke altıncıyı kazansaydım” der misin? Dersen sırayı değiştir. Kazansan bile kaydolmayacağın bir programı listeye yazmaman yararınadır."],
        kaynak: [["K", "s.3–4"]] },
      { baslik: "Neden gitmeyeceğin programı yazmamalısın?", metin: [
        "Bir programa yerleşirsen bir sonraki yıl OBP'nin çarpıldığı katsayı yarıya iner; başvuru kılavuzuna göre kayıt yaptırıp yaptırmaman bunu değiştirmez. Kılavuz bu yüzden öğrenimine devam etmeyi düşünmediğin programı tercih etmemeni ister. Tercih yanlışlıklarının sorumluluğu adaya aittir."],
        kaynak: [["K", "s.3, s.18"], ["B", "s.33"]] },
      { baslik: "Adaylar kaçıncı tercihine yerleşti?", metin: [
        "{Y:da} yerleşenlerin yüzde 19,36'sı birinci, yüzde 11,70'i ikinci, yüzde 9,18'i üçüncü tercihine yerleşti; 24. tercihine yerleşenler yüzde 0,89'du. Yani listenin ilk satırları çoğu zaman “hayal” olarak kalır, alt sıralar da gerçekten kullanılır."],
        kaynak: [["Y", "s.4 (Şekil 1)"]] },
      { baslik: "Güvenli, hedef ve iddialı", metin: [
        "Bu üç etiket ÖSYM'nin değil, bu sitenin terimidir. Programın {Y-1} son yerleşen sırasını senin sıranla karşılaştırır: son sıra seninkinden en az yüzde 15 gerideyse Güvenli, yüzde 5 önde ile yüzde 15 geride arasındaysa Hedef, daha öndeyse İddialı. Listenin başına iddialı ve hedef programları, sonuna birkaç gerçekten gitmek isteyeceğin güvenli programı koymak, kılavuzun “ilgine göre başla, açıkta kalma” önerisinin pratik hâlidir. Etiket geçmiş veriye dayanır; garanti değildir."],
        kaynak: [] },
    ],
    sorular: [
      ["Tercihler hangi sırayla yazılmalı?", "En çok istediğin programdan başlayarak istek sırana göre. ÖSYM kılavuzu da bunu önerir ve ilk birkaç tercihi puan kaygısı olmadan seçebileceğini yazar ({Y} kılavuzu, s.3)."],
      ["Adayların ne kadarı ilk tercihine yerleşiyor?", "{Y:da} yerleşenlerin yüzde 19,36'sı birinci tercihine yerleşti ({Y}-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler, Şekil 1)."],
    ],
    ilgili: [["/tercihlerim/", "Tercih listen ve denge notları"], ["/", "Güvenli, hedef ve iddialı programları gör"]],
  },
  {
    slug: "burs-ve-indirim-turleri",
    baslik: "Burslu, %50 ve %25 indirimli programlar nedir?",
    h1: "Burs ve indirim türleri",
    aciklama: "Vakıf üniversitelerinde burslu, %50 indirimli, %25 indirimli ve ücretli programlar ne demek, burs ne kadar sürer, kesilir mi? {Y} kılavuzundan kaynaklı.",
    giris: "Vakıf üniversitelerinde aynı bölümün her ücret seçeneği ayrı bir programdır: ayrı ÖSYM kodu, kontenjanı ve taban puanı vardır.",
    bolumler: [
      { baslik: "Türler", metin: [
        "{Y} kılavuzunun tablolarında dört ücret durumu geçer: Burslu, %50 İndirimli, %25 İndirimli ve Ücretli. Burslu öğrenim ücretinin tamamını, %50 indirimli yarısını, %25 indirimli dörtte birini karşılar; kalanını öğrenci öder."],
        kaynak: [["K", "Tablo 4 ve koşul maddeleri, s.548"]] },
      { baslik: "Burs ne kadar sürer?", metin: [
        "Burslar, programın bursluluk oranına göre hazırlık sınıfında bir yıl ve programın öğretim süresi kadar, öğrenimine ve derslere devam etmen şartıyla devam eder; bu süre sonuna kadar kesilmez. Üniversite daha uzun burslu öğrenim imkânı verebilir. Burs ve indirimler karşılıksızdır: programdan ayrılırsan geriye dönük ücret istenemez."],
        kaynak: [["K", "s.17, s.548"]] },
      { baslik: "Ayrıntıları kim belirler?", metin: [
        "Burs koşulları, ek indirimler ve ödeme bilgileri üniversitenin mütevelli heyeti tarafından belirlenip üniversitenin internet sayfasında duyurulur. Daha önce bir yükseköğretim programına kayıtlı olan ya da mezun olan adayları üniversite, burslu yerleşseler bile yalnızca ücretli veya başka indirimli statüde kaydedebilir; tercihten önce üniversiteye sor.",
        "Vakıf ve KKTC üniversitelerinin {Y}-{Y+1} ücretleri kılavuzun sonundaki tablolarda yer alır (KDV dâhil); KKTC üniversiteleri burslu öğrencilerden de kayıt ücreti gibi ayrı ücretler alabilir."],
        kaynak: [["K", "s.18–19 ve ücret tabloları"]] },
    ],
    sorular: [
      ["Burs hazırlık sınıfında da geçerli mi?", "Evet. Burslar hazırlık sınıfında bir yıl ve programın öğretim süresi kadar, öğrenime ve derslere devam şartıyla sürer ve bu süre sonuna kadar kesilmez ({Y} kılavuzu, s.17, s.548)."],
      ["%50 indirimli ne demek?", "Öğrenim ücretinin yarısını kapsar; kalan yarısını öğrenci öder ({Y} kılavuzu, koşul maddeleri s.548)."],
    ],
    ilgili: [["/?pt=SAY&ucret=Burslu", "Burslu programları ara"], ["/sss/", "Tercih rehberi: sık sorulanlar"]],
  },
  {
    slug: "okul-birincisi-ve-ozel-kontenjanlar",
    baslik: "Okul birincisi ve 34 yaş üstü kadın kontenjanı nedir?",
    h1: "Okul birincisi, 34 yaş üstü kadın, şehit ve gazi yakını kontenjanları",
    aciklama: "Okul birincisi, 34 yaş üstü kadın ve şehit-gazi yakını kontenjanları kimler için, nasıl yerleştirilir, boş kalırsa ne olur? {Y} kılavuzundan kaynaklı.",
    giris: "Bazı programlarda genel kontenjanın yanında belirli adaylara ayrılmış, sayısı sınırlı kontenjanlar vardır. Aşağıdaki her madde ÖSYM'nin {Y} belgelerinden alındı; yeni yılın kılavuzu yayımlanınca tarihleri ondan kontrol et.",
    bolumler: [
      { baslik: "Hangi kontenjanlar var?", metin: [
        "Genel kontenjan dışında okul birincileri, 34 yaşını tamamlamış kadınlar ile şehit eş ve çocukları, gazi eş ve çocukları ve gazi olan adaylar için kontenjan ayrılır. Bu kontenjanlar kılavuzdaki Tablo 3 ve Tablo 4'ün ilgili sütunlarında gösterilir.",
        "Programın okul türü, alan/dal, yaş, cinsiyet ve sağlık gibi bütün koşulları bu adaylar için de aynen geçerlidir. 34 yaş üstü kadın ile şehit ve gazi yakını kontenjanlarında başarı sırası ve en küçük puan koşulları da geçerlidir.",
        "Yerleştirmede öncelik sırası devlet üniversitelerinde genel kontenjan, okul birincisi, 34 yaşını tamamlamış kadınlar; vakıf yükseköğretim kurumlarında genel kontenjan, şehit eş ve çocukları, gazi eş ve çocukları ile gazi olan adaylar kontenjanıdır."],
        kaynak: [["K", "s.4"]] },
      { baslik: "Okul birincisi kontenjanı", metin: [
        "{Y-1}-{Y} öğretim yılının okul birincileri bu kontenjandan, {Y}-YKS'ye girmek koşuluyla, yalnızca {Y}-YKS'de yararlanır. Önce genel kontenjan, sonra okul birincisi kontenjanı göz önünde tutularak puanlarının yettiği en üst tercihlerine yerleştirilirler.",
        "Okul birincisi bilgisi MEB e-Okul sisteminden 16 Temmuz {Y:da} alındı. Adayların bu bilgiyi 17–22 Temmuz arasında okullarından ve ais.osym.gov.tr'den kontrol etmesi, gerekiyorsa 22 Temmuz saat 16.00'ya kadar e-Okul'da düzelttirmesi gerekiyordu. Bu süreden sonra düzeltme yapılmaz; adayların ya da okulların doğrudan ÖSYM'ye yaptığı düzeltme talepleri kabul edilmez.",
        "Okul birincileri için ayrılan kontenjan dolmazsa boş kalan yer genel kontenjana aktarılır."],
        kaynak: [["B", "s.36"], ["K", "s.4"]] },
      { baslik: "34 yaş üstü kadın kontenjanı", metin: [
        "1 Ocak {Y} itibarıyla 34 yaşını tamamlamış (1 Ocak 1992 ve öncesinde doğmuş) kadınlar içindir. Belirlenen devlet üniversitelerinde merkezî yerleştirmeyle öğrenci alan ön lisans ve lisans programlarında bulunur.",
        "Başarı sırası şartı aranan programlarda (Tıp, Diş Hekimliği, Eczacılık, Mühendislik, Mimarlık, Hukuk, Rehberlik ve Öğretmenlik) bu kontenjan yoktur. Havacılık Elektrik ve Elektroniği, Havacılık Yönetimi, Denizcilik İşletmeleri Yönetimi, Uçak Bakım ve Onarım, Uçak Elektrik ve Elektroniği, Uçak Gövde ve Motor Bakımı, Pilotaj ile Sivil Savunma ve İtfaiyecilik programlarında da yoktur.",
        "Herhangi bir lisans programından mezun olanlar bu kontenjandan yararlanamaz; tercih etseler bile yerleştirilmezler. Ön lisans mezunları yalnızca lisans programlarının bu kontenjanını tercih edebilir. Mezuniyet için tercih işlemleri bittikten sonraki ilk iş günü ÖSYM sisteminde ya da YÖKSİS'te kayıtlı bilgi esas alınır.",
        "Tercih ekranında üç seçenekten sana uyanı işaretlemen gerekir: lisans mezunu olduğun için yararlanamayacağını kabul etmek, mezuniyetin olmadığı için tüm tercihlerinde yararlanmak ya da ön lisans mezunu olduğun için yalnızca lisans tercihlerinde yararlanmak. Bu kontenjandan yerleşip kayıtta herhangi bir lisans programından mezun olduğu (ön lisans programına yerleşenlerde ön lisans mezunu olduğu) anlaşılan adayın kaydı yapılmaz ve yerleştirmeden doğan bütün haklarını kaybeder."],
        kaynak: [["K", "s.4–5"]] },
      { baslik: "Şehit ve gazi yakını kontenjanı", metin: [
        "Şehit eş ve çocukları, gazi eş ve çocukları ile gazi olan adaylar için vakıf yükseköğretim kurumlarında burslu öğrenci kontenjanı vardır. Kılavuz, kimlerin yararlanabileceğini ilgili kanunları tek tek sayarak belirler.",
        "Adayların bu kapsamda olup olmadığını ÖSYM, Sosyal Güvenlik Kurumu kayıtlarından kontrol eder. Yararlanma durumun tercih ekranında görünür. Bilgi yanlışsa düzeltmeyi tercih döneminin son resmî iş günü saat 16.00'ya kadar ilgili kurumlar aracılığıyla yaptırıp tercihlerini süre içinde güncellemen gerekir.",
        "Bu kapsamdaki adaylar şehit yakını ve gazi ile gazi yakını kontenjanlarından, düzenlemenin yürürlüğe girdiği 25.12.2025 tarihinden itibaren yalnızca bir kez yararlanabilir."],
        kaynak: [["K", "s.5–6"]] },
      { baslik: "Boş kalırsa ne olur?", metin: [
        "Okul birincisi kontenjanının boş kalan yeri genel kontenjana aktarılır. 34 yaş üstü kadın ile şehit ve gazi yakını kontenjanları ise ilk yerleştirmede boş kalırsa ek yerleştirmede de yer alır; bu yüzden ne ilk yerleştirmede ne de ek yerleştirmede genel kontenjana aktarılırlar."],
        kaynak: [["K", "s.4–5"]] },
      { baslik: "Tercihlerini dengeli yap", metin: [
        "Bu kontenjanların hepsi sınırlıdır. Kılavuz, tercihlerinin tümünü çok istenen programlardan yapan ve puanı yeterince yüksek olmayan adayın hiçbir programa yerleşemeyebileceği konusunda uyarır."],
        kaynak: [["K", "s.4–6"]] },
      { baslik: "Bu sitedeki taban puanlar", metin: [
        "Sitedeki taban puanlar ve başarı sıraları yalnızca genel kontenjana aittir. ÖSYM'nin yerleştirme tablolarında özel kontenjanların kontenjanı, yerleşen sayısı ve puanları ayrı sütunlardadır ve genel kontenjanınkinden farklı olabilir; bunlar sitede gösterilmez."],
        kaynak: [] },
    ],
    sorular: [
      ["34 yaş üstü kadın kontenjanından kimler yararlanabilir?", "1 Ocak {Y} itibarıyla 34 yaşını tamamlamış ve lisans mezunu olmayan kadınlar yararlanır; ön lisans mezunları yalnızca lisans programlarının bu kontenjanını tercih edebilir ({Y}-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu, s.4–5)."],
      ["Okul birincisi kontenjanı boş kalırsa ne olur?", "Boş kalan kontenjan genel kontenjana aktarılır ({Y} kılavuzu, s.4)."],
      ["Şehit ve gazi yakını kontenjanı hangi üniversitelerde var?", "Vakıf yükseköğretim kurumlarında, burslu öğrenci kontenjanı olarak ({Y} kılavuzu, s.5)."],
    ],
    ilgili: [["/rehber/ek-yerlestirme/", "Ek yerleştirme nasıl yapılır?"], ["/tam-burslu/", "Tam burslu vakıf programları"], ["/", "Sıralamana göre program ara"]],
  },
  {
    slug: "universite-kaydi-ve-gerekli-belgeler",
    baslik: "Üniversite kaydı: gerekli belgeler ve e-kayıt {Y}",
    h1: "Üniversite kaydı nasıl yapılır, hangi belgeler gerekir?",
    aciklama: "YKS'de yerleştikten sonra üniversite kaydı: tarihler, gerekli belgeler, e-Devlet'ten kayıt, geçici kayıt ve kaydın yapılamadığı durumlar: {Y} kılavuzu.",
    giris: "Bir programa yerleşmek tek başına kayıt demek değil: kaydı süresi içinde tamamlamazsan hakkını kaybedersin. Aşağıdaki her madde ÖSYM'nin {Y} kılavuzundan alındı; yeni yılın tarihlerini o yılın kılavuzundan kontrol et.",
    bolumler: [
      { baslik: "Ne zaman?", metin: [
        "{Y:da} kayıtlar 24–28 Ağustos, e-Devlet'ten elektronik kayıtlar 24–26 Ağustos arasındaydı. Bu süre içinde kayıt için başvurmayan ya da kaydını tamamlamayan aday kayıt hakkını kaybeder; belirtilen tarihlerde kaydını yaptırmayan aday sonradan hak iddia edemez."],
        kaynak: [["K", "s.9–10"]] },
      { baslik: "Gerekli belgeler", metin: [
        "Kayda bizzat başvurulur (elektronik kayıt hariç); postayla kayıt yapılmaz. Onaysız suret ya da fotokopi kabul edilmez ve belge eksikse kayıt yapılmaz. Sağlık kurulu raporu programın koşul ve açıklamalarında yazıyorsa istenebilir; kılavuz, koşullarda yazmasa da meslekle ilgili kanun ya da yönetmelik gereği rapor istenebilecek durumlardan da söz eder."],
        tabloBaslik: ["Belge", "Açıklama"],
        tablo: [["Lise diploması", "Diplomanın aslı ya da onaylı örneği veya yeni tarihli mezuniyet belgesi"],
          ["Okul ve alan belgesi", "Ek puanla yerleştiysen ve alanın diplomanda yazmıyorsa, hangi okul ve alandan mezun olduğunu gösteren resmî belge"],
          ["Fotoğraf", "Üniversite isterse 12 adet 4,5 cm × 6 cm fotoğraf"],
          ["Ücret belgesi", "Katkı payının ya da öğretim ücretinin ödendiğini gösteren belge"],
          ["Diğer belgeler", "Üniversitenin kayıttan önce ilan ettiği belgelerin aslı ya da üniversite onaylı suretleri"]],
        kaynak: [["K", "s.10, s.12"]] },
      { baslik: "e-Devlet'ten elektronik kayıt", metin: [
        "Bütün devlet üniversiteleri ile isteyen vakıf ve KKTC üniversiteleri e-Devlet'ten kayıt imkânı sunar. Elektronik kayıt isteğe bağlıdır: turkiye.gov.tr'de Yükseköğretim Kurulu Başkanlığı bölümünden yapılır. Tercih etmeyen ya da yapamayan öğrenci yerleştiği üniversiteye başvurur.",
        "Özel yetenek programları ve sağlık raporu isteyen programlar gibi üniversitenin uygun görmediği programlar elektronik kayda dahil değildir; bunlara yerleşenler 24–28 Ağustos'ta istenen belgelerle üniversiteye başvurur.",
        "Lise mezuniyetin MEB e-Okul'dan doğrulanırsa ayrıca diploma istenmez. MEB'den mezuniyet bilgisi alınamayan öğrenci elektronik kayıt yapamaz ve üniversiteye yönlendirilir. Askerlik durumu elektronik kayda engel değildir. Kaydı tamamlayınca barkodlu çıktı alınabilir; ders kaydı için üniversitenin duyurduğu tarihte gidilir."],
        kaynak: [["K", "s.11"]] },
      { baslik: "Mezun olamadıysan: geçici kayıt", metin: [
        "Kayıt hakkı kazanıp liseden henüz mezun olamamış, bütünleme ya da tek ders sınavına girecek adayların geçici kaydı yapılır. Mezuniyet belgesini 31 Aralık {Y} mesai bitimine kadar (Açık Öğretim Lisesi öğrencileri 29 Ocak {Y+1:e} kadar) üniversiteye verenlerin asıl kaydı yapılır; vermeyenlerin geçici kaydı silinir."],
        kaynak: [["K", "s.10"]] },
      { baslik: "Başka bir programa kayıtlıysan", metin: [
        "Aynı anda örgün iki ön lisans ya da iki lisans programına kayıt yaptırılamaz. Bu durumdaki aday eski üniversitesinden ilişiğini kesmedikçe yeni programına kayıt yaptıramaz; elektronik kayıtta da aynı kural geçerlidir. Bu kural yerleştirmeye engel değildir, yalnızca kaydı etkiler. Ancak koşullarında “örgün ön lisans veya lisans programında kayıtlı olanlar bu programı tercih edemez” yazan programları, örgün bir programa kayıtlı öğrenciler tercih edemez."],
        kaynak: [["K", "s.10–11"]] },
      { baslik: "Yerleşmek kaydı garanti etmez", metin: [
        "Kayıt, üniversitenin aradığı bütün koşulları taşımana bağlıdır. İnternette bir programı kazandığının yazması, programın diğer koşullarını taşımadan kayıt hakkı vermez. Ek puanla yerleşen aday okul türünü ya da alanını belgeleyemezse kayıt hakkını kaybeder.",
        "Sağlık muayenesi, mülakat ya da güvenlik soruşturması gibi başvuru sırasında bilinemeyen bir nedenle kaydı yapılamayan aday, kayıtların bitiminden sonraki ilk 30 gün içinde belgeleriyle ÖSYM'ye yazılı başvurur (boy, kilo gibi tercih aşamasında bilinebilen özellikler bu kapsamda değildir). Dilekçede iki seçenekten birini açıkça yazmalıdır: taban puanını ve özel koşullarını sağladığı bir programa (burslu programlar hariç) kontenjan dışı yerleştirilmek ya da hiçbir programa yerleşmeyip sonraki yıl yerleşmemiş aday sayılmak."],
        kaynak: [["K", "s.11–12"]] },
      { baslik: "Sorular kime sorulur?", metin: [
        "ÖSYM'nin üniversitelerdeki kayıt işlemleriyle ve yatay geçişlerle ilişkisi yoktur; bu konudaki başvurular doğrudan üniversiteye yapılır. Askerlikle ilgili sorular için askerlik şubesine, öğrenim kredisi için üniversite rektörlüğüne ya da Kredi ve Yurtlar Genel Müdürlüğüne başvurulur."],
        kaynak: [["K", "s.10, s.13"]] },
    ],
    sorular: [
      ["Üniversite kaydı için hangi belgeler gerekir?", "Lise diplomasının aslı ya da onaylı örneği veya yeni tarihli mezuniyet belgesi; ek puanla yerleştiysen ve alanın diplomanda yazmıyorsa okul ve alanını gösteren resmî belge; üniversite isterse 12 fotoğraf; katkı payı ya da öğretim ücreti belgesi ve üniversitenin ilan ettiği diğer belgeler. e-Devlet kaydında lise mezuniyetin MEB'den doğrulanırsa diploma ayrıca istenmez ({Y}-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu, s.10–12)."],
      ["e-Devlet'ten kayıt zorunlu mu?", "Hayır, isteğe bağlıdır. Elektronik kayıt yapmayan öğrenci kayıt süresi içinde yerleştiği üniversiteye başvurur ({Y} kılavuzu, s.11)."],
      ["Süresi içinde kayıt yaptırmazsam ne olur?", "Kayıt hakkını kaybedersin ({Y} kılavuzu, s.9–10)."],
    ],
    ilgili: [["/rehber/ek-yerlestirme/", "Ek yerleştirme nasıl yapılır?"], ["/tercihlerim/", "Tercih listeni hazırla"], ["/hesapla/", "Netlerinden puan ve sıra hesapla"]],
  },
]);
export const yaziBul = (s: string) => YAZILAR.find((y) => y.slug === s);
