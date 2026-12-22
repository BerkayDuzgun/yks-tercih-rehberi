/**
 * Rehber yazıları. Her bölüm yalnızca elimizdeki ÖSYM belgelerinde birebir yazan kurala dayanır; kaynak satırı
 * belge adı, kabul tarihi ve basılı sayfayı verir. Belgede bulunmayan kural (ör. baraj puanı, ek yerleştirme tarihi) yazılmaz.
 * Kaynak metinler: data/raw/yks2026_kilavuz.pdf, data/raw/sb/*.pdf (DATA_SOURCES.md).
 */
export const BELGE = {
  K: "2026-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu (ÖSYM; YÖK Genel Kurulu kabulü 16.07.2026)",
  B: "2026-YKS Kılavuzu (ÖSYM başvuru kılavuzu; YÖK Genel Kurulu kabulü 05.02.2026)",
  Y: "2026-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler (ÖSYM; belgede yayım tarihi yok)",
} as const;
type Belge = keyof typeof BELGE;
export interface Bolum { baslik: string; metin: string[]; kaynak: [Belge, string][]; /** başlık, değer satırları */ tablo?: [string, string][]; tabloBaslik?: [string, string] }
export interface Yazi {
  slug: string; baslik: string; h1: string; aciklama: string; giris: string; bolumler: Bolum[];
  /** Sayfada görünen kısa soru-cevaplar: FAQPage yalnızca bunlardan üretilir */
  sorular: [string, string][];
  ilgili: [string, string][];
}

