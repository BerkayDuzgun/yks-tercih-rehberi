"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { OLASILIK, PUAN_TURLERI, PUAN_YILI, SIRA_YILI, araligi, olasilik, programlar, type Olasilik, type Program, type PuanTuru } from "@/lib/data";
import { ayrintiAc } from "@/lib/ayrintiUrl";
import { BrandLogo } from "./BrandLogo";
import { SERIT } from "./ProgramKarti";
import { puan as puanBicim, sayi, tarih } from "@/lib/bicim";
import {
  SAPMA_NOTU, hamPuan, hedefeNet, standartGrubu, net, obp, obpKatkisi, puandanSira, siradanPuan, yerlestirmePuani,
  type HesapVerisi, type SiraTahmini,
} from "@/lib/hesap";
import { SITE } from "@/lib/site";
import { DENEME_SINIRI, denemeEkle, denemeSil, siraYaz, useDenemeler, useListe, yaz } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";
import { useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";

/** Puan türüne giren testler (sınav yapısı; katsayı değil). Ağırlıklar gelince katsayı anahtarları esas alınır. */
const TYT = ["tyt_tr", "tyt_sos", "tyt_mat", "tyt_fen"];
const TESTLER: Record<PuanTuru, string[]> = {
  TYT,
  SAY: [...TYT, "ayt_mat", "ayt_fiz", "ayt_kim", "ayt_biy"],
  EA: [...TYT, "ayt_mat", "ayt_edb", "ayt_tar1", "ayt_cog1"],
  "SÖZ": [...TYT, "ayt_edb", "ayt_tar1", "ayt_cog1", "ayt_tar2", "ayt_cog2", "ayt_fel", "ayt_dkab"],
  "DİL": [...TYT, "ydt_ing", "ydt_alm", "ydt_ara", "ydt_fra", "ydt_rus"],
};

type Mod = "puan" | "net";
type PuanCinsi = "yer" | "ham";
interface Durum { mod: Mod; pt: PuanTuru; puan: string; cins: PuanCinsi; dip: string; once: boolean; dy: Record<string, [number, number]>; dil: string; hedef: string }
const VARSAYILAN: Durum = { mod: "puan", pt: "SAY", puan: "", cins: "yer", dip: "", once: false, dy: {}, dil: "ydt_ing", hedef: "" };

const sayiOku = (s: string) => { const n = Number(s.replace(/\s/g, "").replace(",", ".")); return s.trim() && Number.isFinite(n) ? n : null; };
const KOD = /^\d{9}$/;

const KODLAYICI: UrlKodlayici<Durum> = {
  yaz: (d) => ({
    mod: d.mod !== "puan" ? d.mod : undefined, pt: d.pt !== "SAY" ? d.pt : undefined,
    p: d.puan || undefined, cins: d.cins !== "yer" ? d.cins : undefined, dip: d.dip || undefined, once: d.once ? "1" : undefined,
    n: Object.entries(d.dy).filter(([, [a, b]]) => a || b).map(([k, [a, b]]) => `${k}.${a}.${b}`),
    dil: d.dil !== "ydt_ing" ? d.dil : undefined, hedef: d.hedef || undefined,
  }),
  oku: (p, v) => {
    const pt = p.get("pt");
    const dy: Durum["dy"] = {};
    for (const s of (p.get("n") ?? "").split(",")) {
      const m = /^([a-z_0-9]+)\.(\d{1,2})\.(\d{1,2})$/.exec(s.trim());
      if (m) dy[m[1]!] = [Number(m[2]), Number(m[3])];
    }
    const puan = p.get("p") ?? "";
    return {
      mod: p.get("mod") === "net" ? "net" : "puan",
      pt: (PUAN_TURLERI as readonly string[]).includes(pt ?? "") ? (pt as PuanTuru) : v.pt,
      puan: sayiOku(puan) != null && puan.length < 10 ? puan : "",
      cins: p.get("cins") === "ham" ? "ham" : "yer",
      dip: sayiOku(p.get("dip") ?? "") != null ? p.get("dip")! : "",
      once: p.get("once") === "1", dy,
      dil: /^ydt_[a-z]{3}$/.test(p.get("dil") ?? "") ? p.get("dil")! : v.dil,
      hedef: KOD.test(p.get("hedef") ?? "") ? p.get("hedef")! : "",
    };
  },
};

function useHesapVerisi() {
  const [v, setV] = useState<HesapVerisi | null>(null);
  const [hata, setHata] = useState(false);
  useEffect(() => {
    let canli = true;
    fetch(`${SITE.base}/data/hesap.json`).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d: HesapVerisi) => canli && setV(d), () => canli && setHata(true));
    return () => { canli = false; };
  }, []);
  return { v, hata };
}

