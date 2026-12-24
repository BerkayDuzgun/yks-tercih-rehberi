import { PUAN_YILI, dolmadi, olasilik, sayi, type Olasilik, type Program, type PuanTuru } from "./data";

/*
 * 24'lük listenin denge analizi. Saf işlev: ekrana bağlı değil, aynı girdi hep aynı notları verir.
 * Güvenli / Hedef / İddialı / Baraj dışı sınıfı data.ts'deki olasilik() ile gelir (oran sınırları orada).
 * Bu dosyadaki sınırlar yalnızca hangi durumda not düşüleceğini belirler ve tek yerde durur.
 */
const DENGE = {
  /** "Hiç Güvenli yok" ve "tamamı sıranın üstünde" notları için en az bu kadar değerlendirilebilen tercih olmalı */
  asgariDegerlendirilen: 1,
  /** "Tamamı dolmayan / yeni açılan" notu için listede en az bu kadar program olmalı */
  asgariGeride: 2,
  /** "Tamamı Güvenli" notu için en az bu kadar değerlendirilebilen tercih olmalı (tek-iki satırlık başlangıçta not düşülmez) */
  asgariHepsiGuvenli: 3,
} as const;

export type DengeNotu = {
  /** Kararlı anahtar: React listesi ve testler için */
  kod: "baraj" | "hepsi-ustte" | "guvenli-yok" | "hepsi-guvenli" | "sira-ters" | "hepsi-geride" | "sira-yok";
  /** "uyari": listeyi gerçekten etkileyen durum; "bilgi": hesaplanamayan ya da dikkat isteyen durum */
  derece: "uyari" | "bilgi";
  baslik: string;
  metin: string;
  /** Sıra girilmemiş puan türü notunda arama ekranına bağlantı için */
  puanTuru?: PuanTuru;
};

export interface DengeGirdisi {
  /** Listedeki sıra numarası (1'den başlar) */
  no: number;
  pt: PuanTuru;
  /** Güncel veride bulunamadıysa undefined */
  p: Pick<Program, "ad" | "sira" | "baraj" | "yeni" | "son"> | undefined;
  /** Adayın o puan türündeki başarı sırası */
  aday: number | null;
}

