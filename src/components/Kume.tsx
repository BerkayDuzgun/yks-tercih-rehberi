import Link from "next/link";
import { AdSlot } from "./AdSlot";
import { BaglantiListesi, Kirinti } from "./Acilis";
import { SikiTablo } from "./SikiTablo";
import { VeriDamgasi } from "./VeriDamgasi";
import { PUAN_TURLERI, PUAN_YILI, SIRA_YILI, sayi } from "@/lib/data";
import { BOLUM_SUTUN, OZEL_NOTU, VAKIF_SUTUN, PT_AD, PT_TANIM, TAM_BURSLU, TAM_BURSLU_TANIM, UNI_SUTUN, aramaAdresi, bolumSatirlari, kumeBasligi, kumeler, kumeOzeti, turSayfalari, uniSatirlari, type Kume, type KumeOzeti, type TurSayfasi } from "@/lib/kume";

/** Özet cümlesi: yalnızca veriden. yer: "üniversitede", "devlet üniversitesinde"; ne: "program", "tam burslu program" */
/** sira: false iken sıra aralığı yazılmaz (farklı puan türlerinin sıraları karşılaştırılamaz) */
export function OzetCumlesi({ o, giris, yer = "üniversitede", ne = "program", sira = true }: { o: KumeOzeti; giris: string; yer?: string; ne?: string; sira?: boolean }) {
  return (<>
    <p className="mt-3 max-w-3xl" data-kume-ozet>
      {PUAN_YILI} YKS yerleştirmesinde {giris && `${giris} `}{sayi(o.uni)} {yer} {sayi(o.bolum)} bölümde {sayi(o.program)} {ne} ve toplam {sayi(o.kontenjan)} genel kontenjan vardı.
      {o.dolmayan > 0 && <> {sayi(o.dolmayan)} programın kontenjanı dolmadı.</>}
    </p>
    {sira && o.enIyi && <p className="mt-2 max-w-3xl">{SIRA_YILI} verisinde son yerleşenin sırası {sayi(o.enIyi.sira)} ({o.enIyi.ad}, {o.enIyi.uni}){o.enGenis && <> ile {sayi(o.enGenis.sira)} ({o.enGenis.ad}, {o.enGenis.uni}) arasında</>}.</p>}
  </>);
}
/** Kapsamın yer eki: "devlet üniversitesinde" */
export const YER: Record<string, string> = { devlet: "devlet üniversitesinde", vakif: "vakıf üniversitesinde", kktc: "KKTC üniversitesinde", "yurt-disi": "yurt dışındaki üniversitede", "tam-burslu": "vakıf üniversitesinde" };

