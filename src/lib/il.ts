/**
 * Programın şehri. ÖSYM kaydında fakülte ya da program adı bir ili açıkça yazıyorsa o il kullanılır:
 * parantez içinde tam il adı ("Gülhane Sağlık Meslek Yüksekokulu (Ankara)") ya da il adıyla başlayan birim
 * ("Bursa Tıp Fakültesi"). İlçe ve semt adları ("(Çarşamba)", "Gülhane") il sayılmaz. Yazmıyorsa üniversitenin
 * merkezinin bulunduğu şehir döner. Bu bir tahmin değil, kaynaktaki yazının okunmasıdır.
 */
const ILLER = "Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkari Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kilis Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Siirt Sinop Sivas Şanlıurfa Şırnak Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak"
  .split(" ");
/** KKTC ve yurt dışı şehirleri, veri setindeki tam yazımlarıyla */
const DIS: Record<string, string> = {
  Lefkoşa: "KKTC – Lefkoşa", Girne: "KKTC – Girne", Gazimağusa: "KKTC – Gazimağusa", Güzelyurt: "KKTC – Güzelyurt", Lefke: "KKTC – Lefke",
  Bakü: "Bakü – Azerbaycan", Türkistan: "Türkistan – Kazakistan", Bişkek: "Bişkek – Kırgızistan", Tiran: "Tiran – Arnavutluk", Üsküp: "Üsküp – Makedonya", Saraybosna: "Saraybosna – Bosna-Hersek",
};
const k = (s: string) => s.trim().toLocaleLowerCase("tr");
const SOZLUK = new Map<string, string>([...ILLER.map((x) => [k(x), x] as const), ...Object.entries(DIS).map(([a, b]) => [k(a), b] as const)]);
/** KKTC şehir adları Türkiye'de ilçe adı da olabilir (Aksaray'ın Güzelyurt ilçesi): yalnızca adda "KKTC" de geçiyorsa sayılır */
const gecerli = (x: string | undefined, ad: string) => (x && (!x.startsWith("KKTC") || /kktc/i.test(ad)) ? x : null);
function addaHesapla(ad: string): string | null {
  for (const m of ad.matchAll(/\(([^()]+)\)/g)) { const x = gecerli(SOZLUK.get(k(m[1]!)), ad); if (x) return x; }
  return gecerli(SOZLUK.get(k(ad.split(/\s+/)[0] ?? "")), ad);
}
/** Aynı fakülte ve program adları binlerce kez geçer: sonuç ad başına bir kez hesaplanır (açılışta ana iş parçacığı) */
const ADDA = new Map<string, string | null>();
function adda(ad: string): string | null {
  let x = ADDA.get(ad);
  if (x === undefined) { x = addaHesapla(ad); ADDA.set(ad, x); }
  return x;
}
/** Önce fakülte adı, sonra program adı; ikisinde de yoksa merkez şehir */
export const programIli = (merkez: string, fakulte: string, program: string) => adda(fakulte) ?? adda(program) ?? merkez;