const sirala = (n: number[]) => {
  const s = n.map((x) => `${x}.`);
  return s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} ve ${s.at(-1)}`;
};

export function dengeAnalizi(girdi: DengeGirdisi[]): DengeNotu[] {
  const notlar: DengeNotu[] = [];
  const bilinen = girdi.filter((g): g is DengeGirdisi & { p: NonNullable<DengeGirdisi["p"]> } => !!g.p);
  const sinif = bilinen.map((g) => ({ ...g, o: olasilik(g.p, g.aday) as Olasilik | null }));

  // 1) Baraj dışı: yerleşme imkânı yok
  const baraj = sinif.filter((g) => g.o === "baraj");
  if (baraj.length) {
    const tek = baraj.length === 1;
    notlar.push({
      kod: "baraj", derece: "uyari",
      baslik: tek ? `${baraj[0]!.no}. tercihin başarı sırası barajının dışında` : `${sirala(baraj.map((g) => g.no))} tercihlerin başarı sırası barajının dışında`,
      metin: tek
        ? `${baraj[0]!.p.ad} programı yalnızca ilk ${sayi(baraj[0]!.p.baraj)} sıradaki adayları alıyor; mevcut sıranla buraya yerleşemezsin. Bu satırı çıkarıp yerine girebileceğin bir program yazman listeni güçlendirir.`
        : "Bu programların başarı sırası sınırı senin sıranın önünde kalıyor; mevcut sıranla bunlara yerleşemezsin. Bu satırları çıkarıp yerine girebileceğin programlar yazman listeni güçlendirir.",
    });
  }

  // 2) Güvenli denge: değerlendirilebilen (barajı geçen ve sırası bilinen) tercihler
  const degerli = sinif.filter((g) => g.o === "guvenli" || g.o === "hedef" || g.o === "surpriz");
  if (degerli.length >= DENGE.asgariDegerlendirilen && !degerli.some((g) => g.o === "guvenli")) {
    const hepsiUstte = degerli.every((g) => g.p.sira! < g.aday!);
    notlar.push(hepsiUstte
      ? {
        kod: "hepsi-ustte", derece: "uyari",
        baslik: "Tercihlerinin tamamı senin sıranın üstünde",
        metin: "Listendeki her programda geçen yıl son yerleşen aday senden daha iyi sıradaydı. Denemek için yazman doğru, ama bu hâliyle açıkta kalma ihtimalin yüksek. Listenin sonuna, sıranın rahatça yettiği ve gerçekten gitmek isteyeceğin birkaç program ekle.",
      }
      : {
        kod: "guvenli-yok", derece: "uyari",
        baslik: "Listende Güvenli tercih yok",
        metin: "Hedef programlar tutabilir de tutmayabilir de. Son sıralara, geçen yıl senden belirgin biçimde geride kapanmış ve gitmeye razı olacağın birkaç program koymak seni açıkta kalmaktan korur.",
      });
  }

  // 2b) Tamamı Güvenli: açıkta kalma riski düşük, ama sıranın yetebileceği daha üstteki programlar listede yok
  if (degerli.length >= DENGE.asgariHepsiGuvenli && degerli.every((g) => g.o === "guvenli")) {
    notlar.push({
      kod: "hepsi-guvenli", derece: "bilgi",
      baslik: "Tercihlerinin tamamı Güvenli",
      metin: "Listendeki her programda geçen yıl son yerleşen aday senden belirgin biçimde gerideydi. Yerleşme ihtimalin yüksek; ama sıranın yetebileceği daha üstteki programları hiç denememiş olursun. Gerçekten gitmek istiyorsan listenin başına birkaç Hedef ya da İddialı program eklemeyi düşün.",
    });
  }

  // 2c) Sıra: yerleştirme listeyi yukarıdan okur ve yetilen ilk programda durur; Güvenli bir tercihin altındaki
  // Hedef / İddialı tercihe, o Güvenli'ye yerleşilirse hiç sıra gelmez
  const ilkGuvenli = degerli.find((g) => g.o === "guvenli");
  const altta = ilkGuvenli ? degerli.filter((g) => g.no > ilkGuvenli.no && (g.o === "hedef" || g.o === "surpriz")) : [];
  if (ilkGuvenli && altta.length) {
    const tek = altta.length === 1;
    notlar.push({
      kod: "sira-ters", derece: "uyari",
      baslik: `${sirala(altta.map((g) => g.no))} ${tek ? "tercihin" : "tercihlerin"} Güvenli bir tercihin altında`,
      metin: `Yerleştirme listeni yukarıdan aşağı okur ve sıranın yettiği ilk programda durur. ${ilkGuvenli.no}. tercihin Güvenli: oraya yerleşirsen altındaki ${tek ? "Hedef / İddialı programa" : "Hedef / İddialı programlara"} hiç sıra gelmez. ${tek ? "Bu programı" : "Bu programları"} daha çok istiyorsan Güvenli tercihlerinin üstüne taşı.`,
    });
  }

  // 3) Tabanı rekabetle oluşmamış programlar
  const geride = bilinen.filter((g) => g.p.yeni || dolmadi(g.p.son));
  if (bilinen.length >= DENGE.asgariGeride && geride.length === bilinen.length) {
    notlar.push({
      kod: "hepsi-geride", derece: "bilgi",
      baslik: `Listenin tamamı yeni açılan ya da ${PUAN_YILI}'da kontenjanı dolmayan programlardan oluşuyor`,
      metin: "Bu programların tabanı rekabetle oluşmadı; gelecek yıl talep artarsa sınır belirgin biçimde yükselebilir. Sırası belli, kontenjanı dolan birkaç program eklemek listeyi daha öngörülebilir yapar.",
    });
  }

  // 4) Sıra girilmemiş puan türleri: denge o türde hesaplanamaz
  const eksik = new Map<PuanTuru, number>();
  for (const g of girdi) if (!g.aday) eksik.set(g.pt, (eksik.get(g.pt) ?? 0) + 1);
  for (const [pt, n] of eksik) notlar.push({
    kod: "sira-yok", derece: "bilgi", puanTuru: pt,
    baslik: `${pt} başarı sıranı girmedin`,
    metin: `Bu puan türündeki ${n} tercihin için Güvenli / Hedef / İddialı ayrımı ve baraj denetimi yapılamadı. Sıranı arama ekranında girersen notlar buna göre güncellenir.`,
  });

  return notlar;
}