export function KumeSayfasi({ k }: { k: Kume }) {
  const o = kumeOzeti(k.kayitlar), { h1 } = kumeBasligi(k), vakif = k.kapsam?.slug === "vakif", kok = `/puan-turu/${k.adres.split("/")[2]}/`;
  const ana = kumeler().find((x) => x.pt === k.pt && !x.kapsam)!, kardes = kumeler().filter((x) => x.pt === k.pt && x.kapsam && x !== k);
  const ayniKapsam = kumeler().filter((x) => x.pt !== k.pt && x.kapsam === k.kapsam);
  const tur = k.kapsam && turSayfalari().find((x) => x.kapsam === k.kapsam);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={[["Puan türleri", "/puan-turu/"], [PT_AD[k.pt], kok], ...(k.kapsam ? [[k.kapsam.ad, k.adres] as [string, string]] : [])]} />
      <h1 className="mt-4 text-3xl font-extrabold">{h1}</h1>
      <VeriDamgasi />
      <OzetCumlesi o={o} giris={`${k.pt} puanıyla öğrenci alan`} yer={k.kapsam ? YER[k.kapsam.slug] : undefined} ne={k.kapsam === TAM_BURSLU ? "tam burslu program" : undefined} />
      <p className="mt-2 max-w-3xl text-sm text-soluk" data-tanim>{PT_TANIM[k.pt]}{k.kapsam === TAM_BURSLU && <> {TAM_BURSLU_TANIM}</>} Taban ve sıra aralıkları bölümdeki programların en yüksek ve en düşük değerleridir. {OZEL_NOTU}{vakif && " Vakıf tablosunda sıra aralığı tam burslu programlar ile indirimli ve ücretli programlar için ayrı verilir."}</p>
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={aramaAdresi(k.pt, k.kapsam)}>Sıralamana göre filtrele</Link>
        {k.kapsam && <Link prefetch={false} className="btn-sade" href={ana.adres}>{PT_AD[k.pt]}: tüm üniversiteler</Link>}</p>
      <h2 className="mt-8 mb-3 text-xl font-bold">Bölümler ve {PUAN_YILI} taban puanları</h2>
      <p className="mb-2 text-sm text-soluk">{SIRA_YILI} verisindeki en iyi sıraya göre dizili. Bölüm adı, programların tek tek listelendiği sayfayı açar.</p>
      <SikiTablo v={bolumSatirlari(k.kayitlar, vakif)} kok="/bolum/" ilk="Bölüm" sutunlar={vakif ? VAKIF_SUTUN : BOLUM_SUTUN} iki={vakif} baslik={`${h1}: bölüm özeti`} />
      <AdSlot yer="icerik" />
      <KumeNotu />
      <BaglantiListesi baslik={`${PT_AD[k.pt]}: üniversite türüne göre`} ogeler={[...(k.kapsam ? [[`Tüm üniversiteler (${sayi(ana.kayitlar.length)})`, ana.adres] as [string, string]] : []),
        ...kardes.map((x): [string, string] => [`${x.kapsam!.ad} (${sayi(x.kayitlar.length)})`, x.adres])]} />
      {k.kapsam && <BaglantiListesi baslik={`${k.kapsam.ad}: diğer puan türleri`} ogeler={ayniKapsam.map((x) => [`${PT_AD[x.pt]} (${sayi(x.kayitlar.length)})`, x.adres])} />}
      <BaglantiListesi baslik="Ayrıca bak" ogeler={[...(tur ? [[tur.kapsam === TAM_BURSLU ? "Tam burslu vakıf programları: üniversiteler" : `${tur.kapsam.ad}: üniversite listesi`, tur.adres] as [string, string]] : []),
        ["Bütün puan türleri", "/puan-turu/"], ["Bölümler", "/bolum/"], ["Netlerinden puan ve sıra hesapla", "/hesapla/"]]} />
    </div>
  );
}
export const UniTablosu = ({ v, baslik }: { v: string; baslik: string }) => <SikiTablo v={v} kok="/universite/" ilk="Üniversite" sutunlar={UNI_SUTUN} baslik={baslik} />;

/** Üniversite türü ya da tam burslu sayfası: özet, puan türlerine göre bağlantılar, üniversite tablosu */
export function TurSayfasiGovde({ t }: { t: TurSayfasi }) {
  const o = kumeOzeti(t.kayitlar), burslu = t.kapsam === TAM_BURSLU, ad = burslu ? "Tam burslu vakıf programları" : t.kapsam.ad;
  const pt = kumeler().filter((x) => x.kapsam === t.kapsam);
  const sayilar = PUAN_TURLERI.map((p) => [p, t.kayitlar.filter((x) => x.pt === p)] as const).filter(([, x]) => x.length > 0);
  return (
    <div className="mx-auto max-w-6xl px-4 py-4">
      <Kirinti yol={burslu ? [["Üniversiteler", "/universite/"], ["Vakıf üniversiteleri", "/universite-turu/vakif/"], ["Tam burslu", t.adres]] : [["Üniversiteler", "/universite/"], [t.kapsam.ad, t.adres]]} />
      <h1 className="mt-4 text-3xl font-extrabold">{turBasligi(t)}</h1>
      <VeriDamgasi />
      <OzetCumlesi o={o} giris="" yer={YER[t.kapsam.slug]} ne={burslu ? "tam burslu program" : undefined} sira={false} />
      <ul className="mt-2 max-w-3xl list-disc pl-5" data-pt-ozet>{sayilar.map(([p, x]) => { const z = kumeOzeti(x); return (
        <li key={p}>{p}: {sayi(x.length)} program{z.enIyi && <>; {SIRA_YILI} verisinde son yerleşenin sırası {sayi(z.enIyi.sira)} ({z.enIyi.ad}, {z.enIyi.uni}){z.enGenis && <> ile {sayi(z.enGenis.sira)} ({z.enGenis.ad}, {z.enGenis.uni}) arasında</>}</>}.</li>); })}</ul>
      <p className="mt-2 max-w-3xl text-sm text-soluk">Sıralar her puan türünün kendi sıralamasıdır; puan türleri arasında karşılaştırılmaz. TYT sıraları 2 yıllık (ön lisans) programlarındır. {OZEL_NOTU}</p>
      <p className="mt-2 max-w-3xl text-sm text-soluk" data-tanim>{burslu ? TAM_BURSLU_TANIM : "Üniversite türü ÖSYM tablosundaki kayda göredir."} Sayılar yalnızca genel kontenjandır.</p>
      <p className="yazdirma mt-4 flex flex-wrap gap-2"><Link prefetch={false} className="btn-ana" href={aramaAdresi(sayilar[0]![0], t.kapsam)}>Sıralamana göre filtrele</Link></p>
      {pt.length > 0 && <BaglantiListesi baslik={`${ad}: puan türüne göre bölümler`} aciklama="Her sayfada bölümlerin taban puanı ve başarı sırası aralığı" ogeler={pt.map((x) => [`${PT_AD[x.pt]} (${sayi(x.kayitlar.length)})`, x.adres])} />}
      <h2 className="mt-8 mb-3 text-xl font-bold">{burslu ? "Tam burslu programı olan vakıf üniversiteleri" : t.kapsam.ad}</h2>
      <p className="mb-2 text-sm text-soluk">{burslu ? "Tam burslu" : "Toplam"} program sayısına göre dizili.{burslu ? " Kontenjan yalnızca tam burslu programların kontenjanıdır." : ""}</p>
      <UniTablosu v={uniSatirlari(t.kayitlar)} baslik={`${ad}: üniversite listesi`} />
      <AdSlot yer="icerik" />
      <KumeNotu />
      <BaglantiListesi baslik="Diğer üniversite türleri" ogeler={turSayfalari().filter((x) => x.adres !== t.adres).map((x) => [x.kapsam === TAM_BURSLU ? "Tam burslu vakıf programları" : x.kapsam.ad, x.adres])} />
      <BaglantiListesi baslik="Ayrıca bak" ogeler={[["Bütün puan türleri", "/puan-turu/"], ["Üniversiteler", "/universite/"], ["Şehirler", "/il/"]]} />
    </div>
  );
}

