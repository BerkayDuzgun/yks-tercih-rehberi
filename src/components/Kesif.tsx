"use client";
import { Search, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { PUAN_TURLERI, PUAN_YILI, SIRA_YILI, araligi, geride, programlar, sade, sayi, type Program, type PuanTuru } from "@/lib/data";
import { kisaltma, kisaltmaTesti } from "@/lib/kisaltma";
import { KIYAS_SINIRI, TERCIH_SINIRI, siraYaz, useKiyas, useListe, usePuanTuru, useSiralar, yaz } from "@/lib/store";
import { liste, sayiOku, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { AdSlot } from "./AdSlot";
import { Ayrinti, GENEL_KONTENJAN_NOTU } from "./Ayrinti";
import { Pencere } from "./Pencere";
import { ProgramKarti } from "./ProgramKarti";

type Aralik = "akilli" | "tumu" | "elle";
type Dol = "goster" | "gizle" | "yalniz";
type Sirala = "sira" | "puan" | "uni";
interface Filtre {
  q: string; tur: string[]; ucret: string[]; dil: string[]; sure: number[]; sehir: string[];
  aralik: Aralik; enAz: string; enCok: string; dol: Dol;
}
/** Adresle eşitlenen tüm ekran durumu; pt ve sira store'un aynasıdır */
interface Durum extends Filtre { sirala: Sirala; pt: PuanTuru | null; sira: number | null }
const BOS: Filtre = { q: "", tur: [], ucret: [], dil: [], sure: [], sehir: [], aralik: "akilli", enAz: "", enCok: "", dol: "goster" };
const VARSAYILAN: Durum = { ...BOS, sirala: "sira", pt: null, sira: null };
const SAYFA = 24;
const TR = new Intl.Collator("tr");
const rakam = (s: string) => { const n = Number(s.replace(/\D/g, "").slice(0, 7)); return n > 0 ? n : null; };
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const secenek = <T extends string>(x: string | null, hepsi: readonly T[], bos: T): T => (hepsi as readonly string[]).includes(x ?? "") ? (x as T) : bos;

const KOD: UrlKodlayici<Durum> = {
  yaz: (d) => {
    const r = {
      sira: d.sira ? String(d.sira) : undefined,
      q: d.q.trim() || undefined,
      sehir: d.sehir, tur: d.tur, ucret: d.ucret, dil: d.dil, sure: d.sure.map(String),
      aralik: d.aralik !== "akilli" ? d.aralik : undefined,
      enaz: d.aralik === "elle" ? String(rakam(d.enAz) ?? "") : undefined,
      encok: d.aralik === "elle" ? String(rakam(d.enCok) ?? "") : undefined,
      sirala: d.sirala !== "sira" ? d.sirala : undefined,
      dolmayan: d.dol !== "goster" ? d.dol : undefined,
    };
    // SAY varsayılandır; yine de başka bir durum yazılıyorsa puan türünü de yaz ki bağlantı her cihazda aynı ekranı açsın
    const dolu = Object.values(r).some((v) => (Array.isArray(v) ? v.length > 0 : !!v));
    return { pt: d.pt && (d.pt !== "SAY" || dolu) ? d.pt : undefined, ...r };
  },
  oku: (p, v) => {
    const ham = p.get("pt");
    const pt = ham ? PUAN_TURLERI.find((t) => sade(t) === sade(ham)) ?? null : null;
    const s = sayiOku(p, "sira");
    const metin = (ad: string) => [...new Set(liste(p, ad).filter((x) => x.length <= 80))].slice(0, 90);
    const aralik = secenek<Aralik>(p.get("aralik"), ["akilli", "tumu", "elle"], "akilli");
    const sinir = (ad: string) => { const n = sayiOku(p, ad); return n && Number.isInteger(n) && n > 0 && n < 1e7 ? String(n) : ""; };
    return {
      ...v, pt, sira: s && Number.isInteger(s) && s > 0 && s < 1e7 ? s : null,
      q: (p.get("q") ?? "").slice(0, 100),
      sehir: metin("sehir"), tur: metin("tur"), ucret: metin("ucret"), dil: metin("dil"),
      sure: [...new Set(liste(p, "sure").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 8))],
      aralik, enAz: aralik === "elle" ? sinir("enaz") : "", enCok: aralik === "elle" ? sinir("encok") : "",
      sirala: secenek<Sirala>(p.get("sirala"), ["sira", "puan", "uni"], "sira"),
      dol: secenek<Dol>(p.get("dolmayan"), ["goster", "gizle", "yalniz"], "goster"),
    };
  },
};

/** Sorgudaki her sözcük: kısaltmaysa (odtü, ceng, tıp…) karşılığıyla, değilse metin içinde aranır */
function sozcukler(q: string) {
  return sade(q).split(/\s+/).filter(Boolean).map((w) => ({ w, k: kisaltma(w), test: kisaltmaTesti(w) ?? ((p: Program) => p.ara.includes(w)) }));
}

interface Kural { id: string; ad: string; test: (p: Program) => boolean; kaldir: Partial<Filtre> }
function kurallar(f: Filtre, sira: number | null): Kural[] {
  const k: Kural[] = [];
  const s = sozcukler(f.q);
  if (s.length) k.push({ id: "q", ad: `“${f.q.trim()}” aramasını`, test: (p) => s.every((x) => x.test(p)), kaldir: { q: "" } });
  if (f.tur.length) k.push({ id: "tur", ad: "Üniversite türünü", test: (p) => f.tur.includes(p.tur), kaldir: { tur: [] } });
  if (f.ucret.length) k.push({ id: "ucret", ad: "Ücret durumunu", test: (p) => !!p.ucret && f.ucret.includes(p.ucret), kaldir: { ucret: [] } });
  if (f.dil.length) k.push({ id: "dil", ad: "Öğretim dilini", test: (p) => !!p.dil && f.dil.includes(p.dil), kaldir: { dil: [] } });
  if (f.sure.length) k.push({ id: "sure", ad: "Öğretim süresini", test: (p) => f.sure.includes(p.sure), kaldir: { sure: [] } });
  if (f.sehir.length) k.push({ id: "sehir", ad: "Şehir seçimini", test: (p) => f.sehir.includes(p.sehir), kaldir: { sehir: [] } });
  if (f.dol !== "goster") {
    const yalniz = f.dol === "yalniz";
    k.push({ id: "dol", ad: "Dolmayan / yeni açılan süzgecini", test: (p) => geride(p) === yalniz, kaldir: { dol: "goster" } });
  }
  let a: [number, number] | null = null;
  if (f.aralik === "elle") {
    const x = rakam(f.enAz), y = rakam(f.enCok);
    if (x || y) a = [x ?? 1, y ?? Infinity];
  } else if (f.aralik === "akilli" && sira) a = araligi(sira);
  if (a) {
    const [x, y] = a;
    k.push({ id: "aralik", ad: "Sıralama aralığını", test: (p) => p.sira !== null && p.sira >= x && p.sira <= y && (f.aralik === "elle" || !p.baraj || !sira || sira <= p.baraj), kaldir: { aralik: "tumu" } });
  }
  return k;
}

function Bolum({ baslik, children, not }: { baslik: string; children: ReactNode; not?: string }) {
  return (
    <fieldset className="border-t border-cizgi pt-3 pb-5">
      <legend className="ust float-left mb-2 w-full">{baslik}</legend>
      <div className="clear-left flex flex-wrap gap-2">{children}</div>
      {not && <p className="mt-2 text-xs text-soluk">{not}</p>}
    </fieldset>
  );
}

function Secenekler<T extends string | number>({ baslik, hepsi, secili, sec, yazi }: {
  baslik: string; hepsi: T[]; secili: T[]; sec: (x: T) => void; yazi?: (x: T) => string;
}) {
  if (!hepsi.length) return null;
  return (
    <Bolum baslik={baslik}>{hepsi.map((x) => (
      <button key={x} type="button" className="hap" aria-pressed={secili.includes(x)} onClick={() => sec(x)}>{yazi ? yazi(x) : x}</button>))}
    </Bolum>
  );
}

function FiltreFormu({ f, guncelle, veri }: { f: Filtre; guncelle: (d: Partial<Filtre>) => void; veri: Program[] }) {
  const s = useMemo(() => {
    const say = (al: (p: Program) => string | null) => {
      const m = new Map<string, number>();
      for (const p of veri) { const v = al(p); if (v) m.set(v, (m.get(v) ?? 0) + 1); }
      return [...m].sort((a, b) => b[1] - a[1]).map(([x]) => x);
    };
    return {
      tur: say((p) => p.tur), ucret: say((p) => p.ucret), dil: say((p) => p.dil),
      sure: [...new Set(veri.map((p) => p.sure))].sort(), sehir: say((p) => p.sehir).sort(TR.compare),
    };
  }, [veri]);
  return (
    <div>
      <Bolum baslik={`Sıralama aralığı (${SIRA_YILI})`}>
        {([["akilli", "Bana uygun"], ["elle", "Elle gir"], ["tumu", "Tümü"]] as const).map(([v, ad]) => (
          <button key={v} type="button" className="hap" aria-pressed={f.aralik === v} onClick={() => guncelle({ aralik: v })}>{ad}</button>))}
        {f.aralik === "elle" && <div className="mt-1 grid w-full grid-cols-2 gap-3">
          <label className="text-sm">En iyi sıra<input className="alan rakam mt-1" inputMode="numeric" placeholder="50.000" value={f.enAz} onChange={(e) => guncelle({ enAz: e.target.value })} /></label>
          <label className="text-sm">En son sıra<input className="alan rakam mt-1" inputMode="numeric" placeholder="120.000" value={f.enCok} onChange={(e) => guncelle({ enCok: e.target.value })} /></label>
        </div>}
      </Bolum>
      <div className="border-t border-cizgi pt-3 pb-5">
        <label className="block"><span className="ust">Şehir</span>
          <select className="alan mt-2" value="" onChange={(e) => e.target.value && guncelle({ sehir: cevir(f.sehir, e.target.value) })}>
            <option value="">{f.sehir.length ? "Bir şehir daha ekle" : "Tüm şehirler"}</option>
            {s.sehir.filter((x) => !f.sehir.includes(x)).map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        {f.sehir.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{f.sehir.map((x) => (
          <button key={x} type="button" className="hap border-metin" aria-label={`${x} şehrini kaldır`} onClick={() => guncelle({ sehir: cevir(f.sehir, x) })}>{x}<X size={15} aria-hidden /></button>))}</div>}
      </div>
      <Secenekler baslik="Üniversite türü" hepsi={s.tur} secili={f.tur} sec={(x) => guncelle({ tur: cevir(f.tur, x) })} />
      <Secenekler baslik="Ücret durumu" hepsi={s.ucret} secili={f.ucret} sec={(x) => guncelle({ ucret: cevir(f.ucret, x) })} />
      <Secenekler baslik="Öğretim süresi" hepsi={s.sure} secili={f.sure} sec={(x) => guncelle({ sure: cevir(f.sure, x) })} yazi={(x) => `${x} yıl`} />
      <Secenekler baslik="Öğretim dili" hepsi={s.dil} secili={f.dil} sec={(x) => guncelle({ dil: cevir(f.dil, x) })} />
      <Bolum baslik="Dolmayan / yeni açılan" not="Kontenjanı dolmayan programlarda taban rekabetle oluşmaz; bu programlar her sıralamada sona alınır.">
        {([["goster", "Göster"], ["gizle", "Gizle"], ["yalniz", "Yalnızca bunlar"]] as const).map(([v, ad]) => (
          <button key={v} type="button" className="hap" aria-pressed={f.dol === v} onClick={() => guncelle({ dol: v })}>{ad}</button>))}
      </Bolum>
    </div>
  );
}

export function Kesif() {
  const pt = usePuanTuru(), siralar = useSiralar(), sira = siralar[pt] ?? null, listeK = useListe(), kiyas = useKiyas();
  const [gelen, setGelen] = useState<{ pt: PuanTuru; veri: Program[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [d, setD, hazir] = useUrlDurum<Durum>(VARSAYILAN, KOD);
  const [adet, setAdet] = useState(SAYFA);
  const [cekmece, setCekmece] = useState(false);
  const [acik, setAcik] = useState<Program | null>(null);
  const aramaRef = useRef<HTMLInputElement>(null);
  const ptId = useId();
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
      setD((x) => (x.pt === hedef && x.sira === s ? x : { ...x, pt: hedef, sira: s }));
      return;
    }
    setD((x) => (x.pt === pt && x.sira === sira ? x : { ...x, pt, sira }));
    // d.pt/d.sira bilerek bağımlılık değil: yalnızca ilk uygulamada okunur
  }, [hazir, pt, sira, setD]);

  useEffect(() => {
    let canli = true;
    programlar(pt).then((veri) => { if (canli) { setGelen({ pt, veri }); setHata(false); } }, () => canli && setHata(true));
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

  // Adresten gelen ama bu veride olmayan seçimleri (bozuk/eski bağlantı) bir kez temizle
  const temizlendi = useRef(false);
  useEffect(() => {
    if (!veri || temizlendi.current || uygulandi.current === false || uygulandi.current !== pt) return;
    temizlendi.current = true;
    const var_ = <T,>(al: (p: Program) => T) => { const s = new Set(veri.map(al)); return (x: T) => s.has(x); };
    setD((x) => {
      const y = { ...x, sehir: x.sehir.filter(var_((p) => p.sehir)), tur: x.tur.filter(var_((p) => p.tur)),
        ucret: x.ucret.filter(var_((p) => p.ucret ?? "")), dil: x.dil.filter(var_((p) => p.dil ?? "")), sure: x.sure.filter(var_((p) => p.sure)) };
      const ayni = (["sehir", "tur", "ucret", "dil", "sure"] as const).every((k) => y[k].length === x[k].length);
      return ayni ? x : y;
    });
  }, [veri, pt, setD]);

  const f: Filtre = d;
  const guncelle = (x: Partial<Filtre>) => { setD((y) => ({ ...y, ...x })); setAdet(SAYFA); };
  const tureGec = (x: PuanTuru, e: Partial<Filtre> = {}) => { yaz("puanTuru", x); guncelle({ dil: [], sure: [], ...e }); };
  const fd = useDeferredValue(f);
  const aktif = useMemo(() => kurallar(fd, sira), [fd, sira]);

  // Sıralama yalnızca veri veya ölçüt değişince yapılır; süzme sırayı korur. Dolmayan/yeni açılanlar hep en altta.
  const sirali = useMemo(() => {
    if (!veri) return [];
    const son = Number.MAX_SAFE_INTEGER, g = (p: Program) => (geride(p) ? 1 : 0);
    const l = [...veri];
    if (d.sirala === "sira") l.sort((a, b) => g(a) - g(b) || (a.sira ?? son) - (b.sira ?? son));
    else if (d.sirala === "puan") l.sort((a, b) => g(a) - g(b) || (b.son.min ?? -1) - (a.son.min ?? -1));
    else l.sort((a, b) => g(a) - g(b) || TR.compare(a.uni, b.uni) || TR.compare(a.ad, b.ad));
    return l;
  }, [veri, d.sirala]);
  const sonuc = useMemo(() => (aktif.length ? sirali.filter((p) => aktif.every((k) => k.test(p))) : sirali), [sirali, aktif]);
  const sayac = aktif.filter((k) => k.id !== "q").length;
  useEffect(() => { window.dispatchEvent(new CustomEvent("yks:filtre-sayisi", { detail: sayac })); }, [sayac]);

  const devlet = f.tur.length === 1 && f.tur[0] === "Devlet";
  const hizli: [string, boolean, () => void][] = [
    ["Sadece devlet", devlet, () => guncelle({ tur: devlet ? [] : ["Devlet"] })],
    ["Tam burslu", f.ucret.includes("Burslu"), () => guncelle({ ucret: cevir(f.ucret, "Burslu") })],
    ["İngilizce", f.dil.includes("İngilizce"), () => guncelle({ dil: cevir(f.dil, "İngilizce") })],
    ["4 yıllık", f.sure.includes(4), () => (pt === "TYT" ? tureGec("SAY", { sure: [4] }) : guncelle({ sure: cevir(f.sure, 4) }))],
    ["2 yıllık", f.sure.includes(2), () => (pt === "TYT" ? guncelle({ sure: cevir(f.sure, 2) }) : tureGec("TYT", { sure: [2] }))],
  ];
  const oneri = useMemo(() => (veri && !sonuc.length
    ? aktif.map((k) => ({ k, n: veri.filter((p) => aktif.every((x) => x === k || x.test(p))).length })).sort((a, b) => b.n - a.n)
    : []), [veri, sonuc, aktif]);
  const temizle = () => guncelle({ ...BOS, aralik: "tumu" });

  // Etkin filtre çipleri: her biri tek dokunuşla kaldırılır
  const kaldirCip = (ad: string, etiket: string, yap: () => void) => ({ ad, etiket, yap });
  const cipler = [
    ...f.sehir.map((x) => kaldirCip(x, `${x} şehrini kaldır`, () => guncelle({ sehir: cevir(f.sehir, x) }))),
    ...f.tur.map((x) => kaldirCip(x, `${x} süzgecini kaldır`, () => guncelle({ tur: cevir(f.tur, x) }))),
    ...f.ucret.map((x) => kaldirCip(x, `${x} süzgecini kaldır`, () => guncelle({ ucret: cevir(f.ucret, x) }))),
    ...f.dil.map((x) => kaldirCip(x, `${x} süzgecini kaldır`, () => guncelle({ dil: cevir(f.dil, x) }))),
    ...f.sure.map((x) => kaldirCip(`${x} yıl`, `${x} yıl süzgecini kaldır`, () => guncelle({ sure: cevir(f.sure, x) }))),
    ...(f.aralik === "elle" && (rakam(f.enAz) || rakam(f.enCok))
      ? [kaldirCip(`Sıra ${rakam(f.enAz) ? sayi(rakam(f.enAz)) : "1"}–${rakam(f.enCok) ? sayi(rakam(f.enCok)) : "…"}`, "Sıra aralığını kaldır", () => guncelle({ aralik: "akilli", enAz: "", enCok: "" }))] : []),
    ...(f.dol !== "goster"
      ? [kaldirCip(f.dol === "gizle" ? "Dolmayan/yeni gizli" : "Yalnızca dolmayan/yeni", "Dolmayan / yeni açılan süzgecini kaldır", () => guncelle({ dol: "goster" }))] : []),
  ];
  const acilimlar = sozcukler(f.q).filter((x) => x.k);

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-5 md:pt-8">
        <p className="ust">{PUAN_YILI} ÖSYM yerleştirme verisi{veri && <> · <span className="rakam">{sayi(veri.length)}</span> {pt} programı</>}</p>
        <h1 className="mt-1 text-2xl font-extrabold md:text-[2rem]">Sıralamanı yaz, sana uygun programları gör</h1>
        <div className="mt-5 grid gap-4 md:grid-cols-[22rem_16rem] md:items-end">
          <div>
            <span id={ptId} className="mb-1 block text-sm font-semibold">Puan türü</span>
            <div role="group" aria-labelledby={ptId} className="grid grid-cols-5 rounded-kose border border-metin">
              {PUAN_TURLERI.map((x) => (
                <button key={x} type="button" aria-pressed={pt === x} onClick={() => tureGec(x)}
                  className={`min-h-12 border-l border-metin text-sm font-semibold first:border-l-0 ${pt === x ? "bg-metin text-zemin" : "hover:bg-vurgu-zemin"}`}>{x}</button>))}
            </div>
          </div>
          <label className="block text-sm font-semibold">Başarı sıralaman ({pt})
            <input className="alan rakam mt-1 min-h-12 border-metin text-xl font-semibold" inputMode="numeric" autoComplete="off" placeholder="Örn. 85.000"
              value={sira ? sayi(sira) : ""} onChange={(e) => { siraYaz(pt, rakam(e.target.value)); guncelle({ aralik: "akilli" }); }} />
          </label>
        </div>
      </div>

      {/* Mobilde kaydırırken arama ve etkin filtreler elde kalır */}
      <div className="sticky top-0 z-20 mt-4 border-b border-cizgi bg-zemin md:static md:mt-6 md:border-b-0">
        <div className="mx-auto max-w-6xl px-4 py-2 md:py-0">
          <label className="block text-sm font-semibold"><span className="sr-only md:not-sr-only">Bölüm, üniversite, şehir veya kısaltma</span>
            <span className="relative block md:mt-1">
              <Search size={18} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
              <input ref={aramaRef} className="alan min-h-12 pl-10 font-normal md:pr-12" type="search" enterKeyHint="search" autoComplete="off"
                placeholder="bilgisayar ankara, odtü ceng, tıp…" value={f.q} onChange={(e) => guncelle({ q: e.target.value })} />
              <kbd aria-hidden className="rakam pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-kose border border-cizgi-alan px-1.5 text-xs font-normal text-soluk md:block">/</kbd>
            </span>
          </label>
          {acilimlar.length > 0 && <p className="mt-1 text-xs text-soluk">{acilimlar.map((x) => `${x.k!.kisa} = ${x.k!.adlar.join(" veya ")}`).join(" · ")}</p>}
          {cipler.length > 0 && (
            <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
              {cipler.map((c) => (
                <button key={c.etiket} type="button" className="hap border-metin" aria-label={c.etiket} onClick={c.yap}>{c.ad}<X size={15} aria-hidden /></button>))}
              <button type="button" className="btn shrink-0 px-2 font-medium underline underline-offset-4" onClick={temizle}>Tümünü temizle</button>
            </div>)}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-4 md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:gap-10 md:pt-6">
        <aside aria-label="Filtreler" className="hidden md:block md:border-r md:border-cizgi md:pr-6">
          <div className="mb-1 flex items-center justify-between"><h2 className="text-base font-bold">Filtreler</h2>
            <button className="btn px-2 font-medium underline underline-offset-4" onClick={temizle}>Temizle</button></div>
          <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} />
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0 pt-4 md:pt-0">
          <div className="mb-4 flex flex-wrap gap-2">
            {hizli.map(([ad, secili, yap]) => <button key={ad} className="hap" aria-pressed={secili} onClick={yap}>{ad}</button>)}
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-metin pb-3">
            <div>
              <p aria-live="polite" className="text-sm">{veri ? <><b className="rakam text-2xl font-semibold">{sayi(sonuc.length)}</b> program</> : hata ? "" : "Yükleniyor…"}</p>
              <p className="mt-1 max-w-md text-xs text-soluk">{GENEL_KONTENJAN_NOTU}</p>
            </div>
            <label className="text-sm"><span className="sr-only">Sıralama ölçütü</span>
              <select className="min-h-11 rounded-kose border border-cizgi-alan bg-kart px-2 text-sm" value={d.sirala} onChange={(e) => { setD((x) => ({ ...x, sirala: e.target.value as Sirala })); setAdet(SAYFA); }}>
                <option value="sira">Başarı sırasına göre</option><option value="puan">Taban puana göre</option><option value="uni">Üniversite adına göre</option>
              </select>
            </label>
          </div>
          {sira && f.aralik === "akilli" && <p className="mt-3 border-l-2 border-vurgu pl-3 text-sm">
            {SIRA_YILI} son sırası <b className="rakam">{sayi(araligi(sira)[0])} – {sayi(araligi(sira)[1])}</b> olan ve barajını geçtiğin programlar.{" "}
            <button className="-my-3 min-h-11 font-semibold text-vurgu-metin underline underline-offset-4" onClick={() => guncelle({ aralik: "tumu" })}>Tümünü göster</button></p>}
          {hata && !veri && <div role="alert" className="border-b border-cizgi py-6"><p className="mb-3">Program verisi yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
            <button className="btn-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden dene</button></div>}
          <ul>
            {!veri && !hata && Array.from({ length: 6 }, (_, i) => <li key={i} aria-hidden className="h-36 animate-pulse border-b border-cizgi bg-kart/60" />)}
            {sonuc.slice(0, adet).map((p) => (
              <ProgramKarti key={p.kod} p={p} sira={sira} ac={() => setAcik(p)} listede={listeK.some((x) => x.kod === p.kod)} kiyasta={kiyas.some((x) => x.kod === p.kod)}
                listeDolu={listeK.length >= TERCIH_SINIRI} kiyasDolu={kiyas.length >= KIYAS_SINIRI} />))}
          </ul>
          {veri && !sonuc.length && <div className="py-6">
            <h2 className="text-lg font-bold">Bu filtrelerle eşleşen program yok</h2>
            <p className="my-2 text-sm text-soluk">Sonucu daraltan filtrelerden birini kaldırabilirsin:</p>
            <div className="flex flex-wrap gap-2">
              {oneri.filter((o) => o.n > 0).map(({ k, n }) => <button key={k.id} className="btn-sade" onClick={() => guncelle(k.kaldir)}>{k.ad} kaldır (<span className="rakam">{sayi(n)}</span> sonuç)</button>)}
              <button className="btn-ana" onClick={temizle}>Tüm filtreleri sıfırla</button>
            </div></div>}
          {sonuc.length > adet && <button className="btn-sade mt-6 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla yükle (<span className="rakam">{sayi(sonuc.length - adet)}</span> kaldı)</button>}
          {sira && veri && <p className="mt-4 text-sm text-soluk">Güvenli, Hedef ve Sürpriz etiketleri {SIRA_YILI} verisine dayanır; yerleşme garantisi değildir. Kontenjanı dolmayan ve yeni açılan programlar her sıralamada en sondadır.</p>}
          <AdSlot />
        </section>
      </div>

      {kiyas.length > 0 && <Link href="/karsilastir/" className="btn-ana fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 border border-zemin md:bottom-6"><span>Karşılaştır (<span className="rakam">{kiyas.length}</span>)</span></Link>}
      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="btn-sade" onClick={temizle}>Temizle</button>
        <button className="btn-ana flex-1" onClick={() => setCekmece(false)}><span className="rakam">{sayi(sonuc.length)}</span> Sonucu Göster</button></>}>
        <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} /></Pencere>}
      {acik && <Ayrinti p={acik} kapat={() => setAcik(null)} />}
    </>
  );
}