export const YAZILAR: Yazi[] = [
  {
    slug: "yks-tercihi-nasil-yapilir",
    baslik: "YKS tercihi nasıl yapılır? 2026 adım adım",
    h1: "YKS tercihi nasıl yapılır?",
    aciklama: "YKS tercihi nereden, ne zaman ve nasıl yapılır? 24 tercih, yerleştirme sırası, eşit puan, koşullar ve kayıt: 2026 kılavuzundan kaynaklı özet.",
    giris: "Tercih dönemi kısa ve geri dönüşü yok. Aşağıdaki her madde ÖSYM'nin 2026 belgelerinden alındı; yeni yılın kılavuzu yayımlanınca tarihleri ve kuralları ondan kontrol et.",
    bolumler: [
      { baslik: "Ne zaman ve nereden?", metin: [
        "2026'da tercih süresi 29 Temmuz–10 Ağustos arasındaydı. Tercihler yalnızca internetten, T.C. kimlik numaran ve şifrenle ÖSYM'nin ais.osym.gov.tr adresinden yapılır; posta, faks veya e-postayla tercih bildirilemez.",
        "Süre içinde tercihlerini istediğin kadar değiştirebilirsin. İşlemin bittiğinde ekranda “2026-YKS Tercihleriniz ÖSYM'ye bildirilmiştir.” yazısını görmelisin. Süre dolduktan sonra değişiklik yapılamaz."],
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
        "Sonuçlar sonuc.osym.gov.tr ve ÖSYM'nin mobil uygulamasından duyurulur. 2026'da kayıtlar 24–28 Ağustos, elektronik kayıtlar 24–26 Ağustos arasındaydı."],
        kaynak: [["K", "s.9"]] },
    ],
    sorular: [
      ["YKS'de kaç tercih yapılır?", "En fazla 24 tercih yapılır; 24 satırın hepsini doldurmak zorunlu değildir (2026-YKS Yükseköğretim Programları ve Kontenjanları Kılavuzu, s.3)."],
      ["Tercih süresi bitince değişiklik yapabilir miyim?", "Hayır. Tercih süresi tamamlandıktan sonra tercihlerde değişiklik yapılamaz (2026 kılavuzu, s.4)."],
      ["Puanlar eşitse kim yerleşir?", "Sırasıyla ilgili sınav puanı yüksek olan, programı daha üst tercihinde yazan, OBP'si yüksek olan ve yaşı küçük olan aday öne geçer (2026 kılavuzu, s.7)."],
    ],
    ilgili: [["/", "Sıralamana göre program ara"], ["/tercihlerim/", "24'lük tercih listeni hazırla"], ["/rehber/24-tercih-nasil-siralanir/", "24 tercih nasıl sıralanır?"]],
  },
  {
    slug: "basari-sirasi-ve-taban-puan",
    baslik: "Başarı sırası ve taban puan farkı nedir?",
    h1: "Başarı sırası ile taban puan arasındaki fark",
    aciklama: "Taban puan (en küçük puan) ve başarı sırası nedir, hangisine bakmalı? Tıp, hukuk, mühendislik başarı sırası şartları: 2026 kılavuzundan kaynaklı açıklama.",
    giris: "“Taban puan” günlük dildeki adı; ÖSYM tablolarda “en küçük puan” der. Başarı sırası ise o puanın aynı yıl kaçıncı sıraya denk geldiğidir.",
    bolumler: [
      { baslik: "Tablolarda ne var?", metin: [
        "Kılavuzun Tablo 3 ve Tablo 4'ünde her programın bir önceki yıldaki genel kontenjan en küçük puanı ve bu puana karşılık gelen başarı sırası yer alır. 2026 kılavuzunda bunlar 2025 değerleridir. Yeni açılan programlarda “- - - -” işareti bulunur, kontenjanı dolmayan programlarda işaret yoktur; Tablo 4'te puan türü değişen programlarda “* * * *” işareti vardır.",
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
      ["Tıp için başarı sırası şartı kaç?", "2026 kılavuzuna göre SAY puan türünde en düşük 50 bininci sıra (Tablo 1B, s.16)."],
    ],
    ilgili: [["/", "Sıralamana göre programları gör"], ["/bolum/tip/", "Tıp taban puanları"], ["/bolum/hukuk/", "Hukuk taban puanları"]],
  },
  {
    slug: "yks-puani-nasil-hesaplanir",
    baslik: "YKS puanı nasıl hesaplanır? OBP dahil",
    h1: "YKS puanı nasıl hesaplanır?",
    aciklama: "Net, standart puan, test ağırlıkları, OBP (diploma notu × 5) ve 0,12 katsayısı: YKS yerleştirme puanının hesabı 2026 başvuru kılavuzundan kaynaklı.",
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
        "2025'te ÖSYM tarafından bir programa yerleştirilen adayların (kayıt olsun ya da olmasın) 2026'da OBP'ye uygulanan katsayıları yarıya düşer. İstisna: 2025'te lise son sınıftayken yerleşip belirlenen tarihe kadar mezun olamadığı için kayıt yaptıramayanların katsayısı yarıya düşürülmez."],
        kaynak: [["B", "s.32–33"]] },
    ],
    sorular: [
      ["OBP nasıl hesaplanır?", "Diploma notu (100 üzerinden) 5 ile çarpılır; OBP 250 ile 500 arasındadır (2026-YKS Kılavuzu, s.32)."],
      ["OBP puana ne kadar ekler?", "OBP 0,12 ile çarpılıp sınav puanına eklenir; en fazla 60 puan eder. Önceki yıl yerleşenlerde katsayı yarıya iner; o yıl mezun olamadığı için kayıt yaptıramayanlar hariç (2026-YKS Kılavuzu, s.32–33)."],
      ["Kaç yanlış bir doğruyu götürür?", "Dört yanlış bir doğruyu götürür: yanlış sayısının dörtte biri doğrudan çıkarılır (2026-YKS Kılavuzu, s.29)."],
    ],
    ilgili: [["/hesapla/", "Netlerinden puanını ve sıranı hesapla"], ["/rehber/basari-sirasi-ve-taban-puan/", "Başarı sırası ve taban puan"]],
  },
  {
    slug: "ek-yerlestirme",
    baslik: "Ek tercih (ek yerleştirme) kimler yapabilir?",
    h1: "Ek tercih ve ek yerleştirme",
    aciklama: "YKS ek tercihine kimler başvurabilir, puan sınırı ve ücreti nedir, ek yerleştirme sonraki yılı nasıl etkiler? 2026 kılavuzundan kaynaklı özet.",
    giris: "Ek yerleştirme, kayıtlardan sonra boş kalan kontenjanlar için ÖSYM'nin yaptığı ikinci merkezî yerleştirmedir. Tarihleri her yıl ayrıca duyurulur; elimizdeki belgelerde tarih yok.",
    bolumler: [
      { baslik: "Kimler başvurabilir?", metin: [
        "Merkezî yerleştirmede bir programa yerleşen adaylar ek yerleştirmeye başvuramaz."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Puan sınırı", metin: [
        "Ek yerleştirmede bir programa, o programın ilk (genel) yerleştirmedeki en küçük puanının altında puanı olan aday yerleştirilmez. Yani ek tercihte bir programın tabanı düşmez."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Ücret", metin: [
        "2026'da ek yerleştirme tercih ücreti 170 TL'ydi; ücret yatırılmazsa tercihler geçersiz sayılır. Şehit eşi ve çocukları, gazi, gazi eşi ve çocuklarından bu ücret alınmaz."],
        kaynak: [["K", "s.9"]] },
      { baslik: "Sonraki yıla etkisi", metin: [
        "Ek yerleştirmeyle bir programa yerleşmek de merkezî yerleştirme sayılır: ertesi yıl yeniden sınava girersen OBP'nin çarpıldığı katsayı yarıya düşer. Gitmeyi düşünmediğin programı ek tercihte de yazma."],
        kaynak: [["K", "s.1"]] },
    ],
    sorular: [
      ["İlk yerleştirmede bir programa yerleştim; ek tercih yapabilir miyim?", "Hayır. Merkezî yerleştirmede bir programa yerleştirilen adaylar ek yerleştirmeye başvuramaz (2026 kılavuzu, s.9)."],
      ["Ek tercihte taban puan düşer mi?", "Hayır. Programın ilk yerleştirmedeki en küçük puanının altındaki aday ek yerleştirmede yerleştirilmez (2026 kılavuzu, s.9)."],
    ],
    ilgili: [["/?dolmayan=yalniz&aralik=tumu", "Kontenjanı dolmayan programlar"], ["/sss/", "Tercih rehberi: sık sorulanlar"]],
  },
  {
    slug: "24-tercih-nasil-siralanir",
    baslik: "24 tercih nasıl sıralanır? Güvenli, hedef, iddialı",
    h1: "24 tercih nasıl sıralanmalı?",
    aciklama: "Tercih sırası neden istek sırası olmalı, kaç tercih güvenli olmalı? ÖSYM kılavuzunun önerileri ve 2026 yerleştirme verisiyle 24 tercih sıralama rehberi.",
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
        "2026'da yerleşenlerin yüzde 19,36'sı birinci, yüzde 11,70'i ikinci, yüzde 9,18'i üçüncü tercihine yerleşti; 24. tercihine yerleşenler yüzde 0,89'du. Yani listenin ilk satırları çoğu zaman “hayal” olarak kalır, alt sıralar da gerçekten kullanılır."],
        kaynak: [["Y", "s.4 (Şekil 1)"]] },
      { baslik: "Güvenli, hedef ve iddialı", metin: [
        "Bu üç etiket ÖSYM'nin değil, bu sitenin terimidir. Programın 2025 son yerleşen sırasını senin sıranla karşılaştırır: son sıra seninkinden en az yüzde 15 gerideyse Güvenli, yüzde 5 önde ile yüzde 15 geride arasındaysa Hedef, daha öndeyse İddialı. Listenin başına iddialı ve hedef programları, sonuna birkaç gerçekten gitmek isteyeceğin güvenli programı koymak, kılavuzun “ilgine göre başla, açıkta kalma” önerisinin pratik hâlidir. Etiket geçmiş veriye dayanır; garanti değildir."],
        kaynak: [] },
    ],
    sorular: [
      ["Tercihler hangi sırayla yazılmalı?", "En çok istediğin programdan başlayarak istek sırana göre. ÖSYM kılavuzu da bunu önerir ve ilk birkaç tercihi puan kaygısı olmadan seçebileceğini yazar (2026 kılavuzu, s.3)."],
      ["Adayların ne kadarı ilk tercihine yerleşiyor?", "2026'da yerleşenlerin yüzde 19,36'sı birinci tercihine yerleşti (2026-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler, Şekil 1)."],
    ],
    ilgili: [["/tercihlerim/", "Tercih listen ve denge notları"], ["/", "Güvenli, hedef ve iddialı programları gör"]],
  },
  {
    slug: "burs-ve-indirim-turleri",
    baslik: "Burslu, %50 ve %25 indirimli programlar nedir?",
    h1: "Burs ve indirim türleri",
    aciklama: "Vakıf üniversitelerinde burslu, %50 indirimli, %25 indirimli ve ücretli programlar ne demek, burs ne kadar sürer, kesilir mi? 2026 kılavuzundan kaynaklı.",
    giris: "Vakıf üniversitelerinde aynı bölümün her ücret seçeneği ayrı bir programdır: ayrı ÖSYM kodu, kontenjanı ve taban puanı vardır.",
    bolumler: [
      { baslik: "Türler", metin: [
        "2026 kılavuzunun tablolarında dört ücret durumu geçer: Burslu, %50 İndirimli, %25 İndirimli ve Ücretli. Burslu öğrenim ücretinin tamamını, %50 indirimli yarısını, %25 indirimli dörtte birini karşılar; kalanını öğrenci öder."],
        kaynak: [["K", "Tablo 4 ve koşul maddeleri, s.548"]] },
      { baslik: "Burs ne kadar sürer?", metin: [
        "Burslar, programın bursluluk oranına göre hazırlık sınıfında bir yıl ve programın öğretim süresi kadar, öğrenimine ve derslere devam etmen şartıyla devam eder; bu süre sonuna kadar kesilmez. Üniversite daha uzun burslu öğrenim imkânı verebilir. Burs ve indirimler karşılıksızdır: programdan ayrılırsan geriye dönük ücret istenemez."],
        kaynak: [["K", "s.17, s.548"]] },
      { baslik: "Ayrıntıları kim belirler?", metin: [
        "Burs koşulları, ek indirimler ve ödeme bilgileri üniversitenin mütevelli heyeti tarafından belirlenip üniversitenin internet sayfasında duyurulur. Daha önce bir yükseköğretim programına kayıtlı olan ya da mezun olan adayları üniversite, burslu yerleşseler bile yalnızca ücretli veya başka indirimli statüde kaydedebilir; tercihten önce üniversiteye sor.",
        "Vakıf ve KKTC üniversitelerinin 2026-2027 ücretleri kılavuzun sonundaki tablolarda yer alır (KDV dâhil); KKTC üniversiteleri burslu öğrencilerden de kayıt ücreti gibi ayrı ücretler alabilir."],
        kaynak: [["K", "s.18–19 ve ücret tabloları"]] },
    ],
    sorular: [
      ["Burs hazırlık sınıfında da geçerli mi?", "Evet. Burslar hazırlık sınıfında bir yıl ve programın öğretim süresi kadar, öğrenime ve derslere devam şartıyla sürer ve bu süre sonuna kadar kesilmez (2026 kılavuzu, s.17, s.548)."],
      ["%50 indirimli ne demek?", "Öğrenim ücretinin yarısını kapsar; kalan yarısını öğrenci öder (2026 kılavuzu, koşul maddeleri s.548)."],
    ],
    ilgili: [["/?pt=SAY&ucret=Burslu", "Burslu programları ara"], ["/sss/", "Tercih rehberi: sık sorulanlar"]],
  },
];
export const yaziBul = (s: string) => YAZILAR.find((y) => y.slug === s);
