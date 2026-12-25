"use client";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, LayoutList, Search, Table2, X } from "lucide-react";
import { VERI_TARIHI } from "@/components/VeriDamgasi";
import { REKLAM_ONIZLEME, REKLAM_SLOT, SITE, VERI_GUNCELLEME } from "@/lib/site";
import Link from "next/link";
import { Fragment, startTransition, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { PUAN_TURLERI, PUAN_YILI, PUAN_YILLARI, SIRA_YILI, araligi, geride, olasilik, programlar, sade, sayi, veriAdresi, type Program, type PuanTuru } from "@/lib/data";
import { SIRALAMA_OLCUTLERI, dizinHazirla, dogalYon, sirala, sozcukler, type Sirala, type Yon } from "@/lib/arama";
import { ayrintiAc, ayrintiKodu } from "@/lib/ayrintiUrl";
import { KIYAS_SINIRI, TERCIH_SINIRI, siraYaz, useKiyas, useListe, usePuanlar, usePuanTuru, useSiralar, yaz } from "@/lib/store";
import { dizimDurumu, gecerliPuan } from "@/lib/puanKiyas";
import { liste, sayiOku, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { AdSlot, useReklam } from "./AdSlot";
import { GENEL_KONTENJAN_NOTU } from "./Ayrinti";
import { BosDurum, type Oneri, type PtOnerisi } from "./BosDurum";
import { OzetSeridi } from "./OzetSeridi";
import { adaGoreAyir, barajGizli, kurallar, ozetSay, rakam, type Aralik, type Dol, type Filtre, type Gorunum } from "@/lib/suzgec";
import { Pencere } from "./Pencere";
import { ProgramKarti } from "./ProgramKarti";
import { ProgramTablosu } from "./ProgramTablosu";
import { PUAN_OLCEK_NOTU } from "./Sparkline";
import { JsGerekli } from "./JsGerekli";


/** Adresle eşitlenen tüm ekran durumu; pt ve sira store'un aynasıdır */
interface Durum extends Filtre { sirala: Sirala; yon: Yon; gorunum: Gorunum; pt: PuanTuru | null; sira: number | null }
const BOS: Filtre = { q: "", tur: [], ucret: [], dil: [], sure: [], sehir: [], haric: [], aralik: "akilli", enAz: "", enCok: "", dol: "goster" };
const VARSAYILAN: Durum = { ...BOS, sirala: "sira", yon: "artan", gorunum: "kart", pt: null, sira: null };
const SAYFA = 24;
/*
 * Yan reklam sütunu (≥1280px) hidrasyonu beklemeden açılır, yoksa sonuçlar sonradan 60px sağa kayıyordu (masaüstü CLS).
 * Önizleme derlemesinde hep; canlıda reklam yeri tanımlıysa ve onay "kabul" ise (layout betiği <html data-onay>'ı boyamadan önce yazar).
 * Oturum içinde verilen onay için useReklam'ın sınıfı da kalır.
 */
const YAN_SUTUN = REKLAM_ONIZLEME ? "xl:grid-cols-[300px_minmax(0,1fr)]" : SITE.adClient && REKLAM_SLOT.yan ? "[html[data-onay=kabul]_&]:xl:grid-cols-[300px_minmax(0,1fr)]" : "";
const YAN_KENAR = REKLAM_ONIZLEME ? "xl:static xl:max-h-none xl:overflow-visible" : SITE.adClient && REKLAM_SLOT.yan ? "[html[data-onay=kabul]_&]:xl:static [html[data-onay=kabul]_&]:xl:max-h-none [html[data-onay=kabul]_&]:xl:overflow-visible" : "";
/** YKS puanlarının üst sınırı: sıra kutusundaki bu kadar küçük bir sayı büyük olasılıkla puandır */
const PUAN_UST = 600;
const TR = new Intl.Collator("tr");
/** Yalnızca fakülte adından eşleşen programların ayracı: aramanın kapsamı dürüstçe söylenir */
function BenzerBaslik({ n, q, ilk, ornek }: { n: number; q: string; ilk: boolean; ornek?: Program }) {
  return (
    <div data-benzer className="mt-6 mb-1 border-l-2 border-cizgi-alan pl-3">
      <h2 className="text-base font-bold">Benzer programlar <span className="rakam font-semibold text-soluk">({sayi(n)})</span></h2>
      <p className="mt-0.5 max-w-prose text-sm text-soluk">{ilk ? <>Adında “{q.trim()}” geçen program yok. </> : <>Adında “{q.trim()}” geçmiyor. </>}Aradığın sözcüklerden biri fakültesinin adında geçtiği için listeleniyor{ornek && <> (ör. {ornek.ad.replace(/ \(.*$/, "")}: {ornek.fak})</>}.</p>
    </div>
  );
}

/** "Sıra 50.000–120.000"; ters girilen sınırlar süzgeçle aynı biçimde sıraya konur */
function elleEtiket(x: number | null, y: number | null) {
  const [a, b] = x && y ? [Math.min(x, y), Math.max(x, y)] : [x, y];
  return `Sıra ${a ? sayi(a) : "1"}–${b ? sayi(b) : "…"}`;
}
/** ÖSYM "Burslu" = öğrenim ücretinin tamamı burs (kılavuz); hızlı seçimdeki "Tam burslu" ile aynı ad */
const ucretAdi = (x: string) => (x === "Burslu" ? "Tam burslu" : x);
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const secenek = <T extends string>(x: string | null, hepsi: readonly T[], bos: T): T => (hepsi as readonly string[]).includes(x ?? "") ? (x as T) : bos;
const OLCUT_ADI: Record<Sirala, string> = {
  sira: "En iyi sıradan başla", puan: "Taban puana göre", uni: "Üniversite adına göre", ad: "Program adına göre",
  sehir: "Şehre göre", tur: "Üniversite türüne göre", kont: "Kontenjana göre", durum: "Önce güvenliler",
};
/** Yönün okunur adı: [artan, azalan] */
const YON_ADI: Record<Sirala, [string, string]> = {
  sira: ["iyi sıradan geriye", "geri sıradan iyiye"], puan: ["düşük puandan yükseğe", "yüksek puandan düşüğe"],
  uni: ["A'dan Z'ye", "Z'den A'ya"], ad: ["A'dan Z'ye", "Z'den A'ya"], sehir: ["A'dan Z'ye", "Z'den A'ya"], tur: ["A'dan Z'ye", "Z'den A'ya"],
  kont: ["azdan çoğa", "çoktan aza"], durum: ["güvenliden iddialıya", "iddialıdan güvenliye"],
};

/** Sıra yazılıysa liste önce güvenlileri gösterir (en iyi sıradan başlamak hep iddialıları öne çıkarıyordu) */
const varsayilanOlcut = (sira: number | null): Sirala => (sira ? "durum" : "sira");
/** Sıra ilk kez yazılınca / silinince, kullanıcı ölçüt seçmemişse varsayılan ölçüte geç */
function siraGecisi(x: Durum, sira: number | null): Pick<Durum, "sirala" | "yon"> {
  if (!x.sira === !sira || x.sirala !== varsayilanOlcut(x.sira) || x.yon !== dogalYon(x.sirala)) return { sirala: x.sirala, yon: x.yon };
  const k = varsayilanOlcut(sira);
  return { sirala: k, yon: dogalYon(k) };
}

const KOD: UrlKodlayici<Durum> = {
  yaz: (d) => {
    const r = {
      sira: d.sira ? String(d.sira) : undefined,
      q: d.q.trim() || undefined,
      sehir: d.sehir, haric: d.haric, tur: d.tur, ucret: d.ucret, dil: d.dil, sure: d.sure.map(String),
      aralik: d.aralik !== "akilli" ? d.aralik : undefined,
      enaz: d.aralik === "elle" ? String(rakam(d.enAz) ?? "") : undefined,
      encok: d.aralik === "elle" ? String(rakam(d.enCok) ?? "") : undefined,
      sirala: d.sirala !== varsayilanOlcut(d.sira) ? d.sirala : undefined,
      // Yön yalnızca ölçütün doğal yönünden farklıysa yazılır (puan/kontenjan büyükten küçüğe, diğerleri artan)
      yon: d.yon !== dogalYon(d.sirala) ? d.yon : undefined,
      dolmayan: d.dol !== "goster" ? d.dol : undefined,
      gorunum: d.gorunum !== "kart" ? d.gorunum : undefined,
    };
    // SAY varsayılandır; yine de başka bir durum yazılıyorsa puan türünü de yaz ki bağlantı her cihazda aynı ekranı açsın
    const dolu = Object.values(r).some((v) => (Array.isArray(v) ? v.length > 0 : !!v));
    // Açık ayrıntı (ayrintiUrl.ts) adres yeniden yazılırken silinmesin
    return { pt: d.pt && (d.pt !== "SAY" || dolu) ? d.pt : undefined, ...r, ayrinti: ayrintiKodu() ?? undefined };
  },
  oku: (p, v) => {
    // `ayrinti` parametresi burada bilerek okunmaz: onu ayrintiUrl.ts yönetir
    const ham = p.get("pt");
    const pt = ham ? PUAN_TURLERI.find((t) => sade(t) === sade(ham)) ?? null : null;
    const s = sayiOku(p, "sira");
    const metin = (ad: string) => [...new Set(liste(p, ad).filter((x) => x.length <= 80))].slice(0, 90);
    const aralik = secenek<Aralik>(p.get("aralik"), ["akilli", "tumu", "elle"], "akilli");
    const sinir = (ad: string) => { const n = sayiOku(p, ad); return n && Number.isInteger(n) && n > 0 && n < 1e7 ? String(n) : ""; };
    const sira = s && Number.isInteger(s) && s > 0 && s < 1e7 ? s : null;
    const olcut = secenek<Sirala>(p.get("sirala"), SIRALAMA_OLCUTLERI, varsayilanOlcut(sira));
    return {
      ...v, pt, sira,
      q: (p.get("q") ?? "").slice(0, 100),
      sehir: metin("sehir"), haric: metin("haric"), tur: metin("tur"), ucret: metin("ucret"), dil: metin("dil"),
      sure: [...new Set(liste(p, "sure").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 8))],
      aralik, enAz: aralik === "elle" ? sinir("enaz") : "", enCok: aralik === "elle" ? sinir("encok") : "",
      sirala: olcut, yon: secenek<Yon>(p.get("yon"), ["artan", "azalan"], dogalYon(olcut)),
      dol: secenek<Dol>(p.get("dolmayan"), ["goster", "gizle", "yalniz"], "goster"),
      gorunum: secenek<Gorunum>(p.get("gorunum"), ["kart", "tablo"], "kart"),
    };
  },
};

function Bolum({ baslik, children, not }: { baslik: string; children: ReactNode; not?: string }) {
  return (
    <fieldset className="border-t border-cizgi pt-3 pb-5">
      <legend className="ust float-left mb-2 w-full">{baslik}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
      {not && <p className="mt-2 text-xs text-soluk">{not}</p>}
    </fieldset>
  );
}

/** Seçenek ve yanında veride kaç program olduğu: "Vakıf 1.204" */
function Secenekler<T extends string | number>({ baslik, hepsi, secili, sec, yazi }: {
  baslik: string; hepsi: [T, number][]; secili: T[]; sec: (x: T) => void; yazi?: (x: T) => string;
}) {
  if (!hepsi.length) return null;
  return (
    <Bolum baslik={baslik}>{hepsi.map(([x, n]) => (
      <button key={x} type="button" className="hap" aria-pressed={secili.includes(x)} onClick={() => sec(x)}>
        {yazi ? yazi(x) : x}<span className="rakam text-xs font-normal opacity-75 [[aria-pressed=true]>&]:opacity-100">{" "}{sayi(n)}</span></button>))}
    </Bolum>
  );
}

function FiltreFormu({ f, guncelle, veri }: { f: Filtre; guncelle: (d: Partial<Filtre>) => void; veri: Program[] }) {
  const s = useMemo(() => {
    const say = <T,>(al: (p: Program) => T | null) => {
      const m = new Map<T, number>();
      for (const p of veri) { const v = al(p); if (v !== null && v !== "") m.set(v, (m.get(v) ?? 0) + 1); }
      return [...m].sort((a, b) => b[1] - a[1]);
    };
    let geri = 0;
    for (const p of veri) if (geride(p)) geri++;
    return {
      tur: say((p) => p.tur), ucret: say((p) => p.ucret), dil: say((p) => p.dil),
      sure: say((p) => p.sure).sort((a, b) => a[0] - b[0]), sehir: say((p) => p.sehir).sort((a, b) => TR.compare(a[0], b[0])),
      geri, toplam: veri.length,
    };
  }, [veri]);
  const dolSay: Record<Dol, number> = { goster: s.toplam, gizle: s.toplam - s.geri, yalniz: s.geri };
  return (
    <div>
      <p className="mb-3 text-xs text-soluk">Seçeneklerin yanındaki sayılar, aramandan ve sıralamandan bağımsız olarak tüm <span className="rakam">{sayi(s.toplam)}</span> programı sayar. Seçimine uyan sonuç sayısı alttaki düğmede.</p>
      <Bolum baslik={`Başarı sırası aralığı (${SIRA_YILI})`}>
        {([["akilli", "Bana uygun"], ["elle", "Elle gir"], ["tumu", "Tümü"]] as const).map(([v, ad]) => (
          <button key={v} type="button" className="hap" aria-pressed={f.aralik === v} onClick={() => guncelle({ aralik: v })}>{ad}</button>))}
        {f.aralik === "elle" && <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <label className="text-sm">En iyi sıra<input className="alan rakam mt-1" inputMode="numeric" enterKeyHint="done" placeholder="50.000" value={f.enAz} onChange={(e) => guncelle({ enAz: e.target.value })} /></label>
          <label className="text-sm">En son sıra<input className="alan rakam mt-1" inputMode="numeric" enterKeyHint="done" placeholder="120.000" value={f.enCok} onChange={(e) => guncelle({ enCok: e.target.value })} /></label>
        </div>}
      </Bolum>
      <div className="border-t border-cizgi pt-3 pb-5">
        <label className="block"><span className="ust">Şehir <span className="normal-case tracking-normal">· {sayi(s.sehir.length)} şehir</span></span>
          <select className="alan mt-2" value="" onChange={(e) => e.target.value && guncelle({ sehir: cevir(f.sehir, e.target.value), haric: f.haric.filter((x) => x !== e.target.value) })}>
            <option value="">{f.sehir.length ? "Bir şehir daha ekle" : "Tüm şehirler"}</option>
            {s.sehir.filter(([x]) => !f.sehir.includes(x)).map(([x, n]) => <option key={x} value={x}>{x} ({sayi(n)})</option>)}
          </select>
        </label>
        {f.sehir.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{f.sehir.map((x) => (
          <button key={x} type="button" className="hap border-metin" aria-label={`${x} şehrini kaldır`} onClick={() => guncelle({ sehir: cevir(f.sehir, x) })}>{x}<X size={15} aria-hidden /></button>))}</div>}
        <label className="mt-4 block"><span className="ust">Hariç tutulacak şehir</span>
          <select className="alan mt-2" value="" onChange={(e) => e.target.value && guncelle({ haric: cevir(f.haric, e.target.value), sehir: f.sehir.filter((x) => x !== e.target.value) })}>
            <option value="">{f.haric.length ? "Bir şehri daha hariç tut" : "Hiçbiri"}</option>
            {s.sehir.filter(([x]) => !f.haric.includes(x)).map(([x]) => <option key={x} value={x}>{x}</option>)}
          </select>
        </label>
        {f.haric.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{f.haric.map((x) => (
          <button key={x} type="button" className="hap border-metin" aria-label={`${x} hariç süzgecini kaldır`} onClick={() => guncelle({ haric: cevir(f.haric, x) })}>{x} hariç<X size={15} aria-hidden /></button>))}</div>}
      </div>
      <Secenekler baslik="Üniversite türü" hepsi={s.tur} secili={f.tur} sec={(x) => guncelle({ tur: cevir(f.tur, x) })} />
      <Secenekler baslik="Ücret durumu" hepsi={s.ucret} secili={f.ucret} sec={(x) => guncelle({ ucret: cevir(f.ucret, x) })} yazi={ucretAdi} />
      <Secenekler baslik="Öğretim süresi" hepsi={s.sure} secili={f.sure} sec={(x) => guncelle({ sure: cevir(f.sure, x) })} yazi={(x) => `${x} yıl`} />
      <Secenekler baslik="Öğretim dili" hepsi={s.dil} secili={f.dil} sec={(x) => guncelle({ dil: cevir(f.dil, x) })} />
      <Bolum baslik="Dolmayan / yeni açılan" not="Kontenjanı dolmayan programlarda taban rekabetle oluşmaz; bu programlar her sıralamada sona alınır.">
        {([["goster", "Göster"], ["gizle", "Gizle"], ["yalniz", "Yalnızca bunlar"]] as const).map(([v, ad]) => (
          <button key={v} type="button" className="hap" aria-pressed={f.dol === v} onClick={() => guncelle({ dol: v })}>
            {ad}<span className="rakam text-xs font-normal opacity-75 [[aria-pressed=true]>&]:opacity-100">{" "}{sayi(dolSay[v])}</span></button>))}
      </Bolum>
    </div>
  );
}

/** Çip girişi: 200 ms belirme; hareket azaltılmışsa geçiş yok */
const GIRIS = "motion-safe:transition-[opacity,translate] motion-safe:duration-200 motion-safe:ease-out starting:opacity-0 starting:translate-y-1";

/** Telefonda "Tamam/Ara" tuşu: klavye kapanır, sonuç listesinin başı görünür (filtre ve hızlı seçimler arada kalıyordu) */
const sonucaGit = (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key !== "Enter" || !matchMedia("(max-width: 767px)").matches) return;
  e.currentTarget.blur();
  document.getElementById("sonuclar")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
};

export function Kesif() {
  const pt = usePuanTuru(), siralar = useSiralar(), sira = siralar[pt] ?? null, aday = gecerliPuan(usePuanlar()[pt], sira), listeK = useListe(), kiyas = useKiyas();
  const [gelen, setGelen] = useState<{ pt: PuanTuru; veri: Program[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [d, setD, hazir] = useUrlDurum<Durum>(VARSAYILAN, KOD);
  const [adet, setAdet] = useState(SAYFA);
  const [cekmece, setCekmece] = useState(false);
  const aramaRef = useRef<HTMLInputElement>(null);
  const ptId = useId(), gorunumId = useId();
  useAramaKisayolu(aramaRef);

  // Adresteki pt/sira açılışta bir kez store'a uygulanır; sonra store → adres yönünde eşitlenir
  const uygulandi = useRef<PuanTuru | false>(false);
  useEffect(() => {
    if (!hazir) return;
    if (uygulandi.current === false) {
      const hedef = d.pt ?? usePuanTuru.al();
      uygulandi.current = hedef;
      if (d.pt && d.pt !== usePuanTuru.al()) yaz("puanTuru", d.pt);
      if (d.sira) siraYaz(hedef, d.sira);
      const s = d.sira ?? useSiralar.al()[hedef] ?? null;
      setD((x) => (x.pt === hedef && x.sira === s ? x : { ...x, ...siraGecisi(x, s), pt: hedef, sira: s }));
      return;
    }
    setD((x) => (x.pt === pt && x.sira === sira ? x : { ...x, ...siraGecisi(x, sira), pt, sira }));
    // d.pt/d.sira bilerek bağımlılık değil: yalnızca ilk uygulamada okunur
  }, [hazir, pt, sira, setD]);

  // Telefonda sırası olanın ilk ekranı sonuçlara kalır: ipucu gizlenir (layout'taki betik bunu boyamadan önce de yapar, kayma olmaz)
  useEffect(() => {
    if (!hazir) return;
    const h = document.documentElement;
    if (sira) h.dataset.sira = "1"; else delete h.dataset.sira;
    return () => { delete h.dataset.sira; };
  }, [hazir, sira]);
  useEffect(() => {
    let canli = true;
    // Geçiş olarak: 24 kartın ilk çizimi tek uzun görev olmaz, React tarayıcıya ara verir (TBT)
    programlar(pt).then((veri) => { if (canli) startTransition(() => { setGelen({ pt, veri }); setHata(false); }); }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [pt, deneme]);
  useEffect(() => {
    const ac = () => setCekmece(true);
    const q = new URLSearchParams(location.search);
    if (q.has("filtre")) {
      ac();
      q.delete("filtre");
      const s = q.toString();
      history.replaceState(history.state, "", location.pathname + (s ? `?${s}` : "") + location.hash);
    }
    window.addEventListener("yks:filtre", ac);
    return () => window.removeEventListener("yks:filtre", ac);
  }, []);

  const veri = gelen?.pt === pt ? gelen.veri : null;
  // Yazım hatası dizini arama kutusuna girilince kurulur: açılışta ana iş parçacığını meşgul etmez, ilk tuştan önce hazırdır
  const dizinKur = () => { if (veri) setTimeout(() => dizinHazirla(veri), 0); };

  // Adresten gelen ama bu veride olmayan seçimleri (bozuk/eski bağlantı) bir kez temizle
  const temizlendi = useRef(false);
  useEffect(() => {
    if (!veri || temizlendi.current || uygulandi.current === false || uygulandi.current !== pt) return;
    temizlendi.current = true;
    const var_ = <T,>(al: (p: Program) => T) => { const s = new Set(veri.map(al)); return (x: T) => s.has(x); };
    setD((x) => {
      const y = { ...x, sehir: x.sehir.filter(var_((p) => p.sehir)), haric: x.haric.filter(var_((p) => p.sehir)), tur: x.tur.filter(var_((p) => p.tur)),
        ucret: x.ucret.filter(var_((p) => p.ucret ?? "")), dil: x.dil.filter(var_((p) => p.dil ?? "")), sure: x.sure.filter(var_((p) => p.sure)) };
      const ayni = (["sehir", "haric", "tur", "ucret", "dil", "sure"] as const).every((k) => y[k].length === x[k].length);
      return ayni ? x : y;
    });
  }, [veri, pt, setD]);

  const f: Filtre = d;
  const guncelle = (x: Partial<Filtre>) => { setD((y) => ({ ...y, ...x })); setAdet(SAYFA); };
  const tureGec = (x: PuanTuru, e: Partial<Filtre> = {}) => { yaz("puanTuru", x); guncelle({ dil: [], sure: [], ...e }); };
  const siraSec = (k: Sirala, yon: Yon) => { setD((x) => ({ ...x, sirala: k, yon })); setAdet(SAYFA); };
  const fd = useDeferredValue(f);
  const aktif = useMemo(() => kurallar(fd, sira, veri), [fd, sira, veri]);

  // Sıralama yalnızca veri veya ölçüt değişince yapılır; süzme sırayı korur. Dolmayan/yeni açılanlar hep en altta.
  const durumSirasi = d.sirala === "durum" ? sira : null, durumPuani = d.sirala === "durum" ? aday : null;
  const sirali = useMemo(() => (veri
    ? sirala(veri, d.sirala, d.yon, { geride, durum: (p) => dizimDurumu(p, durumSirasi, durumPuani) })
    : []), [veri, d.sirala, d.yon, durumSirasi, durumPuani]);
  const sonuc = useMemo(() => (aktif.length ? sirali.filter((p) => aktif.every((k) => k.test(p))) : sirali), [sirali, aktif]);
  const ozet = useMemo(() => ozetSay(sonuc, sira), [sonuc, sira]);
  // Adı eşleşenler önde, yalnız fakülte adından gelenler ayrı başlık altında sonda (toplam aynı)
  const ayrim = useMemo(() => adaGoreAyir(sonuc, fd.q, veri), [sonuc, fd.q, veri]);
  const gosterilen = useMemo(() => (ayrim.fakulte.length ? [...ayrim.ad, ...ayrim.fakulte] : sonuc), [ayrim, sonuc]);
  const sinir = ayrim.fakulte.length ? ayrim.ad.length : -1;
  // Rozet yalnızca kullanıcının seçtiği filtreleri sayar: varsayılan "Bana uygun" aralığı sayılmaz
  const gizli = useMemo(() => barajGizli(sirali, aktif, sira, f.aralik), [sira, f.aralik, aktif, sirali]);
  const sayac = aktif.filter((k) => k.id !== "q" && !(k.id === "aralik" && f.aralik === "akilli")).length;
  useEffect(() => { window.dispatchEvent(new CustomEvent("yks:filtre-sayisi", { detail: sayac })); }, [sayac]);

  const devlet = f.tur.length === 1 && f.tur[0] === "Devlet";
  const hizli: [string, boolean, () => void][] = [
    ["Sadece devlet", devlet, () => guncelle({ tur: devlet ? [] : ["Devlet"] })],
    ["Tam burslu", f.ucret.includes("Burslu"), () => guncelle({ ucret: cevir(f.ucret, "Burslu") })],
    ["İngilizce", f.dil.includes("İngilizce"), () => guncelle({ dil: cevir(f.dil, "İngilizce") })],
    ["4 yıllık", f.sure.includes(4), () => (pt === "TYT" ? tureGec("SAY", { sure: [4] }) : guncelle({ sure: cevir(f.sure, 4) }))],
    ["2 yıllık", f.sure.includes(2), () => (pt === "TYT" ? guncelle({ sure: cevir(f.sure, 2) }) : tureGec("TYT", { sure: [2] }))],
  ];
  // Boş durum: her filtre tek başına kaldırılınca kaç sonuç çıkar; en çok getireni başa
  const oneri = useMemo<Oneri[]>(() => (veri && !sonuc.length
    ? aktif.map((k) => ({ id: k.id, ad: k.ad, n: veri.filter((p) => aktif.every((x) => x === k || x.test(p))).length,
      kaldir: () => { setD((y) => ({ ...y, ...k.kaldir })); setAdet(SAYFA); } }))
      // Aranan kelimeyi bırakmak en son öneri: öğrenci aradığı bölümden vazgeçmek istemez
      .sort((a, b) => Number(a.id === "q") - Number(b.id === "q") || b.n - a.n)
    : []), [veri, sonuc, aktif, setD]);
  // Boş sonuçtan çıkış: her şeyi kaldırıp bütün programları gösterir
  const temizle = () => guncelle({ ...BOS, aralik: "tumu" });
  // Araç çubuğu ve filtre paneli: arama ve filtreler varsayılana ("Bana uygun") döner; sıra kullanıcının verisidir, silinmez
  const sifirla = () => guncelle({ ...BOS });
  // Arama bu puan türünde hiç sonuç vermezse: aranan bölüm başka bir puan türünde var mı (küçük ad dosyası yalnızca o an yüklenir)
  const [adlar, setAdlar] = useState<Record<string, Record<string, number>> | null>(null);
  const bosArama = !!veri && !sonuc.length && !!f.q.trim();
  useEffect(() => {
    if (!bosArama || adlar) return;
    let canli = true;
    fetch(veriAdresi("bolum-adlari")).then((r) => (r.ok ? r.json() : null)).then((x) => { if (canli && x) setAdlar(x); }, () => {});
    return () => { canli = false; };
  }, [bosArama, adlar]);
  const ptOnerileri = useMemo<PtOnerisi[]>(() => {
    if (!bosArama || !adlar) return [];
    const k = sade(f.q).split(/\s+/).filter(Boolean);
    const say = (x: PuanTuru) => Object.entries(adlar[x] ?? {}).reduce((t, [a, n]) => t + (k.every((w) => a.includes(w)) ? n : 0), 0);
    // Aranan ad bu türde de geçiyorsa sonucu başka filtre kesiyor: öneri yanlış olur
    if (say(pt) > 0) return [];
    return PUAN_TURLERI.filter((x) => x !== pt).map((x) => ({ pt: x, n: say(x),
      gec: () => tureGec(x, { q: f.q }) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  }, [bosArama, adlar, f.q, pt]); // eslint-disable-line react-hooks/exhaustive-deps

  // Etkin filtre çipleri: her biri tek dokunuşla kaldırılır
  const kaldirCip = (ad: string, etiket: string, yap: () => void) => ({ ad, etiket, yap });
  const cipler = [
    ...f.sehir.map((x) => kaldirCip(x, `${x} şehrini kaldır`, () => guncelle({ sehir: cevir(f.sehir, x) }))),
    ...f.haric.map((x) => kaldirCip(`${x} hariç`, `${x} hariç süzgecini kaldır`, () => guncelle({ haric: cevir(f.haric, x) }))),
    ...f.tur.map((x) => kaldirCip(x, `${x} süzgecini kaldır`, () => guncelle({ tur: cevir(f.tur, x) }))),
    ...f.ucret.map((x) => kaldirCip(ucretAdi(x), `${ucretAdi(x)} süzgecini kaldır`, () => guncelle({ ucret: cevir(f.ucret, x) }))),
    ...f.dil.map((x) => kaldirCip(x, `${x} süzgecini kaldır`, () => guncelle({ dil: cevir(f.dil, x) }))),
    ...f.sure.map((x) => kaldirCip(`${x} yıl`, `${x} yıl süzgecini kaldır`, () => guncelle({ sure: cevir(f.sure, x) }))),
    ...(f.aralik === "elle" && (rakam(f.enAz) || rakam(f.enCok))
      ? [kaldirCip(elleEtiket(rakam(f.enAz), rakam(f.enCok)), "Sıra aralığını kaldır", () => guncelle({ aralik: "akilli", enAz: "", enCok: "" }))] : []),
    ...(f.dol !== "goster"
      ? [kaldirCip(f.dol === "gizle" ? "Dolmayan/yeni gizli" : "Yalnızca dolmayan/yeni", "Dolmayan / yeni açılan süzgecini kaldır", () => guncelle({ dol: "goster" }))] : []),
  ];
  const temizlenecek = cipler.length > 0 || !!f.q.trim() || f.aralik === "tumu";
  const yorum = sozcukler(f.q, veri);
  // Açılım yalnız bir şey anlatıyorsa gösterilir: "tıp" → "Tıp" gibi kendisine eşit açılım ("Tıp = Tıp") gizlenir
  const acilimlar = yorum.filter((x) => x.k && !(x.k.adlar.length === 1 && sade(x.k.adlar[0]!) === sade(x.k.kisa)));
  const duzeltmeler = yorum.filter((x) => x.duzeltme.length);
  const ac = (p: Program) => ayrintiAc(p.kod);
  const listedekiler = useMemo(() => new Set(listeK.map((x) => x.kod)), [listeK]);
  const kiyastakiler = useMemo(() => new Set(kiyas.map((x) => x.kod)), [kiyas]);
  const tablo = d.gorunum === "tablo";
  const { goster: yanReklam } = useReklam("yan");

  return (
    <>
      <JsGerekli arac="Program arama" />
      {/* Araç paneli: başlıktaki kobalt bandın devamı. Mobilde dış kaplar "contents" olur ki arama satırı
          sayfa boyunca yapışkan kalabilsin; masaüstünde tek satırlık ızgara. */}
      <div className="bant bg-bant text-bant-metin max-md:contents">
        <div className="mx-auto max-w-6xl max-md:contents md:grid md:grid-cols-[19rem_15rem_minmax(0,1fr)] md:items-start md:gap-x-5 md:px-4 md:pb-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 bg-bant px-4 pt-3 pb-2 md:col-span-3 md:border-t md:border-bant-cizgi md:px-0 md:pt-3">
            <h1 className="text-base font-bold tracking-tight text-white md:text-lg">Sıralamanı yaz, sana uygun programları gör</h1>
            <p className="text-xs text-bant-soluk" data-veri-damgasi>ÖSYM {PUAN_YILI} tabloları · güncelleme <time dateTime={VERI_GUNCELLEME}>{VERI_TARIHI}</time>{/* Mobilde program sayısı özet şeridinde zaten var: satır tek satıra sığsın */}{veri && <span className="max-sm:hidden"> · <span className="rakam">{sayi(veri.length)}</span> {pt} programı</span>}</p>
            {/* Sırasını bilmeyene yol ve puan türlerinin açılımı: sunucuda çizilir (ilk boyamada görünür, sonradan kaymaz) */}
            <p className="w-full text-xs text-bant-soluk" data-ipucu>Sıranı bilmiyorsan <Link className="font-semibold text-white underline underline-offset-4" href="/hesapla/">puanından hesapla</Link> ya da <Link className="font-semibold text-white underline underline-offset-4" href="/hesapla/?mod=net">netlerinden hesapla</Link>. SAY sayısal, EA eşit ağırlık, SÖZ sözel, DİL yabancı dil; TYT 2 yıllık (ön lisans) programlar.</p>
          </div>
          <div className="bg-bant px-4 pb-2 md:p-0">
            <span id={ptId} className="mb-1 block text-xs font-semibold text-bant-soluk">Puan türü</span>
            <div role="group" aria-labelledby={ptId} className="grid grid-cols-5 overflow-hidden rounded-kose border border-white/60">
              {PUAN_TURLERI.map((x) => (
                <button key={x} type="button" aria-pressed={pt === x} onClick={() => tureGec(x)}
                  className={`min-h-12 border-l border-white/60 md:min-h-14 text-sm font-semibold first:border-l-0 ${pt === x ? "bg-white text-[#14256b]" : "text-white hover:bg-white/10"}`}>{x}</button>))}
            </div>
          </div>
          <label className="block bg-bant px-4 pb-2 text-xs font-semibold text-bant-soluk md:p-0">Başarı sıralaman ({pt})
            <input className="rakam mt-1 block h-14 w-full rounded-kose border-0 bg-white px-3 text-[2rem] leading-none font-semibold text-[#121212] placeholder:text-[1.25rem] placeholder:font-normal placeholder:text-[#5f5b54]"
              inputMode="numeric" enterKeyHint="done" autoComplete="off" placeholder="Örn. 85.000"
              value={sira ? sayi(sira) : ""} onKeyDown={sonucaGit} onChange={(e) => { siraYaz(pt, rakam(e.target.value)); guncelle({ aralik: "akilli" }); }} />
          </label>
          {/* Puanını sıra kutusuna yazan aday: YKS puanları 100–600 arasıdır, bu kadar küçük bir sıra seyrektir */}
          {sira != null && sira <= PUAN_UST && <p className="bg-bant px-4 pb-2 text-sm text-white md:col-start-3 md:p-0 md:pt-2" data-puan-mi>
            {sayi(sira)} puanın mı? Bu kutuya başarı sırası yazılır. <Link className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" href={`/hesapla/?pt=${encodeURIComponent(pt)}&p=${sira}`}>{sayi(sira)} puanı sıraya çevir</Link></p>}
          {/* Mobilde kaydırırken arama, sonuç sayısı ve etkin filtreler elde kalır */}
          <div className="sticky top-0 z-20 bg-bant px-4 pt-1 pb-2 md:static md:p-0">
            <label className="block text-xs font-semibold text-bant-soluk"><span className="sr-only md:not-sr-only">Bölüm, üniversite, şehir veya kısaltma</span>
              <span className="relative block md:mt-1">
                <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#5f5b54]" />
                <input ref={aramaRef} className="block h-12 w-full rounded-kose border-0 bg-white pl-10 text-base font-normal text-[#121212] placeholder:text-[#5f5b54] md:h-14 md:pr-12"
                  type="search" enterKeyHint="search" autoComplete="off"
                  placeholder="bilgisayar ankara, odtü ceng, tıp…" onKeyDown={sonucaGit} onFocus={dizinKur} value={f.q} onChange={(e) => guncelle({ q: e.target.value })} />
                <kbd aria-hidden className="rakam pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-kose border border-[#8c877e] px-1.5 text-xs font-normal text-[#5f5b54] md:block">/</kbd>
              </span>
            </label>
            {(acilimlar.length > 0 || duzeltmeler.length > 0) && <p className="mt-1 text-xs text-bant-soluk">
              {[...acilimlar.map((x) => `${x.k!.kisa} = ${x.k!.adlar.join(" veya ")}`),
                ...duzeltmeler.map((x) => `“${x.w}” için aranan: ${x.duzeltme.slice(0, 3).join(", ")}`)].join(" · ")}</p>}
            <div className="relative -mx-4 mt-2 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:mt-3 md:flex-wrap md:overflow-visible md:px-0">
              <span className="shrink-0 pr-1 text-sm text-bant-soluk"><b className="rakam text-white">{veri ? sayi(sonuc.length) : "…"}</b> sonuç
                {/* Telefonda sıra varken özet şeridi gizlenir (globals.css): dağılım burada, aynı satırda */}
                {veri && sira && <span className="md:hidden" data-dagilim>: <b className="rakam text-white">{sayi(ozet.guvenli)}</b> güvenli, <b className="rakam text-white">{sayi(ozet.hedef)}</b> hedef, <b className="rakam text-white">{sayi(ozet.surpriz)}</b> iddialı</span>}</span>
              {cipler.map((c) => (
                <button key={c.etiket} type="button" aria-label={c.etiket} onClick={c.yap}
                  className={`hap border-white/70 text-white hover:bg-white/10 ${GIRIS}`}>{c.ad}<X size={15} aria-hidden /></button>))}
              <button type="button" className="btn shrink-0 px-2 font-medium text-white underline underline-offset-4 disabled:invisible" onClick={sifirla} disabled={!temizlenecek}>Arama ve filtreleri sıfırla</button>
            </div>
          </div>
        </div>
      </div>
      <OzetSeridi ozet={ozet} sira={sira} pt={pt} yukleniyor={!veri && !hata} />

      {/* ≥1280px'te yan reklam varsa sol sütun 300px olur: filtreler akar, reklam altında yapışkan kalır */}
      <div className={`mx-auto max-w-6xl px-4 pb-4 md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:pt-6 ${YAN_SUTUN} ${yanReklam ? "xl:grid-cols-[300px_minmax(0,1fr)]" : ""}`}>
        <div className="hidden md:block">
        <aside aria-label="Filtreler" className={`md:sticky md:top-4 md:max-h-[calc(100dvh-2rem)] md:overflow-y-auto md:overscroll-contain md:border-r md:border-cizgi md:pr-6 ${YAN_KENAR} ${yanReklam ? "xl:static xl:max-h-none xl:overflow-visible" : ""}`}>
          <div className="mb-1 flex items-center justify-between"><h2 className="text-base font-bold">Filtreler</h2>
            <button className="btn px-2 font-medium underline underline-offset-4" onClick={sifirla}>Sıfırla</button></div>
          {/* Veri gelmeden boş sayılarla çizilip sonra uzayan form altındakileri kaydırıyordu (masaüstü CLS): veriyle birlikte çizilir */}
          {veri ? <FiltreFormu f={f} guncelle={guncelle} veri={veri} /> : !hata && <p className="text-sm text-soluk" data-js-yukleniyor>Filtreler yükleniyor…</p>}
        </aside>
        <AdSlot yer="yan" className="sticky top-4 mt-8" />
        </div>
        <section aria-label="Sonuçlar" className="min-w-0 pt-3 md:pt-0">
          <div className="relative -mx-4 mb-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {hizli.map(([ad, secili, yap]) => <button key={ad} className="hap" aria-pressed={secili} onClick={yap}>{ad}</button>)}
          </div>
          <div id="sonuclar" className="flex scroll-mt-32 flex-wrap items-end justify-between gap-x-3 gap-y-2 border-b border-metin pb-3 md:scroll-mt-4">
            <div className="min-w-0">
              {/* Sonuç sayısı arama satırında zaten görünür: burada yalnız benzer sonuç varken görünür, yoksa ekran okuyucu için */}
              <p aria-live="polite" className={`text-sm leading-8 ${sinir >= 0 ? "" : "sr-only"}`}>{veri ? <><b className="rakam text-2xl leading-none font-semibold">{sayi(sinir >= 0 ? ayrim.ad.length : sonuc.length)}</b> program{sinir >= 0 && <span className="text-soluk"> + <span className="rakam">{sayi(ayrim.fakulte.length)}</span> benzer</span>}</> : hata ? "" : <span data-js-yukleniyor>Yükleniyor…</span>}</p>
              <p className="max-w-md text-xs text-soluk" data-yil-notu>Taban puanları {PUAN_YILI}, başarı sıraları {SIRA_YILI} yılına ait; {PUAN_YILI} sıraları bir sonraki tercih kılavuzunda yayımlanır.</p>
              <p className="mt-0.5 hidden max-w-md text-xs text-soluk md:block">{GENEL_KONTENJAN_NOTU}</p>
            </div>
            <div className="flex min-w-0 items-center gap-2 max-sm:w-full">
              <label className="min-w-0 flex-1 text-sm"><span className="sr-only">Listeyi şuna göre diz</span>
                <select className="min-h-11 w-full rounded-kose border border-cizgi-alan bg-kart px-2 text-base sm:w-auto" value={d.sirala}
                  onChange={(e) => { const k = e.target.value as Sirala; siraSec(k, dogalYon(k)); }}>
                  {SIRALAMA_OLCUTLERI.map((k) => <option key={k} value={k} disabled={k === "durum" && !sira}>{OLCUT_ADI[k]}{k === "durum" && !sira ? " (önce sıranı yaz)" : ""}</option>)}
                </select>
              </label>
              <button type="button" className="flex min-h-11 min-w-11 items-center justify-center rounded-kose border border-cizgi-alan hover:border-metin"
                aria-label={`Sıralama yönü: ${YON_ADI[d.sirala][d.yon === "artan" ? 0 : 1]}. Tersine çevir`} title="Sıralama yönünü tersine çevir"
                onClick={() => siraSec(d.sirala, d.yon === "artan" ? "azalan" : "artan")}>
                {d.yon === "artan" ? <ArrowUpNarrowWide size={18} aria-hidden /> : <ArrowDownWideNarrow size={18} aria-hidden />}</button>
              <span id={gorunumId} className="sr-only">Görünüm</span>
              <div role="group" aria-labelledby={gorunumId} className="flex overflow-hidden rounded-kose border border-cizgi-alan">
                {([["kart", "Kart", LayoutList], ["tablo", "Tablo", Table2]] as const).map(([v, ad, Ikon]) => (
                  <button key={v} type="button" aria-pressed={d.gorunum === v} onClick={() => setD((x) => ({ ...x, gorunum: v }))}
                    className={`flex min-h-11 min-w-11 items-center gap-1.5 px-3 text-sm font-semibold first:border-r first:border-cizgi-alan ${d.gorunum === v ? "secim" : "hover:bg-vurgu-zemin"}`}>
                    <Ikon size={16} aria-hidden /><span className="max-sm:sr-only">{ad}</span></button>))}
              </div>
              {/* Masaüstünde sabit düğme içeriği örtüyordu: araç satırında durur (telefonda sağ altta sabit) */}
              {kiyas.length > 0 && <Link href="/karsilastir/" className="btn-ana hidden shrink-0 md:inline-flex"><span>Karşılaştır (<span className="rakam">{kiyas.length}</span>)</span></Link>}
            </div>
          </div>
          {/* Sıra satırı için yer: sırası kayıtlı kullanıcıda boyamadan önce ayrılır (globals.css, html[data-sira]); hidrasyonda kayma olmaz */}
          <div data-aralik className="pt-3 empty:pt-0">
          {sira && f.aralik === "akilli" && <p className="border-l-2 border-vurgu pl-3 text-sm">
            {SIRA_YILI} son sırası <b className="rakam">{sayi(araligi(sira)[0])} – {sayi(araligi(sira)[1])}</b> olan ve barajını geçtiğin programlar<span className="md:hidden">; taban puanları {PUAN_YILI} yılına ait</span>.{" "}
            {gizli && <>Baraj dışı <b className="rakam">{sayi(gizli.n)}</b> program<span className="max-md:hidden"> ({gizli.barajlar.length > 2 ? `ilk ${sayi(gizli.barajlar[0])} – ${sayi(gizli.barajlar.at(-1))}` : `ilk ${gizli.barajlar.map(sayi).join(", ")}`})</span> gizli. </>}
            <button className="-my-3 min-h-11 font-semibold text-vurgu-metin underline underline-offset-4" onClick={() => guncelle({ aralik: "tumu" })}>Tümünü göster</button></p>}
          {sira && f.aralik === "tumu" && <p className="border-l-2 border-cizgi-alan pl-3 text-sm" data-tumu>
            Sıran ne olursa olsun bütün {pt} programları gösteriliyor<span className="md:hidden">; sıralar {SIRA_YILI}, taban puanları {PUAN_YILI} yılına ait</span>.{" "}
            <button className="-my-3 min-h-11 font-semibold text-vurgu-metin underline underline-offset-4" onClick={() => guncelle({ aralik: "akilli" })}>Yalnızca sana uygun olanlara dön</button></p>}
          </div>
          {/* "Tam burslu" = ÖSYM "Burslu" etiketi; ücretsiz devlet programları ayrı (kaynak denetimi: 2026 tercih kılavuzu s.564) */}
          {f.ucret.includes("Burslu") && <p className="mt-3 border-l-2 border-cizgi-alan pl-3 text-sm text-soluk">Tam burslu: ÖSYM tablosunda “Burslu” yazan programlar; öğrenim ücretinin tamamı burslu. Çoğu vakıf ve KKTC üniversitelerinde. Kayıt ücreti, hazırlık, yurt ve harçlık üniversiteye göre değişir; üniversitenin aday sayfasına bak. Ücret etiketi olmayan devlet programları Filtrele → Ücret durumu → Ücretsiz altında.</p>}
          {/* Pasif "ekle" düğmelerinin nedeni: dokunmatik ekranda title görünmediği için bir kez yazılır */}
          {(listeK.length >= TERCIH_SINIRI || kiyas.length >= KIYAS_SINIRI) && <p className="mt-3 border-l-2 border-cizgi-alan pl-3 text-sm text-soluk">
            {listeK.length >= TERCIH_SINIRI && <>Tercih listen dolu (<span className="rakam">{TERCIH_SINIRI}/{TERCIH_SINIRI}</span>); yeni eklemek için <Link className="font-medium text-metin underline underline-offset-4" href="/tercihlerim/">Tercihlerim</Link>&apos;den bir satır çıkar. </>}
            {kiyas.length >= KIYAS_SINIRI && <>Karşılaştırmada en fazla <span className="rakam">{KIYAS_SINIRI}</span> program olabilir. </>}</p>}
          {hata && !veri && <div role="alert" className="border-b border-cizgi py-6"><p className="mb-3">Program verisi yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
            <button className="btn-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden dene</button></div>}
          {tablo && veri && sonuc.length > 0
            ? <div className="mt-3">{[[0, sinir >= 0 ? sinir : adet], [sinir, adet]].map(([a, b], j) => (j === 0 || sinir >= 0) && a! < Math.min(b!, adet) && (
              <Fragment key={j}>
                {j === 1 && <BenzerBaslik n={ayrim.fakulte.length} q={fd.q} ilk={sinir === 0} ornek={ayrim.fakulte[0]} />}
                <ProgramTablosu liste={gosterilen.slice(a, Math.min(b!, adet))} sira={sira} olcut={d.sirala} yon={d.yon} sec={siraSec} ac={ac}
                listedekiler={listedekiler} listeDolu={listeK.length >= TERCIH_SINIRI}
                kiyastakiler={kiyastakiler} kiyasDolu={kiyas.length >= KIYAS_SINIRI} /></Fragment>))}</div>
            : <ul>
              {!veri && !hata && Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden className="h-36 border-b border-cizgi bg-kart/60 motion-safe:animate-pulse" />)}
              {!tablo && gosterilen.slice(0, adet).map((p, i) => (
                <Fragment key={p.kod}>
                {i === sinir && <li className="list-none"><BenzerBaslik n={ayrim.fakulte.length} q={fd.q} ilk={sinir === 0} ornek={ayrim.fakulte[0]} /></li>}
                <ProgramKarti p={p} sira={sira} aday={aday} ac={() => ac(p)} listede={listedekiler.has(p.kod)} kiyasta={kiyastakiler.has(p.kod)}
                  listeDolu={listeK.length >= TERCIH_SINIRI} kiyasDolu={kiyas.length >= KIYAS_SINIRI} />
                {/* Araya giren reklam: 6. karttan sonra, sonra her 12 kartta bir, en çok 3; sonraki kart varsa */}
                {(i === 5 || i === 17 || i === 29) && i < Math.min(adet, sonuc.length) - 1 && <AdSlot yer="liste" />}
                </Fragment>))}
            </ul>}
          {veri && !sonuc.length && <BosDurum oneriler={oneri} temizle={temizle} ptOnerileri={ptOnerileri} aranan={f.q.trim()} />}
          {sonuc.length > adet && <button className="btn-sade mt-6 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla yükle (<span className="rakam">{sayi(sonuc.length - adet)}</span> kaldı)</button>}
          {/* Mobilde ilk ekranda yer açmak için genel kontenjan notu listenin altında */}
          <p className="mt-4 text-xs text-soluk md:hidden">{GENEL_KONTENJAN_NOTU}</p>
          {veri && <p className="mt-4 text-sm text-soluk">
            {sira && <>Güvenli, Hedef ve İddialı etiketleri {SIRA_YILI} başarı sıralarına dayanır; yerleşme garantisi değildir. Güvenli: programın son sırası seninkinden en az %15 geride; Hedef: %5 önde ile %15 geride arası; İddialı: daha önde. “Bana uygun” yalnızca sıranın %80&apos;i ile %130&apos;u arasını gösterir; çok daha geride kapanan güvenli programlar “Tümü”nde. Kartta {PUAN_YILI} taban puanı ile {SIRA_YILI} sırası yan yana durur: ÖSYM&apos;nin {PUAN_YILI} puan tablolarında başarı sırası yok; {PUAN_YILI} sıraları henüz yayımlanmadı (geçmiş yıllarda bir yılın sıraları ertesi yılın tercih kılavuzunda yer aldı). </>}
            Kontenjanı dolmayan ve yeni açılan programlar her sıralamada en sondadır. Kartlardaki çizgi taban puanının {PUAN_YILLARI[0]}–{PUAN_YILI} seyridir: {PUAN_OLCEK_NOTU}</p>}
          {veri && sonuc.length > 0 && <AdSlot yer="sonuc" />}
        </section>
      </div>

      {kiyas.length > 0 && <Link href="/karsilastir/" className="btn-ana fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 border border-zemin md:hidden"><span>Karşılaştır (<span className="rakam">{kiyas.length}</span>)</span></Link>}
      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="btn-sade" onClick={sifirla}>Sıfırla</button>
        <button className="btn-ana flex-1" onClick={() => setCekmece(false)}><span className="rakam">{sayi(sonuc.length)}</span> sonucu göster</button></>}>
        <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} /></Pencere>}
    </>
  );
}