function SiraYazisi({ s }: { s: SiraTahmini }) {
  if (s.disarida === "ustte") return <>ilk <span className="rakam">{sayi(s.ust)}</span> içinde</>;
  if (s.disarida === "altta") return <><span className="rakam">{sayi(s.tahmin)}</span> ve sonrası</>;
  if (s.kesin) return <span className="rakam">{sayi(s.tahmin)}</span>;
  return <>≈ <span className="rakam">{sayi(s.tahmin)}</span> <span className="text-[0.55em] font-medium opacity-80">(<span className="rakam">{sayi(s.alt)}–{sayi(s.ust)}</span>)</span></>;
}

export function Hesaplayici() {
  const { v, hata } = useHesapVerisi();
  const [d, setD] = useUrlDurum<Durum>(VARSAYILAN, KODLAYICI);
  const g = (x: Partial<Durum>) => setD((o) => ({ ...o, ...x }));
  const [kopya, setKopya] = useState(false);
  const denemeler = useDenemeler();
  const liste = useListe();
  const { harita } = useKayitlar(liste);

  const agirlik = v?.agirlik?.[d.pt] ?? null;
  const grup = standartGrubu(v);
  const testler = useMemo(() => {
    if (!v) return [];
    const anahtar = agirlik ? Object.keys(agirlik.katsayi) : TESTLER[d.pt].filter((k) => !k.startsWith("ydt_") || k === d.dil);
    return anahtar.filter((k) => v.testler[k]);
  }, [v, agirlik, d.pt, d.dil]);
  const netler = useMemo(() => Object.fromEntries(testler.map((k) => {
    const [a, b] = d.dy[k] ?? [0, 0];
    return [k, net(a, b, v!.testler[k]!.soru)];
  })), [testler, d.dy, v]);
  const netHatali = Object.values(netler).some((x) => x === null);

  const diploma = sayiOku(d.dip);
  const diplomaHatali = d.dip !== "" && obp(diploma ?? -1) === null;
  // Sıraya giden puan: yerleştirme puanı (OBP dahil) ya da ham puan (+ OBP katkısı)
  const hesap = useMemo(() => {
    if (!v) return null;
    let ham: number | null = null, yer: number | null = null;
    if (d.mod === "puan") {
      const p = sayiOku(d.puan);
      if (p == null || p < 100 || p > 600) return null;
      if (d.cins === "yer") yer = p; else { ham = p; yer = diploma != null && !diplomaHatali ? yerlestirmePuani(p, diploma, d.once) : null; }
    } else {
      if (netHatali) return null;
      ham = hamPuan(Object.fromEntries(Object.entries(netler).map(([k, x]) => [k, x ?? 0])), v.testler, agirlik, grup);
      if (ham == null) return null;
      yer = diploma != null && !diplomaHatali ? yerlestirmePuani(ham, diploma, d.once) : null;
    }
    // Diploma yoksa ham puanın sınav dağılımındaki sırası (OBP katılmadan)
    const sira = yer != null ? puandanSira(v.yerlestirmeDagilim[d.pt], yer) : ham != null ? puandanSira(v.sinavDagilim[d.pt], ham) : null;
    return { ham, yer, sira, dagilim: yer != null ? "yerleştirme" : "sınav" };
  }, [v, d, diploma, diplomaHatali, netler, netHatali, agirlik, grup]);

  const sira = hesap?.sira ?? null;
  const programlaraGit = () => { if (sira) { yaz("puanTuru", d.pt); siraYaz(d.pt, sira.tahmin); } };
  const programAdresi = sira ? `/?pt=${encodeURIComponent(d.pt)}&sira=${sira.tahmin}` : "/";

  const hedefProgram = d.hedef ? harita?.get(d.hedef) ?? null : null;
  const hedefPuan = hedefProgram?.son.min ?? null;
  const benimPuan = hesap?.yer ?? hesap?.ham ?? null;
  const oneriler = useMemo(() => {
    if (!v || !agirlik || d.mod !== "net" || hedefPuan == null || hesap?.ham == null) return [];
    // Hedef tabandan OBP katkısını düşerek gereken ham puan
    const katki = diploma != null && !diplomaHatali ? obpKatkisi(obp(diploma)!, d.once) : 0;
    return hedefeNet(Object.fromEntries(Object.entries(netler).map(([k, x]) => [k, x ?? 0])), hedefPuan - katki, v.testler, agirlik, grup);
  }, [v, agirlik, grup, d.mod, hedefPuan, hesap, netler, diploma, diplomaHatali, d.once]);
  const uygun = useUygun(d.pt, sira?.tahmin ?? null);

  const paylas = async () => {
    const url = location.href;
    if (navigator.share) { try { await navigator.share({ title: "Bölüm Yolu puan hesabı", url }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); setKopya(true); setTimeout(() => setKopya(false), 2000); } catch { /* izin yok */ }
  };
  const kaydet = () => {
    if (benimPuan == null) return;
    // Ad numarası silinenlerden sonra da tekrar etmesin; tarih yerel gün (UTC değil)
    const n = Math.max(0, ...denemeler.filter((x) => x.pt === d.pt).map((x) => Number(/\d+$/.exec(x.ad)?.[0] ?? 0))) + 1;
    const z = new Date(), gun = `${z.getFullYear()}-${String(z.getMonth() + 1).padStart(2, "0")}-${String(z.getDate()).padStart(2, "0")}`;
    denemeEkle({ ad: `Deneme ${n}`, tarih: gun, pt: d.pt, puan: Math.round(benimPuan * 100) / 100, sira: sira?.tahmin ?? null });
  };
  const ptDenemeler = denemeler.filter((x) => x.pt === d.pt);

  return (
    <>
      <div className="yalniz-yazdir mx-auto max-w-6xl px-4 text-black">
        <div className="flex items-end justify-between border-b-2 border-black pb-2"><BrandLogo zemin="acik" /><p className="font-mono text-[9pt]">{tarih()}</p></div>
        <p className="mt-3 text-[14pt] font-extrabold">YKS puan ve sıra hesabı (yaklaşık)</p>
        <p className="mt-1 text-[10pt]">Puan türü <b>{d.pt}</b>
          {d.mod === "puan" ? <> · {d.cins === "yer" ? "yerleştirme" : "ham"} puanı <b className="rakam">{d.puan || "—"}</b></> : <> · netlerden</>}
          {d.dip && <> · diploma notu <b className="rakam">{d.dip}</b>{d.once ? " (geçen yıl yerleşti: OBP × 0,06)" : ""}</>}
          {" "}· kaynak: {v?.kaynak ?? "ÖSYM 2026-YKS Sayısal Bilgiler"}</p>
      </div>
      <section className="bant yazdirma border-t border-bant-cizgi bg-bant text-bant-metin">
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-6">
          <p className="font-mono text-[11px] tracking-[.08em] text-bant-soluk uppercase">Yaklaşık hesap · kaynak: ÖSYM {v?.yil ?? PUAN_YILI}-YKS Sayısal Bilgiler</p>
          <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">Puanından sıralamana, sıralamandan programlara</h1>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Hesap biçimi">
            {([["puan", "Puanımı biliyorum"], ["net", "Netlerimi gireceğim"]] as const).map(([m, ad]) => (
              <button key={m} aria-pressed={d.mod === m} onClick={() => g({ mod: m })}
                className={`min-h-11 rounded-kose border px-4 text-sm font-semibold ${d.mod === m ? "border-white bg-white text-bant" : "border-bant-cizgi text-white hover:border-white"}`}>{ad}</button>))}
          </div>
          <div role="group" aria-label="Puan türü" className="mt-3 grid max-w-md grid-cols-5 overflow-hidden rounded-kose border border-white/60">
            {PUAN_TURLERI.map((x) => (
              <button key={x} aria-pressed={d.pt === x} onClick={() => g({ pt: x })}
                className={`min-h-11 text-sm font-bold ${d.pt === x ? "bg-white text-bant" : "text-white hover:bg-white/10"}`}>{x}</button>))}
          </div>

          {d.mod === "puan" ? (
            <div className="mt-4 grid max-w-3xl gap-3 md:grid-cols-[1fr_1fr]">
              <label className="block text-sm font-semibold">{d.pt} puanın
                <input className="mt-1 min-h-14 w-full rounded-kose bg-white px-3 font-mono text-3xl font-bold text-[#121212]" inputMode="decimal" autoComplete="off"
                  placeholder="Örn. 425,50" value={d.puan} onChange={(e) => g({ puan: e.target.value.replace(/[^\d.,]/g, "").slice(0, 7) })} />
              </label>
              <fieldset className="text-sm">
                <legend className="font-semibold">Bu puan hangisi?</legend>
                {([["yer", "Yerleştirme puanı (OBP dahil)"], ["ham", "Ham puan (OBP hariç)"]] as const).map(([c, ad]) => (
                  <label key={c} className="mt-1 flex min-h-11 items-center gap-2"><input type="radio" name="cins" className="size-5 accent-white" checked={d.cins === c} onChange={() => g({ cins: c })} />{ad}</label>))}
              </fieldset>
            </div>
          ) : (
            <p className="mt-4 max-w-3xl text-sm text-bant-soluk">Her testte doğru ve yanlış sayını gir; net = doğru − yanlış ÷ 4.</p>
          )}
          {(d.mod === "net" || d.cins === "ham") && (
            <div className="mt-3 flex max-w-3xl flex-wrap items-end gap-x-6 gap-y-2">
              <label className="block text-sm font-semibold">Diploma notu (50–100)
                <input className="mt-1 block min-h-12 w-32 rounded-kose bg-white px-3 font-mono text-xl text-[#121212]" inputMode="decimal" placeholder="85,40"
                  value={d.dip} onChange={(e) => g({ dip: e.target.value.replace(/[^\d.,]/g, "").slice(0, 6) })} aria-invalid={diplomaHatali} />
              </label>
              <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-white" checked={d.once} onChange={(e) => g({ once: e.target.checked })} />Geçen yıl bir programa yerleştim</label>
              {diplomaHatali && <p className="w-full text-sm font-semibold" role="alert">Diploma notu 50 ile 100 arasında olmalı.</p>}
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {hata && <p role="alert">Hesap verisi yüklenemedi; sayfayı yenile.</p>}
          {d.mod === "net" && v && (
            <section aria-labelledby="netler-baslik" className="mb-8">
              <h2 id="netler-baslik" className="ust mb-2">Netler · {d.pt}</h2>
              {d.pt === "DİL" && !agirlik && (
                <label className="mb-3 block text-sm font-semibold">Yabancı dil
                  <select className="alan mt-1 max-w-xs" value={d.dil} onChange={(e) => g({ dil: e.target.value })}>
                    {TESTLER["DİL"].filter((k) => k.startsWith("ydt_")).map((k) => <option key={k} value={k}>{v.testler[k]?.ad}</option>)}
                  </select></label>)}
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-[26rem] border-collapse text-left text-sm">
                  <thead><tr className="border-b border-metin"><th scope="col" className="py-2 pr-2 font-semibold">Test</th><th scope="col" className="w-20 text-right font-semibold">Doğru</th><th scope="col" className="w-20 text-right font-semibold">Yanlış</th><th scope="col" className="w-20 pr-1 text-right font-semibold">Net</th></tr></thead>
                  <tbody>{testler.map((k) => {
                    const t = v.testler[k]!, [a, b] = d.dy[k] ?? [0, 0], n = netler[k];
                    const deg = (i: 0 | 1, s: string) => {
                      const x = Math.max(0, Math.min(t.soru, Number(s.replace(/\D/g, "")) || 0));
                      g({ dy: { ...d.dy, [k]: i === 0 ? [x, b] : [a, x] } });
                    };
                    return (
                      <tr key={k} className="border-b border-cizgi">
                        <th scope="row" className="py-1 pr-2 font-medium">{t.ad} <span className="rakam text-xs text-soluk">/{t.soru}</span></th>
                        <td className="text-right"><input aria-label={`${t.ad} doğru`} inputMode="numeric" className="alan rakam w-16 text-right" value={a || ""} placeholder="0" onChange={(e) => deg(0, e.target.value)} /></td>
                        <td className="text-right"><input aria-label={`${t.ad} yanlış`} inputMode="numeric" className="alan rakam w-16 text-right" value={b || ""} placeholder="0" onChange={(e) => deg(1, e.target.value)} /></td>
                        <td className={`rakam pr-1 text-right font-semibold ${n == null ? "text-surpriz" : ""}`}>{n == null ? "fazla" : n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })}</td>
                      </tr>);
                  })}</tbody>
                </table>
              </div>
              {netHatali && <p role="alert" className="mt-2 text-sm text-surpriz">Doğru ve yanlış toplamı test soru sayısını aşamaz.</p>}
              {!agirlik && (
                <p className="mt-3 border-l-4 border-hedef bg-marka-zemin p-3 text-sm" role="status">
                  <b>Resmî ağırlıklar bekleniyor.</b> Netten puana geçmek için ÖSYM {PUAN_YILI}-YKS Kılavuzu&apos;ndaki puan türü katsayıları gerekiyor; başka sitelerin katsayılarını kullanmıyoruz.
                  Netlerin kaydedildi. Puanını biliyorsan <button className="font-semibold underline underline-offset-4" onClick={() => g({ mod: "puan" })}>Puanımı biliyorum</button> ile sıranı hemen görebilirsin.
                </p>)}
            </section>
          )}

          <section aria-labelledby="sonuc-baslik" aria-live="polite">
            <h2 id="sonuc-baslik" className="ust mb-2">Sonuç</h2>
            <div className="grid gap-px overflow-hidden rounded-kose border border-cizgi bg-cizgi sm:grid-cols-3">
              <div className="bg-kart p-4"><p className="text-xs text-soluk">Ham puan</p><p className="rakam mt-1 text-2xl font-bold">{puanBicim(hesap?.ham ?? null)}</p>
                <p className="mt-1 text-[11px] text-soluk">{d.mod === "puan" && d.cins === "ham" ? "senin girdiğin" : "netlerinden, ÖSYM ağırlıklarıyla"}</p></div>
              <div className="bg-kart p-4"><p className="text-xs text-soluk">Yerleştirme puanı</p><p className="rakam mt-1 text-2xl font-bold">{puanBicim(hesap?.yer ?? null)}</p>
                <p className="mt-1 text-[11px] text-soluk">{d.mod === "puan" && d.cins === "yer" ? "senin girdiğin" : "ham puan + OBP × 0,12 (kılavuz s.15)"}</p></div>
              <div className="border-l-4 border-hedef bg-kart p-4"><p className="text-xs text-soluk">{d.pt} başarı sırası (yaklaşık)</p>
                <p className="mt-1 text-2xl font-bold" data-sira={sira?.tahmin ?? ""}>{sira ? <SiraYazisi s={sira} /> : "—"}</p>
                <p className="mt-1 text-[11px] text-soluk">ÖSYM {v?.yil ?? PUAN_YILI}-YKS Sayısal Bilgiler, {hesap?.dagilim ?? "yerleştirme"} puanı dağılımı</p></div>
            </div>
            {hesap?.dagilim === "sınav" && sira && <p className="mt-2 text-sm text-soluk">Diploma notu girmediğin için sıra OBP katılmamış sınav puanı dağılımından hesaplandı; diploma notunu eklersen yerleştirme sırasına geçer.</p>}
            <p className="mt-2 text-sm text-soluk">{SAPMA_NOTU} Program sıraları {SIRA_YILI} yılına aittir; kıyas yön göstericidir.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={programAdresi} onClick={programlaraGit} aria-disabled={!sira} className={`btn-ana yazdirma ${sira ? "" : "pointer-events-none opacity-45"}`}>
                Bu sırayla programları gör</Link>
              <button className="btn-sade yazdirma" onClick={paylas}>{kopya ? "Bağlantı kopyalandı" : "Paylaş"}</button>
              <button className="btn-sade yazdirma" onClick={() => window.print()}>Yazdır</button>
              <button className="btn-sade yazdirma" disabled={benimPuan == null} onClick={kaydet}>Deneme olarak kaydet</button>
            </div>
          </section>

          {sira && <UygunOnizleme pt={d.pt} sira={sira.tahmin} u={uygun} adres={programAdresi} git={programlaraGit} />}

          <section aria-labelledby="hedef-baslik" className="mt-10">
            <h2 id="hedef-baslik" className="ust mb-2">Hedefe ne kadar var?</h2>
            {liste.length ? (
              <label className="block text-sm font-semibold">Tercih listenden bir program seç
                <select className="alan mt-1" value={d.hedef} onChange={(e) => g({ hedef: e.target.value })}>
                  <option value="">Program seç</option>
                  {liste.map((k) => { const p = harita?.get(k.kod); return <option key={k.kod} value={k.kod}>{p ? `${p.ad} – ${p.uni}` : k.kod}</option>; })}
                </select></label>
            ) : <p className="text-sm text-soluk">Önce <Link className="underline underline-offset-4" href="/">program arayıp</Link> tercih listene ekle; burada o programın tabanıyla kıyaslarsın.</p>}
            {hedefProgram && (
              <div className="mt-3 border-l-4 border-surpriz bg-kart p-4 text-sm">
                <p className="font-semibold">{hedefProgram.ad} · {hedefProgram.uni}</p>
                <p className="mt-1">{PUAN_YILI} taban puanı <b className="rakam">{puanBicim(hedefPuan)}</b> · {SIRA_YILI} başarı sırası <b className="rakam">{sayi(hedefProgram.sira)}</b>
                  {hedefProgram.pt !== d.pt && <> · <b>dikkat:</b> bu program {hedefProgram.pt} puanıyla alıyor</>}</p>
                {hesap && hesap.yer == null && hesap.ham != null && <p className="mt-2 text-soluk">Taban, yerleştirme puanıdır (OBP dahil). Diploma notunu girersen kıyas daha doğru olur.</p>}
                {benimPuan != null && hedefPuan != null && hedefProgram.pt === d.pt && (
                  <p className="mt-2 text-base">{benimPuan >= hedefPuan
                    ? <>Puanın tabanın <b className="rakam">{puanBicim(benimPuan - hedefPuan)}</b> puan üstünde.</>
                    : <>Tabana <b className="rakam">{puanBicim(hedefPuan - benimPuan)}</b> puan eksiğin var{v && hedefProgram.sira ? <> (o yılın sırasıyla yaklaşık <b className="rakam">{puanBicim(siradanPuan(v.yerlestirmeDagilim[d.pt], hedefProgram.sira))}</b> yerleştirme puanına denk).</> : "."}</>}</p>)}
                {d.mod === "net" && (agirlik
                  ? oneriler.length ? <ul className="mt-2 list-disc pl-5">{oneriler.map((o, i) => <li key={i}>{Object.keys(o.artis).length
                      ? Object.entries(o.artis).map(([k, x]) => `${v!.testler[k]!.ad} +${x.toLocaleString("tr-TR")} net`).join(" ve ") : "Mevcut netlerin yetiyor"} <span className="text-soluk">(≈ <span className="rakam">{puanBicim(o.yeniPuan)}</span>)</span></li>)}</ul>
                    : <p className="mt-2 text-soluk">Kalan soru sayısıyla tek ya da iki testte kapatılabilecek bir seçenek bulunamadı.</p>
                  : <p className="mt-2 text-soluk">“Hangi testte kaç net?” önerisi resmî ağırlıklar gelince açılacak.</p>)}
              </div>)}
          </section>

          <details className="mt-10 border-t border-cizgi pt-4">
            <summary className="min-h-11 font-semibold">Nasıl hesaplandı?</summary>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
              <li>Net = doğru − yanlış ÷ 4 (dört yanlış bir doğruyu götürür).</li>
              <li>Ham puan, testlerin standart puanlarının ÖSYM {PUAN_YILI}-YKS Kılavuzu&apos;ndaki puan türü ağırlıklarıyla toplanmasıdır. Standart puan = 50 + 10 × (net − ortalama) ÷ standart sapma; ortalama ve standart sapmalar {v?.kaynak ?? "ÖSYM Sayısal Bilgiler"} belgesinden. {agirlik ? "" : "Ağırlıklar henüz eklenmedi; bu adım şimdilik kapalı."}</li>
              <li>OBP = diploma notu × 5. Yerleştirme puanına OBP × 0,12 eklenir; geçen yıl bir programa yerleştiysen OBP × 0,06 (kılavuz s.15).</li>
              <li>Sıra: ÖSYM&apos;nin yayımladığı yığınsal dağılım tablosunda (“bu puan ve üstünde kaç aday var”) puanının düştüğü 20 puanlık dilim bulunur; dilim içinde aday sayısı doğrusal ve log-doğrusal olarak tahmin edilir, ikisi aralığın uçlarıdır.</li>
              <li>Programlarla kıyas: program sayfalarındaki başarı sıraları {SIRA_YILI} yılına aittir (kılavuzda bir önceki yılın sırası yayımlanır).</li>
            </ol>
          </details>
        </div>

        <aside aria-labelledby="deneme-baslik" className="min-w-0 lg:border-l lg:border-cizgi lg:pl-6">
          <h2 id="deneme-baslik" className="ust mb-2">Deneme takibi · {d.pt}</h2>
          <p className="text-sm text-soluk">Sonuçların yalnızca bu cihazda saklanır (en fazla <span className="rakam">{DENEME_SINIRI}</span>).</p>
          {ptDenemeler.length > 1 && <>
            <DenemeGrafigi ad="Puan" d={ptDenemeler.map((x) => x.puan)} bicim={puanBicim} />
            {ptDenemeler.every((x) => x.sira) && <DenemeGrafigi ad="Sıra" ters d={ptDenemeler.map((x) => x.sira!)} bicim={sayi} />}
          </>}
          {ptDenemeler.length ? (
            <table className="mt-3 w-full border-collapse text-sm">
              <thead><tr className="border-b border-metin text-left"><th scope="col" className="py-1">Deneme</th><th scope="col" className="text-right">Puan</th><th scope="col" className="text-right">Sıra</th><th scope="col" className="yazdirma"><span className="sr-only">Sil</span></th></tr></thead>
              <tbody>{ptDenemeler.map((x) => (
                <tr key={x.id} className="border-b border-cizgi">
                  <td className="py-1">{x.ad}<span className="block text-xs text-soluk">{tarih(new Date(`${x.tarih}T12:00:00`))}</span></td>
                  <td className="rakam text-right">{puanBicim(x.puan)}</td><td className="rakam text-right">{sayi(x.sira)}</td>
                  <td className="yazdirma text-right"><button className="btn px-2 text-soluk" aria-label={`${x.ad} kaydını sil`} onClick={() => denemeSil(x.id)}>Sil</button></td>
                </tr>))}</tbody>
            </table>
          ) : <p className="mt-3 text-sm">Henüz kayıt yok. Bir sonuç hesapla ve “Deneme olarak kaydet”e bas.</p>}
        </aside>
      </div>
    </>
  );
}

/** Puan trendi: el yazımı SVG, yalnızca kaydedilen gerçek denemeler */
function DenemeGrafigi({ ad, d, bicim, ters = false }: { ad: string; d: number[]; bicim: (n: number) => string; ters?: boolean }) {
  const G = 280, Y = 72, en = Math.min(...d), ek = Math.max(...d), r = ek - en || 1;
  // Sırada küçük sayı daha iyi: ters ölçekte iyileşme yine yukarı doğru çizilir
  const x = (i: number) => 8 + (i * (G - 16)) / (d.length - 1), y = (v: number) => { const o = (v - en) / r; return Y - 10 - (ters ? 1 - o : o) * (Y - 20); };
  return (
    <figure className="mt-3">
    <figcaption className="text-xs text-soluk">{ad} trendi{ters ? " (yukarı = daha iyi sıra)" : ""}: <span className="rakam">{bicim(d[0]!)}</span> → <span className="rakam">{bicim(d[d.length - 1]!)}</span></figcaption>
    <svg viewBox={`0 0 ${G} ${Y}`} className="w-full" role="img"
      aria-label={`${ad} trendi: ${d.map(bicim).join(", ")}`} data-degerler={d.join(",")}>
      <line x1="0" x2={G} y1={Y - 1} y2={Y - 1} stroke="var(--cizgi)" />
      <polyline points={d.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="var(--hedef)" strokeWidth="2" />
      {d.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={i === d.length - 1 ? "var(--vurgu)" : "var(--hedef)"} />)}
    </svg>
    </figure>
  );
}

type Uygun = { durum: "yukleniyor" } | { durum: "hata" } | { durum: "hazir"; toplam: number; say: Record<"guvenli" | "hedef" | "surpriz", number>; ornek: { p: Program; o: Olasilik }[] };
/** Ana sayfadaki "Bana uygun" süzgeciyle aynı: 2025 sırası araligi(sira) içinde ve barajı geçilen programlar */
function useUygun(pt: PuanTuru, sira: number | null): Uygun | null {
  const [veri, setVeri] = useState<{ pt: PuanTuru; l: Program[] } | "hata" | null>(null);
  useEffect(() => {
    if (!sira) return;
    let canli = true;
    programlar(pt).then((l) => canli && setVeri({ pt, l }), () => canli && setVeri("hata"));
    return () => { canli = false; };
  }, [pt, sira]);
  return useMemo(() => {
    if (!sira) return null;
    if (veri === "hata") return { durum: "hata" };
    if (!veri || veri.pt !== pt) return { durum: "yukleniyor" };
    const [a, b] = araligi(sira);
    const l = veri.l.filter((p) => p.sira !== null && p.sira >= a && p.sira <= b && (!p.baraj || sira <= p.baraj));
    const say = { guvenli: 0, hedef: 0, surpriz: 0 };
    const ornek: { p: Program; o: Olasilik }[] = [];
    for (const p of l) { const o = olasilik(p, sira); if (o && o !== "baraj") { say[o]++; ornek.push({ p, o }); } }
    // Sıraya en yakın hedef programlar önce
    ornek.sort((x, y) => Math.abs(x.p.sira! - sira) - Math.abs(y.p.sira! - sira));
    return { durum: "hazir", toplam: l.length, say, ornek: ornek.slice(0, 6) };
  }, [veri, pt, sira]);
}

function UygunOnizleme({ pt, sira, u, adres, git }: { pt: PuanTuru; sira: number; u: Uygun | null; adres: string; git: () => void }) {
  return (
    <section aria-labelledby="uygun-baslik" className="mt-10">
      <h2 id="uygun-baslik" className="ust mb-2">Sana uygun programlar · {pt}</h2>
      {!u || u.durum === "yukleniyor" ? <p className="text-sm text-soluk">Programlar yükleniyor…</p>
        : u.durum === "hata" ? <p role="alert" className="text-sm">Program verisi yüklenemedi.</p>
        : <>
          <p className="text-sm" data-uygun={u.toplam}>Yaklaşık <b className="rakam">{sayi(sira)}</b> sırayla <b className="rakam">{sayi(u.toplam)}</b> program:{" "}
            <b className="rakam text-guvenli">{sayi(u.say.guvenli)}</b> güvenli · <b className="rakam text-hedef">{sayi(u.say.hedef)}</b> hedef · <b className="rakam text-surpriz">{sayi(u.say.surpriz)}</b> iddialı
            <span className="text-soluk"> ({SIRA_YILI} son sırası <span className="rakam">{sayi(araligi(sira)[0])}–{sayi(araligi(sira)[1])}</span>, barajı geçilenler)</span></p>
          {u.ornek.length > 0 && <ul className="mt-3 divide-y divide-cizgi border-y border-cizgi">
            {u.ornek.map(({ p, o }) => (
              <li key={p.kod} className={`border-l-4 ${SERIT[o]}`}>
                <button type="button" onClick={() => ayrintiAc(p.kod)} className="flex min-h-11 w-full flex-wrap items-baseline gap-x-3 px-3 py-2 text-left hover:bg-marka-zemin" aria-label={`${p.ad}, ${p.uni} ayrıntıları`}>
                  <span className="min-w-0 flex-1"><span className="font-semibold">{p.ad}</span> <span className="text-sm text-soluk">· {p.uni}</span></span>
                  <span className={`text-xs font-semibold ${OLASILIK[o].sinif}`}>{OLASILIK[o].ad}</span>
                  <span className="rakam text-sm">{sayi(p.sira)}</span>
                </button>
              </li>))}
          </ul>}
          <Link href={adres} onClick={git} className="btn-ana yazdirma mt-3">Tümünü listede gör</Link>
        </>}
    </section>
  );
}