/** Dizin sayfalarının üstündeki kısa bağlantı satırı (yeni liste sayfaları yetim kalmasın) */
export function KisaBaglantilar({ baslik, ogeler }: { baslik: string; ogeler: [ad: string, adres: string][] }) {
  return <nav aria-label={baslik} className="yazdirma mt-3 flex max-w-3xl flex-wrap items-center gap-x-4 text-sm"><span className="font-semibold">{baslik}:</span>
    {ogeler.map(([ad, a]) => <Link key={a} prefetch={false} href={a} className="inline-flex min-h-11 min-w-11 items-center justify-center underline underline-offset-4">{ad}</Link>)}</nav>;
}
export const ptBaglantilari = () => kumeler().filter((k) => !k.kapsam).map((k): [string, string] => [k.pt === "TYT" ? "2 yıllık (TYT)" : k.pt, k.adres]);
export const turBaglantilari = () => turSayfalari().map((t): [string, string] => [t.kapsam === TAM_BURSLU ? "Tam burslu" : t.kapsam.ad.replace(/ üniversite(ler|leri)$/, "").replace("Yurt dışındaki", "Yurt dışı"), t.adres]);

/** Liste sayfalarının dipnotu: yalnızca bu sayfalarda geçerli olan maddeler (yıldız ve program kodu yok) */
export function KumeNotu() {
  return <p className="mt-6 max-w-3xl text-sm text-soluk">Program, kontenjan ve taban puanları ÖSYM {PUAN_YILI} yerleştirme sonuçlarından, başarı sıraları ÖSYM {PUAN_YILI} tercih kılavuzundan ({SIRA_YILI} yerleştirmesi) alınır; yalnızca genel kontenjan içindir. {PUAN_YILI} başarı sıraları henüz yayımlanmadı. “—” resmî tabloda bilgi olmadığını gösterir. Programları tek tek görmek için bölüm ya da üniversite adına bas. <Link href="/hakkinda/" prefetch={false} className="underline underline-offset-4">Veri kaynakları</Link></p>;
}
/** Üniversite türü sayfası başlığı: tabloda program ve kontenjan var, taban/sıra yalnızca puan türü özetinde */
export const turBasligi = (t: TurSayfasi) => t.kapsam === TAM_BURSLU ? `Tam burslu vakıf üniversitesi programları ${PUAN_YILI}` : `${t.kapsam.ad}: program ve kontenjan listesi ${PUAN_YILI}`;
