"use client";
import { Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { PUAN_TURLERI, SIRA_YILI, araligi, programlar, sade, sayi, type Program, type PuanTuru } from "@/lib/data";
import { KIYAS_SINIRI, TERCIH_SINIRI, siraYaz, useKiyas, useListe, usePuanTuru, useSiralar, yaz } from "@/lib/store";
import { AdSlot } from "./AdSlot";
import { Ayrinti } from "./Ayrinti";
import { Pencere } from "./Pencere";
import { ProgramKarti } from "./ProgramKarti";

interface Filtre {
  q: string; tur: string[]; ucret: string[]; dil: string[]; sure: number[]; sehir: string[];
  aralik: "akilli" | "tumu" | "elle"; enAz: string; enCok: string;
}
const BOS: Filtre = { q: "", tur: [], ucret: [], dil: [], sure: [], sehir: [], aralik: "akilli", enAz: "", enCok: "" };
const SAYFA = 24;
type Sirala = "sira" | "puan" | "uni";
const TR = new Intl.Collator("tr");
const rakam = (s: string) => { const n = Number(s.replace(/\D/g, "").slice(0, 7)); return n > 0 ? n : null; };
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);

interface Kural { id: string; ad: string; test: (p: Program) => boolean; kaldir: Partial<Filtre> }
function kurallar(f: Filtre, sira: number | null): Kural[] {
  const k: Kural[] = [];
  const kelimeler = sade(f.q).split(/\s+/).filter(Boolean);
  if (kelimeler.length) k.push({ id: "q", ad: `“${f.q.trim()}” aramasını`, test: (p) => kelimeler.every((w) => p.ara.includes(w)), kaldir: { q: "" } });
  if (f.tur.length) k.push({ id: "tur", ad: "Üniversite türünü", test: (p) => f.tur.includes(p.tur), kaldir: { tur: [] } });
  if (f.ucret.length) k.push({ id: "ucret", ad: "Ücret durumunu", test: (p) => !!p.ucret && f.ucret.includes(p.ucret), kaldir: { ucret: [] } });
  if (f.dil.length) k.push({ id: "dil", ad: "Öğretim dilini", test: (p) => !!p.dil && f.dil.includes(p.dil), kaldir: { dil: [] } });
  if (f.sure.length) k.push({ id: "sure", ad: "Öğretim süresini", test: (p) => f.sure.includes(p.sure), kaldir: { sure: [] } });
  if (f.sehir.length) k.push({ id: "sehir", ad: "Şehir seçimini", test: (p) => f.sehir.includes(p.sehir), kaldir: { sehir: [] } });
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

function Secenekler<T extends string | number>({ baslik, hepsi, secili, sec, yazi }: {
  baslik: string; hepsi: T[]; secili: T[]; sec: (x: T) => void; yazi?: (x: T) => string;
}) {
  if (!hepsi.length) return null;
  return (
    <fieldset className="mb-6"><legend className="mb-2 text-sm font-bold">{baslik}</legend>
      <div className="flex flex-wrap gap-2">{hepsi.map((x) => (
        <button key={x} type="button" className="hap" aria-pressed={secili.includes(x)} onClick={() => sec(x)}>{yazi ? yazi(x) : x}</button>))}</div>
    </fieldset>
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
      <fieldset className="mb-6"><legend className="mb-2 text-sm font-bold">Sıralama aralığı ({SIRA_YILI})</legend>
        <div className="flex flex-wrap gap-2">
          {([["akilli", "Bana uygun"], ["elle", "Elle gir"], ["tumu", "Tümü"]] as const).map(([v, ad]) => (
            <button key={v} type="button" className="hap" aria-pressed={f.aralik === v} onClick={() => guncelle({ aralik: v })}>{ad}</button>))}
        </div>
        {f.aralik === "elle" && <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="text-sm">En iyi sıra<input className="alan mt-1" inputMode="numeric" placeholder="50.000" value={f.enAz} onChange={(e) => guncelle({ enAz: e.target.value })} /></label>
          <label className="text-sm">En son sıra<input className="alan mt-1" inputMode="numeric" placeholder="120.000" value={f.enCok} onChange={(e) => guncelle({ enCok: e.target.value })} /></label>
        </div>}
      </fieldset>
      <label className="mb-2 block text-sm font-bold">Şehir
        <select className="alan mt-2 font-normal" value="" onChange={(e) => e.target.value && guncelle({ sehir: cevir(f.sehir, e.target.value) })}>
          <option value="">{f.sehir.length ? "Bir şehir daha ekle" : "Tüm şehirler"}</option>
          {s.sehir.filter((x) => !f.sehir.includes(x)).map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <div className="mb-6 flex flex-wrap gap-2">{f.sehir.map((x) => (
        <button key={x} type="button" className="hap gap-1 border-ana" aria-label={`${x} şehrini kaldır`} onClick={() => guncelle({ sehir: cevir(f.sehir, x) })}>{x}<X size={15} aria-hidden /></button>))}</div>
      <Secenekler baslik="Üniversite türü" hepsi={s.tur} secili={f.tur} sec={(x) => guncelle({ tur: cevir(f.tur, x) })} />
      <Secenekler baslik="Ücret durumu" hepsi={s.ucret} secili={f.ucret} sec={(x) => guncelle({ ucret: cevir(f.ucret, x) })} />
      <Secenekler baslik="Öğretim süresi" hepsi={s.sure} secili={f.sure} sec={(x) => guncelle({ sure: cevir(f.sure, x) })} yazi={(x) => `${x} yıl`} />
      <Secenekler baslik="Öğretim dili" hepsi={s.dil} secili={f.dil} sec={(x) => guncelle({ dil: cevir(f.dil, x) })} />
    </div>
  );
}

export function Kesif() {
  const pt = usePuanTuru(), sira = useSiralar()[pt] ?? null, liste = useListe(), kiyas = useKiyas();
  const [gelen, setGelen] = useState<{ pt: PuanTuru; veri: Program[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [f, setF] = useState<Filtre>(BOS);
  const [sirala, setSirala] = useState<Sirala>("sira");
  const [adet, setAdet] = useState(SAYFA);
  const [cekmece, setCekmece] = useState(false);
  const [acik, setAcik] = useState<Program | null>(null);

  useEffect(() => {
    let canli = true;
    programlar(pt).then((veri) => { if (canli) { setGelen({ pt, veri }); setHata(false); } }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [pt, deneme]);
  useEffect(() => {
    const ac = () => setCekmece(true);
    if (new URLSearchParams(location.search).has("filtre")) { ac(); history.replaceState(null, "", location.pathname); }
    window.addEventListener("yks:filtre", ac);
    return () => window.removeEventListener("yks:filtre", ac);
  }, []);

  const veri = gelen?.pt === pt ? gelen.veri : null;
  const guncelle = (d: Partial<Filtre>) => { setF((x) => ({ ...x, ...d })); setAdet(SAYFA); };
  const tureGec = (x: PuanTuru, d: Partial<Filtre> = {}) => { yaz("puanTuru", x); guncelle({ dil: [], sure: [], ...d }); };
  const fd = useDeferredValue(f);
  const aktif = useMemo(() => kurallar(fd, sira), [fd, sira]);
  const sonuc = useMemo(() => {
    const l = (veri ?? []).filter((p) => aktif.every((k) => k.test(p)));
    const son = Number.MAX_SAFE_INTEGER;
    if (sirala === "sira") l.sort((a, b) => (a.sira ?? son) - (b.sira ?? son));
    else if (sirala === "puan") l.sort((a, b) => (b.son.min ?? -1) - (a.son.min ?? -1));
    else l.sort((a, b) => TR.compare(a.uni, b.uni) || TR.compare(a.ad, b.ad));
    return l;
  }, [veri, aktif, sirala]);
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
  const temizle = () => { setF({ ...BOS, aralik: "tumu" }); setAdet(SAYFA); };

  return (
    <>
      <section className="border-b border-cizgi bg-kart">
        <div className="mx-auto max-w-6xl px-4 pt-6 pb-5 md:pt-10 md:pb-8">
          <h1 className="max-w-2xl text-2xl font-extrabold md:text-4xl">Sıralamanı yaz, sana uygun bölümleri gör</h1>
          <div role="group" aria-label="Puan türü" className="mt-4 grid max-w-xl grid-cols-5 gap-1 rounded-2xl bg-zemin p-1">
            {PUAN_TURLERI.map((x) => (
              <button key={x} aria-pressed={pt === x} onClick={() => tureGec(x)}
                className={`min-h-11 rounded-xl text-sm font-bold ${pt === x ? "bg-ana text-white" : "text-soluk hover:text-metin"}`}>{x}</button>))}
          </div>
          <div className="mt-3 grid max-w-3xl gap-3 md:grid-cols-[15rem_1fr]">
            <label className="block text-sm font-semibold">Başarı sıralaman ({pt})
              <input className="alan mt-1 min-h-14 border-2 border-ana text-2xl font-bold" inputMode="numeric" autoComplete="off" placeholder="Örn. 85.000"
                value={sira ? sayi(sira) : ""} onChange={(e) => { siraYaz(pt, rakam(e.target.value)); guncelle({ aralik: "akilli" }); }} />
            </label>
            <label className="block text-sm font-semibold">Bölüm, üniversite veya şehir
              <span className="relative mt-1 block"><Search size={20} className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
                <input className="alan min-h-14 pl-10" type="search" placeholder="bilgisayar ankara" value={f.q} onChange={(e) => guncelle({ q: e.target.value })} /></span>
            </label>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-4 md:grid md:grid-cols-[17rem_1fr] md:gap-8 md:py-8">
        <aside className="hidden md:block">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Filtreler</h2><button className="btn text-ana-metin" onClick={temizle}>Temizle</button></div>
          <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} />
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-2">
            {hizli.map(([ad, secili, yap]) => <button key={ad} className="hap" aria-pressed={secili} onClick={yap}>{ad}</button>)}
          </div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm">{veri ? <><b className="text-base">{sayi(sonuc.length)}</b> program</> : hata ? "" : "Yükleniyor…"}</p>
            <select aria-label="Sıralama ölçütü" className="min-h-11 max-w-[60%] rounded-xl border border-cizgi-alan bg-kart px-2 text-sm" value={sirala} onChange={(e) => setSirala(e.target.value as Sirala)}>
              <option value="sira">Başarı sırasına göre</option><option value="puan">Taban puana göre</option><option value="uni">Üniversite adına göre</option>
            </select>
          </div>
          {sira && f.aralik === "akilli" && <p className="mb-3 rounded-xl bg-ana-zemin p-3 text-sm">
            {SIRA_YILI} son sırası <b>{sayi(araligi(sira)[0])} – {sayi(araligi(sira)[1])}</b> olan ve barajını geçtiğin programlar.{" "}
            <button className="-my-3 min-h-11 font-semibold text-ana-metin underline underline-offset-4" onClick={() => guncelle({ aralik: "tumu" })}>Tümünü göster</button></p>}
          {hata && !veri && <div role="alert" className="rounded-2xl border border-cizgi bg-kart p-6"><p className="mb-3">Program verisi yüklenemedi. Bağlantını kontrol edip yeniden dene.</p>
            <button className="btn-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden dene</button></div>}
          <ul className="grid gap-3 lg:grid-cols-2">
            {!veri && !hata && Array.from({ length: 6 }, (_, i) => <li key={i} className="h-60 animate-pulse rounded-2xl border border-cizgi bg-kart" />)}
            {sonuc.slice(0, adet).map((p) => (
              <ProgramKarti key={p.kod} p={p} sira={sira} ac={() => setAcik(p)} listede={liste.some((x) => x.kod === p.kod)} kiyasta={kiyas.some((x) => x.kod === p.kod)}
                listeDolu={liste.length >= TERCIH_SINIRI} kiyasDolu={kiyas.length >= KIYAS_SINIRI} />))}
          </ul>
          {veri && !sonuc.length && <div className="rounded-2xl border border-cizgi bg-kart p-6">
            <h2 className="text-lg font-bold">Bu filtrelerle eşleşen program yok</h2>
            <p className="my-2 text-sm text-soluk">Sonucu daraltan filtrelerden birini kaldırabilirsin:</p>
            <div className="flex flex-wrap gap-2">
              {oneri.filter((o) => o.n > 0).map(({ k, n }) => <button key={k.id} className="btn-sade" onClick={() => guncelle(k.kaldir)}>{k.ad} kaldır ({sayi(n)} sonuç)</button>)}
              <button className="btn-ana" onClick={temizle}>Tüm filtreleri sıfırla</button>
            </div></div>}
          {sonuc.length > adet && <button className="btn-sade mt-4 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla yükle ({sayi(sonuc.length - adet)} kaldı)</button>}
          {sira && veri && <p className="mt-4 text-sm text-soluk">Güvenli, Hedef ve Sürpriz etiketleri {SIRA_YILI} verisine dayanır; yerleşme garantisi değildir.</p>}
          <AdSlot />
        </section>
      </div>

      {kiyas.length > 0 && <Link href="/karsilastir/" className="btn fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-20 bg-metin text-zemin shadow-lg md:bottom-6">Karşılaştır ({kiyas.length})</Link>}
      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="btn-sade" onClick={temizle}>Temizle</button>
        <button className="btn-ana flex-1" onClick={() => setCekmece(false)}><SlidersHorizontal size={18} />{sayi(sonuc.length)} Sonucu Göster</button></>}>
        <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} /></Pencere>}
      {acik && <Ayrinti p={acik} kapat={() => setAcik(null)} />}
    </>
  );
}
