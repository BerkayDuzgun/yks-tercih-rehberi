"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, type KeyboardEvent as TusOlayi, type ReactNode } from "react";
import { OLASILIK, PUAN_TURLERI, PUAN_YILI, SIRA_YILI, araligi, olasilik, programlar, type Olasilik, type Program, type PuanTuru, veriAdresi } from "@/lib/data";
import { ayrintiAc } from "@/lib/ayrintiUrl";
import { AdSlot } from "./AdSlot";
import { BrandLogo } from "./BrandLogo";
import { SERIT } from "./ProgramKarti";
import { puan as puanBicim, sayi, tarih } from "@/lib/bicim";
import {
  SAPMA_NOTU, agirlikliStandart, netDegerleri, ptAgirliklari, standartPuan, bolumTasiyor, bolumleriKur, hamAraligi, hamPuan, siraAraligi, hedefeNet, kitapcikNeti, obp, obpKatkisi, puandanSira, siradanPuan,
  standartGrubu, yerlestirmePuani, type Bolum, type HesapVerisi, type SiraTahmini, type StandartGrup,
} from "@/lib/hesap";
import { SITE } from "@/lib/site";
import { DENEME_SINIRI, denemeEkle, denemeSil, puanYaz, siraYaz, useDenemeler, useListe, yaz } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";
import { useBugun } from "@/lib/useBugun";
import { useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";

/** Veri yüklenmeden önceki (sunucuda üretilen) kaynak satırı: public/data/hesap.json "kaynak" alanıyla aynı olmalı (validate_data.py denetler) */
// hesap.json "kaynak" ile birebir aynı olmalı (validate_data.py denetler; yıl scripts/hesap_build.py HESAP_YILI)
export const HESAP_KAYNAGI = "ÖSYM, 2026-YKS Sayısal Bilgiler (21.07.2026)";

/** Puan türüne giren testler (sınav yapısı; katsayı değil). Ağırlıklar gelince katsayı anahtarları esas alınır. */
const TYT = ["tyt_tr", "tyt_sos", "tyt_mat", "tyt_fen"];
const TESTLER: Record<PuanTuru, string[]> = {
  TYT,
  SAY: [...TYT, "ayt_mat", "ayt_fiz", "ayt_kim", "ayt_biy"],
  EA: [...TYT, "ayt_mat", "ayt_edb", "ayt_tar1", "ayt_cog1"],
  "SÖZ": [...TYT, "ayt_edb", "ayt_tar1", "ayt_cog1", "ayt_tar2", "ayt_cog2", "ayt_fel", "ayt_dkab"],
  "DİL": [...TYT, "ydt_ing", "ydt_alm", "ydt_ara", "ydt_fra", "ydt_rus"],
};
/** Sonuç kartında gösterim sırası */
const SONUC_SIRASI: PuanTuru[] = ["TYT", "SAY", "EA", "SÖZ", "DİL"];
/** Adres parametresi: p_tyt, p_say … (Türkçe harf adreste kodlanmasın) */
const PT_ANAHTAR: Record<PuanTuru, string> = { TYT: "tyt", SAY: "say", EA: "ea", "SÖZ": "soz", "DİL": "dil" };

type Mod = "puan" | "net";
type PuanCinsi = "yer" | "ham";
type Oturum = "tyt" | "ayt" | "ydt";
type AytAlan = "hepsi" | "SAY" | "EA" | "SÖZ";
const AYT_ALANLARI: [AytAlan, string][] = [["hepsi", "Tüm testler"], ["SAY", "Sayısal"], ["EA", "Eşit ağırlık"], ["SÖZ", "Sözel"]];
/** Seçili alanın (ya da puan türünün) kitapçıkları önce: SAY'da Matematik ve Fen; sıra kılavuz sırasıyla korunur */
const aytSirala = (b: Bolum[], alan: Exclude<AytAlan, "hepsi"> | null) => (alan ? [...b].sort((x, y) => Number(!x.testler.some((k) => TESTLER[alan].includes(k))) - Number(!y.testler.some((k) => TESTLER[alan].includes(k)))) : b);
/** Bu teste doğru ya da yanlış girildi mi */
const girildi = (dy: Durum["dy"], k: string) => { const x = dy[k]; return !!x && (x[0] > 0 || x[1] > 0); };
interface Durum {
  mod: Mod; pt: PuanTuru; puanlar: Partial<Record<PuanTuru, string>>; cins: PuanCinsi; dip: string; once: boolean;
  dy: Record<string, [number, number]>; dil: string; hedef: string;
}
const VARSAYILAN: Durum = { mod: "puan", pt: "SAY", puanlar: {}, cins: "yer", dip: "", once: false, dy: {}, dil: "ydt_ing", hedef: "" };

const sayiOku = (s: string | undefined) => { if (!s) return null; const n = Number(s.replace(/\s/g, "").replace(",", ".")); return s.trim() && Number.isFinite(n) ? n : null; };
const puanGecerli = (s: string | undefined) => { const n = sayiOku(s); return n != null && n >= 100 && n <= 600; };
const KOD = /^\d{9}$/;

const KODLAYICI: UrlKodlayici<Durum> = {
  yaz: (d) => ({
    mod: d.mod !== "puan" ? d.mod : undefined, pt: d.pt !== "SAY" ? d.pt : undefined,
    ...Object.fromEntries(PUAN_TURLERI.map((pt) => [`p_${PT_ANAHTAR[pt]}`, d.puanlar[pt]?.replace(",", ".") || undefined])),
    cins: d.cins !== "yer" ? d.cins : undefined, dip: d.dip || undefined, once: d.once ? "1" : undefined,
    n: Object.entries(d.dy).filter(([, [a, b]]) => a || b).map(([k, [a, b]]) => `${k}.${a}.${b}`),
    dil: d.dil !== "ydt_ing" ? d.dil : undefined, hedef: d.hedef || undefined,
  }),
  oku: (p, v) => {
    const ptS = p.get("pt");
    const pt = (PUAN_TURLERI as readonly string[]).includes(ptS ?? "") ? (ptS as PuanTuru) : v.pt;
    const dy: Durum["dy"] = {};
    for (const s of (p.get("n") ?? "").split(",")) {
      const m = /^([a-z_0-9]+)\.(\d{1,2})\.(\d{1,2})$/.exec(s.trim());
      if (m) dy[m[1]!] = [Number(m[2]), Number(m[3])];
    }
    const temiz = (s: string | null) => (s && sayiOku(s) != null && s.length < 10 ? s : undefined);
    const puanlar: Durum["puanlar"] = {};
    for (const x of PUAN_TURLERI) { const s = temiz(p.get(`p_${PT_ANAHTAR[x]}`)); if (s) puanlar[x] = s; }
    // Eski bağlantılar: ?pt=SAY&p=425
    const eski = temiz(p.get("p"));
    if (eski && !puanlar[pt]) puanlar[pt] = eski;
    return {
      mod: p.get("mod") === "net" ? "net" : "puan", pt, puanlar,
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
    fetch(veriAdresi("hesap")).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then((d: HesapVerisi) => canli && setV(d), () => canli && setHata(true));
    return () => { canli = false; };
  }, []);
  return { v, hata };
}

/** "2026'da", "2020'de": yılın son okunan sözcüğüne göre bulunma eki */
function yildaEki(yil: number) {
  const BIRLER = ["", "de", "de", "te", "te", "te", "da", "de", "de", "da"]; // bir, iki, üç, dört, beş, altı, yedi, sekiz, dokuz
  const ONLAR = ["de", "da", "de", "da", "ta", "de", "ta", "te", "de", "da"]; // (bin), on, yirmi, otuz, kırk, elli, altmış, yetmiş, seksen, doksan
  return `${yil}'${yil % 10 ? BIRLER[yil % 10] : ONLAR[Math.floor(yil / 10) % 10]}`;
}
/** Kitapçık etiketi: "40 soru · 2026'da 1 soru iptal edildi, ÖSYM hesabı 39 geçerli soru üzerinden" */
const kitapcikEtiketi = (b: Bolum, yil: number) =>
  `${b.kitapcik} soru${b.iptal ? ` · ${yildaEki(yil)} ${b.iptal} soru iptal edildi, ÖSYM hesabı ${b.gecerli} geçerli soru üzerinden` : ""}`;

const netYaz = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });

function SiraYazisi({ s }: { s: SiraTahmini }) {
  if (s.disarida === "ustte") return <>ilk <span className="rakam">{sayi(s.ust)}</span> içinde</>;
  if (s.disarida === "altta") return <><span className="rakam">{sayi(s.alt)}</span> ve sonrası</>;
  if (s.kesin) return <span className="rakam">{sayi(s.tahmin)}</span>;
  return <>≈ <span className="rakam">{sayi(s.tahmin)}</span> <span className="block text-xs font-medium text-soluk sm:inline">(<span className="rakam">{sayi(s.alt)}–{sayi(s.ust)}</span>)</span></>;
}

interface Sonuc {
  ham: number | null; yer: number | null; sira: SiraTahmini | null; dagilim: "yerleştirme" | "sınav";
  /** Ölçek tahminiyse ham ve yerleştirme puanının aralığı [küçük, büyük] */ hamAralik?: [number, number] | null; yerAralik?: [number, number] | null;
  tahmini?: boolean;
}

/** Tahmini puan: "≈ 324,7 (320,5–328,8)"; kesin puan olduğu gibi */
function PuanYazisi({ p, aralik, veri }: { p: number | null; aralik?: [number, number] | null; veri: "ham" | "yer" }) {
  const oz = { [`data-${veri}`]: "" };
  if (p == null || !aralik) return <span className="rakam" {...oz}>{puanBicim(p)}</span>;
  // Tahminde iki ondalık sahte kesinlik olur: bir ondalık
  const b1 = (x: number) => x.toLocaleString("tr-TR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return <>≈ <span className="rakam" {...oz}>{b1(p)}</span> <span className="whitespace-nowrap text-xs font-normal text-soluk" data-aralik={veri}>(<span className="rakam">{b1(aralik[0])}–{b1(aralik[1])}</span>)</span></>;
}

export function Hesaplayici() {
  const { v, hata } = useHesapVerisi();
  const [d, setD] = useUrlDurum<Durum>(VARSAYILAN, KODLAYICI);
  // İşlev verilirse güncel durumdan hesaplanır: hızlı art arda girişte eski durumun üstüne yazılmaz
  type Yama = Partial<Durum> | ((o: Durum) => Partial<Durum>);
  const g = (x: Yama) => setD((o) => ({ ...o, ...(typeof x === "function" ? x(o) : x) }));
  const [kopya, setKopya] = useState(false);
  const [oturum, setOturum] = useState<Oturum>("tyt");
  // AYT kitapçığında yalnızca seçilen alanın testleri (girilmiş değer varsa test gizlenmez)
  const [alan, setAlan] = useState<AytAlan>("hepsi");
  // Sonuç alanı ekranda değilken (netleri girerken) altta yapışkan kısa özet
  const [sonucGorunur, setSonucGorunur] = useState(true);
  useEffect(() => {
    const el = document.getElementById("sonuc-alani");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setSonucGorunur(!!e && (e.isIntersecting || e.boundingClientRect.top < 0)));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const denemeler = useDenemeler();
  const liste = useListe();
  const { harita } = useKayitlar(liste);
  const grup = standartGrubu(v);

  const bolumler = useMemo(() => (v ? bolumleriKur(v) : []), [v]);
  // Her test için kitapçık sınırlı net; bölüm toplamı kitapçığı aşarsa o bölümün testleri geçersiz
  const netler = useMemo(() => {
    const r: Record<string, { net: number; sinirli: boolean } | null> = {};
    if (!v) return r;
    for (const b of bolumler) {
      const tasiyor = bolumTasiyor(b, d.dy);
      for (const k of b.testler) {
        const t = v.testler[k]; if (!t) continue;
        const [a, y] = d.dy[k] ?? [0, 0];
        r[k] = tasiyor ? null : kitapcikNeti(a, y, t.soru, b.iptal);
      }
    }
    return r;
  }, [v, bolumler, d.dy]);

  const diploma = sayiOku(d.dip);
  const diplomaHatali = d.dip !== "" && obp(diploma ?? -1) === null;
  const yerle = (ham: number) => (diploma != null && !diplomaHatali ? yerlestirmePuani(ham, diploma, d.once) : null);

  /** Puan türü başına sonuç: girilen puandan ya da netlerden. Sıra yerleştirme puanından; diploma yoksa ham puanın sınav dağılımından. */
  const sonuclar = useMemo(() => {
    const r = {} as Record<PuanTuru, Sonuc | null>;
    for (const pt of PUAN_TURLERI) {
      r[pt] = null;
      if (!v) continue;
      let ham: number | null = null, yer: number | null = null, hamAralik: [number, number] | null = null;
      if (d.mod === "puan") {
        const p = sayiOku(d.puanlar[pt]);
        if (p == null || p < 100 || p > 600) continue;
        if (d.cins === "yer") yer = p; else { ham = p; yer = yerle(p); }
      } else {
        const a = v.agirlik?.[pt];
        if (!a) continue;
        const anahtar = Object.keys(a.katsayi);
        if (anahtar.some((k) => netler[k] === null)) continue;
        // Hiç doğru/yanlış girilmeden 0 netin puanını sonuç diye gösterme
        if (!anahtar.some((k) => girildi(d.dy, k))) continue;
        // SAY/EA/SÖZ/DİL: yalnız TYT netiyle sıra gösterilmez; türün AYT/YDT testlerinden en az birine net girilmiş olmalı
        const tytDisi = anahtar.filter((k) => !k.startsWith("tyt_"));
        if (tytDisi.length && !tytDisi.some((k) => girildi(d.dy, k))) continue;
        const n = Object.fromEntries(anahtar.map((k) => [k, netler[k]?.net ?? 0]));
        ham = hamPuan(n, v.testler, a, grup);
        if (ham == null) continue;
        yer = yerle(ham);
        hamAralik = hamAraligi(n, v.testler, v.agirlikAralik?.[pt], grup);
      }
      const yerAralik = hamAralik && yer != null ? hamAralik.map((x) => yerle(x)!) as [number, number] : null;
      const [dag, orta, uc] = yer != null ? [v.yerlestirmeDagilim[pt], yer, yerAralik] : [v.sinavDagilim[pt], ham, hamAralik];
      const sira = orta == null ? null : uc ? siraAraligi(dag, orta, uc) : puandanSira(dag, orta);
      r[pt] = { ham, yer, sira, dagilim: yer != null ? "yerleştirme" : "sınav", hamAralik, yerAralik, tahmini: !!hamAralik || (d.mod === "net" && v.olcek?.[pt]?.yontem === "tahmin") };
    }
    return r;
  }, [v, d.mod, d.puanlar, d.cins, diploma, diplomaHatali, d.once, netler, grup, d.dy]);

  const olcekTahmini = !!v && SONUC_SIRASI.some((x) => v.olcek?.[x]?.yontem === "tahmin");
  const olcekYokHepsi = v?.agirlik ? SONUC_SIRASI.filter((x) => v.agirlikYuzde?.[x] && !v.agirlik?.[x]) : [];
  // Yalnızca adayın ilgilendiği türler: DİL için YDT neti girilmişse, diğerleri seçili AYT alanındaysa
  const olcekYok = olcekYokHepsi.filter((x) => x === "DİL" ? Object.entries(d.dy).some(([k, t]) => k.startsWith("ydt_") && t[0] > 0) : alan === "hepsi" || alan === x);
  // Programlar, hedef ve deneme için seçili puan türü: seçilen türde sonuç yoksa ilk sonuçlu tür
  const pt: PuanTuru = sonuclar[d.pt]?.sira ? d.pt : SONUC_SIRASI.find((x) => sonuclar[x]?.sira) ?? d.pt;
  const sonuc = sonuclar[pt];
  const sira = sonuc?.sira ?? null;
  // Programlara geçerken kesin yerleştirme puanı da yazılır (kartta aynı yılın tabanıyla kıyas); netlerden tahmini puan yazılmaz
  const programlaraGit = () => {
    if (!sira) return;
    yaz("puanTuru", pt); siraYaz(pt, sira.tahmin);
    puanYaz(pt, sonuc && !sonuc.tahmini && sonuc.yer != null ? { puan: sonuc.yer, sira: sira.tahmin } : null);
  };
  const programAdresi = sira ? `/?pt=${encodeURIComponent(pt)}&sira=${sira.tahmin}` : "/";
  const sonucSayisi = SONUC_SIRASI.filter((x) => sonuclar[x]).length;

  const hedefProgram = d.hedef ? harita?.get(d.hedef) ?? null : null;
  const hedefPt = hedefProgram?.pt ?? null;
  const hedefSonuc = hedefPt ? sonuclar[hedefPt] : null;
  const hedefPuan = hedefProgram?.son.min ?? null;
  const hedefBenim = hedefSonuc ? hedefSonuc.yer ?? hedefSonuc.ham : null;
  const hedefAgirlik = hedefPt ? v?.agirlik?.[hedefPt] ?? null : null;
  const oneriler = useMemo(() => {
    if (!v || !hedefAgirlik || d.mod !== "net" || hedefPuan == null || hedefSonuc?.ham == null) return [];
    // Hedef tabandan OBP katkısını düşerek gereken ham puan
    const katki = diploma != null && !diplomaHatali ? obpKatkisi(obp(diploma)!, d.once) : 0;
    const n = Object.fromEntries(Object.entries(netler).map(([k, x]) => [k, x?.net ?? 0]));
    return hedefeNet(n, hedefPuan - katki, v.testler, hedefAgirlik, grup);
  }, [v, hedefAgirlik, grup, d.mod, hedefPuan, hedefSonuc, netler, diploma, diplomaHatali, d.once]);
  const uygun = useUygun(pt, sira?.tahmin ?? null);

  const paylas = async () => {
    const url = location.href;
    if (navigator.share) { try { await navigator.share({ title: "Üniversite Yolu puan hesabı", url }); return; } catch (e) { if ((e as Error).name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); setKopya(true); setTimeout(() => setKopya(false), 2000); } catch { /* izin yok */ }
  };
  const benimPuan = sonuc ? sonuc.yer ?? sonuc.ham : null;
  const kaydet = () => {
    if (benimPuan == null) return;
    // Ad numarası silinenlerden sonra da tekrar etmesin; tarih yerel gün (UTC değil)
    const n = Math.max(0, ...denemeler.filter((x) => x.pt === pt).map((x) => Number(/\d+$/.exec(x.ad)?.[0] ?? 0))) + 1;
    const z = new Date(), gun = `${z.getFullYear()}-${String(z.getMonth() + 1).padStart(2, "0")}-${String(z.getDate()).padStart(2, "0")}`;
    denemeEkle({ ad: `Deneme ${n}`, tarih: gun, pt, puan: Math.round(benimPuan * 100) / 100, sira: sira?.tahmin ?? null });
  };
  const ptDenemeler = denemeler.filter((x) => x.pt === pt);
  const bugun = useBugun();
  const girilenPuanlar = SONUC_SIRASI.filter((x) => d.puanlar[x]);

  // Oturum bölümleri: TYT, AYT (kitapçıklar), YDT (seçilen dil)
  const oturumlar: { id: Oturum; ad: string; bolumler: Bolum[] }[] = [
    { id: "tyt", ad: "TYT", bolumler: bolumler.filter((b) => b.testler.every((k) => k.startsWith("tyt_"))) },
    { id: "ayt", ad: "AYT", bolumler: aytSirala(bolumler.filter((b) => b.testler.every((k) => k.startsWith("ayt_"))), alan !== "hepsi" ? alan : (["SAY", "EA", "SÖZ"] as const).find((x) => x === d.pt) ?? null) },
    { id: "ydt", ad: "YDT", bolumler: bolumler.filter((b) => b.testler.includes(d.dil)) },
  ];
  const toplamNet = (bs: Bolum[]) => bs.flatMap((b) => b.testler).reduce((s, k) => s + (netler[k]?.net ?? 0), 0);
  const sonrakiOturum = (o: Oturum) => { setOturum(o); document.getElementById("netler-baslik")?.scrollIntoView({ block: "start" }); };

  /** Diploma notu: puan modunda üst bantta; net modunda netlerin altında (aday sırayla iner, yukarı dönmez) */
  const diplomaAlani = (bant: boolean) => (
    <div className={`mt-3 flex max-w-3xl flex-wrap items-end gap-x-6 gap-y-2 ${bant ? "" : "border-t border-cizgi pt-4"}`}>
      <label className="block text-sm font-semibold">Diploma notu (50–100)
        <input className={`mt-1 block min-h-12 w-32 rounded-kose px-3 font-mono text-xl placeholder:font-sans placeholder:text-base ${bant ? "bg-white text-[#121212] placeholder:text-[#5f6368]" : "alan placeholder:text-soluk"}`} inputMode="decimal" enterKeyHint="done" placeholder="örn. 85,40"
          value={d.dip} onChange={(e) => g({ dip: e.target.value.replace(/[^\d.,]/g, "").slice(0, 6) })} aria-invalid={diplomaHatali} />
      </label>
      <label className="flex min-h-12 items-center gap-2 text-sm"><input type="checkbox" className={`size-5 ${bant ? "accent-white" : "accent-metin"}`} checked={d.once} onChange={(e) => g({ once: e.target.checked })} />Geçen yıl bir programa yerleştim</label>
      {!bant && <p className="w-full text-xs text-soluk">Diploma notu yerleştirme puanına OBP olarak eklenir. Boş bırakırsan sıra, OBP eklenmemiş sınav puanı dağılımından hesaplanır; ÖSYM ise diploma notu bildirilmeyen adayın notunu 50 sayar (OBP 250, +30 puan). Notu girince sıra, herkesin OBP&apos;sinin eklendiği yerleştirme puanı dağılımından hesaplanır; bu yüzden sıran biraz değişebilir.</p>}
      {diplomaHatali && <p className="w-full text-sm font-semibold" role="alert">Diploma notu 50 ile 100 arasında olmalı.</p>}
    </div>);

  return (
    <>
      <div className="yalniz-yazdir mx-auto max-w-6xl px-4 text-black">
        <div className="flex items-end justify-between border-b-2 border-black pb-2"><BrandLogo zemin="acik" /><p className="font-mono text-[9pt]">{bugun}</p></div>
        <p className="mt-3 text-[14pt] font-extrabold">YKS puan ve sıra hesabı (yaklaşık)</p>
        <p className="mt-1 text-[10pt]">
          {d.mod === "puan"
            ? <>{d.cins === "yer" ? "Yerleştirme" : "Sınav"} puanları: {girilenPuanlar.length ? girilenPuanlar.map((x, i) => <span key={x}>{i ? ", " : ""}{x} <b className="rakam">{d.puanlar[x]}</b></span>) : "—"}</>
            : <>Netlerden hesap</>}
          {d.dip && <> · diploma notu <b className="rakam">{d.dip}</b>{d.once ? " (geçen yıl yerleşti: OBP × 0,06)" : ""}</>}
          {" "}· kaynak: {v?.kaynak ?? `ÖSYM ${PUAN_YILI}-YKS Sayısal Bilgiler`}</p>
      </div>
      <section className="bant yazdirma border-t border-bant-cizgi bg-bant text-bant-metin">
        <div className="mx-auto max-w-6xl px-4 pt-5 pb-6">
          <p className="font-mono text-[11px] tracking-[.08em] text-bant-soluk uppercase" data-veri-damgasi>Yaklaşık hesap · kaynak: {v?.kaynak ?? HESAP_KAYNAGI}</p>
          <h1 className="mt-1 text-2xl font-extrabold md:text-3xl">Puanından sıralamana, sıralamandan programlara</h1>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Hesap biçimi">
            {([["puan", "Puanımı biliyorum"], ["net", "Netlerimi gireceğim"]] as const).map(([m, ad]) => (
              <button key={m} aria-pressed={d.mod === m} onClick={() => g({ mod: m })}
                className={`min-h-11 rounded-kose border px-4 text-sm font-semibold ${d.mod === m ? "border-white bg-white text-bant" : "border-bant-cizgi text-white hover:border-white"}`}>{ad}</button>))}
          </div>

          {d.mod === "puan" ? (<>
            <fieldset className="mt-4 max-w-4xl">
              <legend className="text-sm text-bant-soluk">Bildiğin puanları gir; boş bıraktıkların hesaplanmaz. Hepsi aşağıda tek sonuçta görünür.</legend>
              <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {SONUC_SIRASI.map((x) => {
                  const s = d.puanlar[x], hatali = !!s && !puanGecerli(s);
                  return (
                    <label key={x} className="block text-sm font-semibold">{x} puanın
                      <input className="mt-1 min-h-12 w-full rounded-kose bg-white px-3 font-mono text-2xl font-bold text-[#121212]" inputMode="decimal" enterKeyHint="done" autoComplete="off"
                        placeholder="—" value={s ?? ""} aria-invalid={hatali} aria-describedby={hatali ? `ph-${PT_ANAHTAR[x]}` : undefined}
                        onChange={(e) => { const y = e.target.value.replace(/[^\d.,]/g, "").slice(0, 7); g((o) => ({ puanlar: { ...o.puanlar, [x]: y }, ...(puanGecerli(y) ? { pt: x } : {}) })); }} />
                      {hatali && <span id={`ph-${PT_ANAHTAR[x]}`} className="mt-1 block text-xs font-semibold" role="alert">100 ile 600 arasında olmalı</span>}
                    </label>);
                })}
              </div>
            </fieldset>
            <fieldset className="mt-3 flex flex-wrap gap-x-6 text-sm">
              <legend className="font-semibold">Bu puanlar hangisi?</legend>
              {([["yer", "Yerleştirme puanı (OBP dahil)"], ["ham", "Sınav puanı (OBP hariç)"]] as const).map(([c, ad]) => (
                <label key={c} className="mt-1 flex min-h-11 items-center gap-2"><input type="radio" name="cins" className="size-5 accent-white" checked={d.cins === c} onChange={() => g({ cins: c })} />{ad}</label>))}
            </fieldset>
            {/* Telefonda tam sonuç tablosu ilk ekranın altında kalır: seçili türün sırası ve devam bağlantısı burada da görünür */}
            {sira && <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-bant-cizgi pt-3" data-bant-sonuc aria-live="polite">
              <p className="text-sm">{pt} başarı sıran{" "}
                <b className="rakam text-xl text-white">{sira.disarida === "ustte" ? `ilk ${sayi(sira.ust)} içinde` : sira.disarida === "altta" ? `${sayi(sira.alt)} ve sonrası` : `${sira.kesin ? "" : "≈ "}${sayi(sira.tahmin)}`}</b></p>
              <Link href={programAdresi} onClick={programlaraGit} className="inline-flex min-h-11 items-center rounded-kose bg-white px-4 text-sm font-semibold text-bant">{pt} sırasıyla programları gör</Link>
            </div>}
            <p className="mt-2 max-w-3xl text-xs text-bant-soluk" data-obp>OBP (ortaöğretim başarı puanı) diploma notunun 5 katıdır. Yerleştirme puanı = sınav puanı + OBP × 0,12; tercihte bu puan kullanılır.</p>
          </>) : (
            <p className="mt-4 max-w-3xl text-sm text-bant-soluk">TYT, AYT ve YDT netlerini ayrı bölümlerde gir; hepsi aşağıda tek sonuçta birleşir. Net = doğru − yanlış ÷ 4. Yalnızca netini biliyorsan Doğru kutusuna neti yaz, Yanlış&apos;ı boş bırak.</p>
          )}
          {d.mod === "puan" && d.cins === "ham" && diplomaAlani(true)}
        </div>
      </section>

      {hata && <p role="alert" className="mx-auto max-w-6xl px-4 pt-6">Hesap verisi yüklenemedi; sayfayı yenile.</p>}
      {!v && !hata && <p role="status" data-js-yukleniyor className="mx-auto max-w-6xl px-4 pt-6 text-sm text-soluk motion-safe:animate-pulse">ÖSYM dağılım tabloları yükleniyor…</p>}

      {d.mod === "net" && v && (
        <section aria-labelledby="netler-baslik" className="yazdirma mx-auto max-w-6xl scroll-mt-20 px-4 pt-6">
          <h2 id="netler-baslik" className="ust mb-2">Netlerin</h2>
          <div className="mb-3 grid grid-cols-3 overflow-hidden rounded-kose border border-cizgi lg:hidden" role="group" aria-label="Oturum">
            {oturumlar.map((o) => (
              <button key={o.id} aria-pressed={oturum === o.id} onClick={() => setOturum(o.id)}
                className={`min-h-12 px-1 text-sm font-bold ${oturum === o.id ? "secim" : "bg-kart"}`}>
                {o.ad} <span className="block font-mono text-[11px] font-medium opacity-80">{netYaz(toplamNet(o.bolumler))} net</span>
              </button>))}
          </div>
          <div className="grid gap-x-8 gap-y-6 lg:grid-cols-2">
            <div className="space-y-6">
              <NetPaneli o={oturumlar[0]!} acik={oturum === "tyt"} v={v} d={d} g={g} netler={netler} grup={grup} toplam={toplamNet(oturumlar[0]!.bolumler)}
                ileri={<button className="btn-sade lg:hidden" onClick={() => sonrakiOturum("ayt")}>AYT netlerine geç →</button>} />
              <NetPaneli o={oturumlar[2]!} acik={oturum === "ydt"} v={v} d={d} g={g} netler={netler} grup={grup} toplam={toplamNet(oturumlar[2]!.bolumler)}
                ek={<label className="mb-2 block text-sm font-semibold">Yabancı dil <span className="font-normal text-soluk">(yalnızca DİL puanı için)</span>
                  <select className="alan mt-1 max-w-xs" value={d.dil} onChange={(e) => g({ dil: e.target.value })}>
                    {TESTLER["DİL"].filter((k) => k.startsWith("ydt_") && v.testler[k]).map((k) => <option key={k} value={k}>{v.testler[k]!.ad}</option>)}
                  </select></label>}
                ileri={<a className="btn-sade lg:hidden" href="#sonuc-baslik">Sonucu gör ↓</a>} />
            </div>
            <NetPaneli o={oturumlar[1]!} acik={oturum === "ayt"} v={v} d={d} g={g} netler={netler} grup={grup} toplam={toplamNet(oturumlar[1]!.bolumler)}
              goster={(k) => alan === "hepsi" || TESTLER[alan].includes(k) || (d.dy[k] ?? [0, 0]).some((x) => x > 0)}
              ek={<div role="group" aria-label="AYT alanın" className="flex flex-wrap items-center gap-2 text-sm"><span className="font-semibold">Alanın:</span>
                {AYT_ALANLARI.map(([x, ad]) => <button key={x} type="button" className="hap" aria-pressed={alan === x} onClick={() => setAlan(x)}>{ad}</button>)}</div>}
              ileri={<button className="btn-sade lg:hidden" onClick={() => sonrakiOturum("ydt")}>YDT netlerine geç →</button>} />
          </div>
          {diplomaAlani(false)}
          {!v.agirlik && (
            <p className="mt-4 border-l-4 border-hedef bg-marka-zemin p-3 text-sm" role="status">
              <b>Resmî ağırlıklar bekleniyor.</b> Netten puana geçmek için ÖSYM {PUAN_YILI}-YKS Kılavuzu&apos;ndaki puan türü katsayıları gerekiyor; başka sitelerin katsayılarını kullanmıyoruz.
              Netlerin kaydedildi. Puanını biliyorsan <button className="-my-3 min-h-11 font-semibold underline underline-offset-4" onClick={() => g({ mod: "puan" })}>Puanımı biliyorum</button> ile sıranı hemen görebilirsin.
            </p>)}
        </section>
      )}

      {/* Netleri girerken sonuç aşağıda kalır: alt menünün üstünde kısa özet (yalnız sonuç varken ve sonuç alanı ekranda değilken) */}
      {d.mod === "net" && sira && !sonucGorunur && (
        <div className="yazdirma fixed inset-x-2 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-kose border border-metin bg-kart px-3 py-1.5 shadow-lg md:bottom-3" data-yapiskan-sonuc>
          <p className="text-sm">{pt} sıran <b className="rakam text-lg">{sira.disarida === "ustte" ? `ilk ${sayi(sira.ust)} içinde` : sira.disarida === "altta" ? `${sayi(sira.alt)} ve sonrası` : `≈ ${sayi(sira.tahmin)}`}</b></p>
          <a href="#sonuc-baslik" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Sonucu gör ↓</a>
        </div>)}

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          <section id="sonuc-alani" aria-labelledby="sonuc-baslik" className="scroll-mt-20">
            <h2 id="sonuc-baslik" className="ust mb-2">Sonuç · tüm puan türleri</h2>
            {/* Mobilde sütun başlıkları yok: büyük sayının ne olduğu bir kez yazılır */}
            <p className="mb-2 text-xs text-soluk sm:hidden">Büyük sayı yaklaşık <b className="text-metin">başarı sıran</b>; altında sınav puanı ve yerleştirme puanı (sınav puanı + diploma notu katkısı).</p>
            <div className="overflow-hidden rounded-kose border border-cizgi bg-kart">
              <div aria-hidden className="hidden grid-cols-[4rem_8rem_8rem_1fr] gap-x-3 border-b border-cizgi px-3 py-2 text-xs text-soluk sm:grid">
                <span>Puan türü</span><span>Sınav puanı</span><span>Yerleştirme puanı</span><span>Başarı sırası (yaklaşık)</span>
              </div>
              <div role="group" aria-label="Programlar ve hedef için puan türü seç"><ul className="divide-y divide-cizgi" aria-live="polite">
                {SONUC_SIRASI.map((x) => {
                  const s = sonuclar[x], secili = x === pt && !!s?.sira;
                  return (
                    <li key={x} data-pt={x}>
                      <button type="button" aria-pressed={secili} disabled={!s?.sira} onClick={() => g({ pt: x })}
                        className={`grid w-full grid-cols-[3.5rem_1fr] items-baseline gap-x-3 border-l-4 px-3 py-3 text-left sm:grid-cols-[4rem_8rem_8rem_1fr] ${secili ? "border-hedef bg-marka-zemin" : "border-transparent enabled:hover:bg-marka-zemin"}`}>
                        <span className="row-span-2 text-base font-extrabold sm:row-span-1">{x}{s?.tahmini && <span className="mt-0.5 block w-fit rounded-full border border-cizgi px-1.5 text-[10px] font-semibold text-soluk" data-tahmin title="Ölçek resmî dağılımdan tahmin edildi">tahmin</span>}</span>
                        <span className="text-xl font-bold sm:order-1" data-sira={s?.sira?.tahmin ?? ""}>
                          <span className="sr-only">başarı sırası </span>{s?.sira ? <SiraYazisi s={s.sira} /> : "—"}</span>
                        <span className="text-xs text-soluk sm:contents">
                          {/* Yerleştirme puanı girildiyse mobilde boş "Ham —" gösterme */}
                          <span className={`sm:inline sm:text-base sm:text-metin ${s && s.ham == null ? "hidden" : ""}`}><span className="sm:sr-only">Sınav </span><PuanYazisi p={s?.ham ?? null} aralik={s?.hamAralik} veri="ham" /></span>
                          <span className={`sm:hidden ${s && (s.ham == null || s.yer == null) ? "hidden" : ""}`}> · </span>
                          <span className={`sm:text-base sm:text-metin ${s && s.yer == null && s.ham != null ? "max-sm:hidden" : ""}`}><span className="sm:sr-only">Yerleştirme </span><PuanYazisi p={s?.yer ?? null} aralik={s?.yerAralik} veri="yer" /></span>
                        </span>
                      </button>
                    </li>);
                })}
              </ul></div>
            </div>
            <p className="mt-2 text-xs text-soluk">
              Sınav puanı: {d.mod === "puan" ? (d.cins === "ham" ? "senin girdiğin" : "yerleştirme puanı seçiliyken ayrıca gösterilmez") : olcekTahmini ? "netlerinden; kılavuz ağırlıkları ve resmî sayılardan tahmin edilen 100–500 ölçeğiyle (≈ orta değer, parantezde aralık)" : "netlerinden, ÖSYM ağırlıklarıyla"} ·
              Yerleştirme: {d.mod === "puan" && d.cins === "yer" ? "senin girdiğin" : `sınav puanı + OBP × 0,12 (ÖSYM ${PUAN_YILI}-YKS Kılavuzu)`} ·
              Sıra: ÖSYM {v?.yil ?? PUAN_YILI}-YKS Sayısal Bilgiler, {sonuc?.dagilim ?? "yerleştirme"} puanı dağılımı.
              {sonucSayisi > 1 && <> Bir satıra basınca aşağıdaki programlar, hedef ve deneme o puan türüne geçer.</>}
            </p>
            {/* Yalnız TYT neti varken: diğer türlerin neden boş olduğu */}
            {(() => {
              // Netleri girilmediği için boş kalan türler (ölçeği kurulamayanların kendi notu var)
              const eksik = d.mod === "net" && v && sonucSayisi > 0 ? SONUC_SIRASI.filter((x) => x !== "TYT" && !sonuclar[x] && !olcekYokHepsi.includes(x)) : [];
              if (!eksik.length) return null;
              const ayt = eksik.filter((x) => x !== "DİL");
              return <p className="mt-2 text-sm" data-ayt-gir>{[ayt.length ? `${ayt.length > 1 ? `${ayt.slice(0, -1).join(", ")} ve ${ayt.at(-1)} sıraları` : `${ayt[0]} sırası`} için AYT netlerini gir` : "", eksik.includes("DİL") ? "DİL sırası için YDT netini gir" : ""].filter(Boolean).join("; ")}.</p>;
            })()}
            {sonucSayisi === 0 && v && <p className="mt-2 text-sm">{d.mod === "puan" ? "Sonucu görmek için yukarıya en az bir puan gir." : v.agirlik ? "Netlerini girince sonuç burada görünür." : "Netten puana hesap resmî ağırlıklar gelince açılacak."}</p>}
            {d.mod === "net" && v && olcekYok.length > 0 && <p className="mt-2 text-sm" data-olcek-yok>{olcekYok.join(" ve ")} için resmî verilerden güvenilir ölçek kurulamadı; bu {olcekYok.length > 1 ? "türlerde" : "türde"} netten puan gösterilmiyor. Puanını biliyorsan <button className="-my-3 min-h-11 font-semibold underline underline-offset-4" onClick={() => g({ mod: "puan" })}>Puanımı biliyorum</button> ile sıranı görebilirsin.</p>}
            {sonuc?.dagilim === "sınav" && sira && <p className="mt-2 text-sm text-soluk">Diploma notu girmediğin için sıra OBP katılmamış sınav puanı dağılımından hesaplandı; diploma notunu eklersen yerleştirme sırasına geçer.</p>}
            <p className="mt-2 text-sm text-soluk">{SAPMA_NOTU} Program sıraları {SIRA_YILI} yılına aittir; kıyas yön göstericidir.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={programAdresi} onClick={programlaraGit} aria-disabled={!sira} tabIndex={sira ? undefined : -1} className={`btn-ana yazdirma ${sira ? "" : "pointer-events-none opacity-45"}`}>
                {sira ? `${pt} sırasıyla programları gör` : "Bu sırayla programları gör"}</Link>
              <button className="btn-sade yazdirma" onClick={paylas}>{kopya ? "Bağlantı kopyalandı" : "Paylaş"}</button>
              <button className="btn-sade yazdirma" onClick={() => window.print()}>Yazdır</button>
              <button className="btn-sade yazdirma" disabled={benimPuan == null} onClick={kaydet}>Deneme olarak kaydet{benimPuan != null ? ` (${pt})` : ""}</button>
            </div>
          </section>

          {d.mod === "net" && v?.agirlikYuzde && <AraDeger v={v} netler={netler} grup={grup} dil={d.dil} pt={d.pt} dy={d.dy} />}

          {sira && <UygunOnizleme pt={pt} sira={sira.tahmin} u={uygun} adres={programAdresi} git={programlaraGit} />}
          {/* Hesap sonucunun ve uygun programların altında; giriş alanlarından ve düğmelerden uzak */}
          {sira && <AdSlot yer="sonuc" className="mt-10" />}

          <section aria-labelledby="hedef-baslik" className="mt-10">
            <h2 id="hedef-baslik" className="ust mb-2">Hedefe ne kadar var?</h2>
            {liste.length ? (
              <label className="block text-sm font-semibold">Tercih listenden bir program seç
                <select className="alan mt-1" value={d.hedef} onChange={(e) => g({ hedef: e.target.value })}>
                  <option value="">Program seç</option>
                  {liste.map((k) => { const p = harita?.get(k.kod); return <option key={k.kod} value={k.kod}>{p ? `${p.ad} – ${p.uni} (${p.pt})` : k.kod}</option>; })}
                </select></label>
            ) : <p className="text-sm text-soluk">Önce <Link className="underline underline-offset-4" href="/">program arayıp</Link> tercih listene ekle; burada o programın tabanıyla kıyaslarsın.</p>}
            {hedefProgram && hedefPt && (
              <div className="mt-3 border-l-4 border-surpriz bg-kart p-4 text-sm">
                <p className="font-semibold">{hedefProgram.ad} · {hedefProgram.uni}</p>
                <p className="mt-1">{hedefPt} puanıyla · {PUAN_YILI} taban puanı <b className="rakam">{puanBicim(hedefPuan)}</b> · {SIRA_YILI} başarı sırası <b className="rakam">{sayi(hedefProgram.sira)}</b></p>
                {hedefSonuc == null && <p className="mt-2 text-soluk">Kıyas için {d.mod === "puan" ? `yukarıya ${hedefPt} puanını gir` : `${hedefPt} puanına giren netleri tamamla`}.</p>}
                {hedefSonuc && hedefSonuc.yer == null && hedefSonuc.ham != null && <p className="mt-2 text-soluk">Taban, yerleştirme puanıdır (OBP dahil). Diploma notunu girersen kıyas daha doğru olur.</p>}
                {hedefBenim != null && hedefPuan != null && (
                  <p className="mt-2 text-base">{hedefBenim >= hedefPuan
                    ? <>{hedefPt} puanın tabanın <b className="rakam">{puanBicim(hedefBenim - hedefPuan)}</b> puan üstünde.</>
                    : <>Tabana <b className="rakam">{puanBicim(hedefPuan - hedefBenim)}</b> puan eksiğin var{v && hedefProgram.sira ? <> (o yılın sırasıyla yaklaşık <b className="rakam">{puanBicim(siradanPuan(v.yerlestirmeDagilim[hedefPt], hedefProgram.sira))}</b> yerleştirme puanına denk).</> : "."}</>}</p>)}
                {d.mod === "net" && (hedefAgirlik
                  ? oneriler.length ? <><ul className="mt-2 list-disc pl-5">{oneriler.map((o, i) => <li key={i}>{Object.keys(o.artis).length
                      ? Object.entries(o.artis).map(([k, x]) => `${v!.testler[k]!.ad} +${x.toLocaleString("tr-TR")} net`).join(", ").replace(/, ([^,]*)$/, " ve $1") : "Mevcut netlerin yetiyor"} <span className="text-soluk">(≈ <span className="rakam">{puanBicim(o.yeniPuan)}</span>)</span></li>)}</ul>{hedefSonuc?.tahmini && <p className="mt-1 text-xs text-soluk">Öneriler tahmini ölçeğin orta değeriyle hesaplandı.</p>}</>
                    : <p className="mt-2 text-soluk">Kalan soru sayısıyla bu farkı kapatan bir seçenek yok: tüm testlerde tam net bile yetmiyor.</p>
                  : <p className="mt-2 text-soluk">“Hangi testte kaç net?” önerisi resmî ağırlıklar gelince açılacak.</p>)}
              </div>)}
          </section>

          {v && <SiradanPuan v={v} />}

          <details className="mt-10 border-t border-cizgi pt-4">
            <summary className="min-h-11 font-semibold">Nasıl hesaplandı?</summary>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
              <li>Net = doğru − yanlış ÷ 4 (dört yanlış bir doğruyu götürür). İptal edilen sorular hesaba girmez: net, testin geçerli soru sayısını aşamaz; bir kitapçıkta doğru ve yanlış toplamı kitapçıktaki soru sayısını aşamaz.</li>
              <li>Standart puan (SP) = 50 + 10 × (net − ortalama) ÷ standart sapma. Ortalama ve standart sapmalar son sınıf adaylarına göredir ({v?.kaynak ?? "ÖSYM Sayısal Bilgiler"}).</li>
              <li>Ağırlıklı standart puan (A-SAY, A-EA …) = her testin SP&apos;si × puan türündeki yüzde ağırlığı, toplamı ({v?.agirlikKaynak ?? `ÖSYM ${PUAN_YILI}-YKS Kılavuzu`}). ÖSYM bu ara değeri, o puan türünde en küçüğü 100, en büyüğü 500 olacak biçimde doğrusal dönüştürür.
                <b> 100–500 dönüşüm sabitleri ÖSYM tarafından yayımlanmıyor; gerçek sonuç belgeleriyle ölçekleniyor.</b> {!v?.agirlik ? "Ölçek henüz eklenmedi; bu yüzden netten puan değil, yalnızca ağırlıklı standart puan gösteriliyor." : !olcekTahmini ? "Ölçek gerçek sonuç belgeleriyle kuruldu." : <OlcekDayanak v={v} />}
                {v?.agirlikYuzde && <AgirlikTablosu v={v} dil={d.dil} />}</li>
              <li>OBP = diploma notu × 5. Yerleştirme puanına OBP × 0,12 eklenir (ÖSYM {PUAN_YILI}-YKS Kılavuzu); geçen yıl bir programa yerleştiysen katsayı yarıya iner, OBP × 0,06 ({PUAN_YILI} tercih kılavuzu s.3, madde 1.3).</li>
              <li>Sıra: ÖSYM&apos;nin yayımladığı yığınsal dağılım tablosunda (“bu puan ve üstünde kaç aday var”) puanının düştüğü 20 puanlık dilim bulunur; dilim içinde aday sayısı doğrusal ve log-doğrusal olarak tahmin edilir; aralık bu iki tahminin %5 genişletilmiş uçlarıdır. Resmî tablonun eşiklerinden biri çıkarılarak yapılan sınamada gerçek sıra 200 denemenin 198'inde bu aralıkta kaldı.</li>
              <li>Programlarla kıyas: program sayfalarındaki başarı sıraları {SIRA_YILI} yılına aittir (kılavuzda bir önceki yılın sırası yayımlanır).</li>
            </ol>
          </details>
        </div>

        <aside aria-labelledby="deneme-baslik" className="min-w-0 lg:border-l lg:border-cizgi lg:pl-6">
          <h2 id="deneme-baslik" className="ust mb-2">Deneme takibi · {pt}</h2>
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

/** Ters yön: hedeflenen başarı sırası için her puan türünde yaklaşık yerleştirme puanı (aynı ÖSYM dağılımı) */
function SiradanPuan({ v }: { v: HesapVerisi }) {
  const [s, setS] = useState("");
  const n = Number(s.replace(/\D/g, "")) || null;
  return (
    <section aria-labelledby="ters-baslik" className="mt-10">
      <h2 id="ters-baslik" className="ust mb-2">Hedef sıra için gereken puan</h2>
      <label className="block max-w-xs text-sm font-semibold">Hedeflediğin başarı sırası
        <input className="alan rakam mt-1" inputMode="numeric" enterKeyHint="done" autoComplete="off" placeholder="Örn. 50.000" value={n ? n.toLocaleString("tr-TR") : ""}
          onChange={(e) => setS(e.target.value.slice(0, 11))} /></label>
      {n && <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-kose border border-cizgi bg-cizgi sm:grid-cols-5" data-ters>
        {SONUC_SIRASI.map((x) => {
          const d = v.yerlestirmeDagilim[x], p = siradanPuan(d, n), son = d[d.length - 1]!;
          return <li key={x} className="bg-kart p-3"><span className="block text-xs font-bold">{x}</span>
            <span className="rakam text-lg font-bold" data-puan={p ?? ""}>{n > son[1] ? <>&lt; {puanBicim(son[0])}</> : <>≈ {puanBicim(p)}</>}</span></li>;
        })}
      </ul>}
      <p className="mt-2 text-xs text-soluk">Yerleştirme puanı (OBP dahil). ÖSYM {v.yil}-YKS Sayısal Bilgiler&apos;deki 20 puanlık dağılımda doğrusal ara değer; dilim içinde birkaç puan sapabilir. Gelecek yılın puan ölçeği farklı olabilir.</p>
    </section>
  );
}

const AD_KISA: Record<string, string> = { ydt: "YDT" };
const s1 = (x: number | undefined) => (x == null ? "—" : x.toLocaleString("tr-TR", { maximumFractionDigits: 1 }));
/** Tahmini ölçeğin dayanakları: puan = a × (ağırlıklı standart puan) + b */
function OlcekDayanak({ v }: { v: HesapVerisi }) {
  const turler = SONUC_SIRASI.filter((x) => v.olcek?.[x]?.yontem === "tahmin");
  const yok = SONUC_SIRASI.filter((x) => v.agirlikYuzde?.[x] && !v.agirlik?.[x]);
  return (
    <span className="mt-1 block" data-olcek-dayanak>
      ÖSYM bu sabitleri yayımlamaz; gerçek sonuç belgesi gelirse kesinleşir. O zamana kadar {turler.join(", ")} için ölçek ÖSYM {v.yil}-YKS Sayısal Bilgiler&apos;deki resmî sayılardan tahmin edildi (puan = a × ağırlıklı standart puan + b):
      <span className="mt-1 block">1) Tam net 500 eder: her puan türünde 500 alan aday var. 2) Ortalama aday, yığınsal dağılımdan çıkan ortalama puanı alır ({turler.map((x) => `${x} ${s1(v.olcek![x]!.dayanak?.ortalamaPuan)}`).join(", ")}). 3) Sınama: 0 net en küçük puan olan 100&apos;e yakın düşmeli ({turler.map((x) => `${x} ${s1(v.olcek![x]!.dayanak?.sifirPuan)}`).join(", ")}).</span>
      <span className="mt-1 block">Bu yüzden netten puan “≈ orta değer (alt–üst)” diye ve “tahmin” etiketiyle gösterilir; sıra aralığın iki ucundan hesaplanıp genişletilir. “Hedefe kaç net” orta değeri kullanır.{yok.length > 0 && <> {yok.join(" ve ")} için üç dayanak tutarlı çıkmadı; güvenilir ölçek kurulamadığından netten puan gösterilmiyor.</>}</span>
    </span>
  );
}
/** Kılavuz Tablo 1C/1E yüzde ağırlıkları: satır test, sütun puan türü */
function AgirlikTablosu({ v, dil }: { v: HesapVerisi; dil: string }) {
  const turler = SONUC_SIRASI.filter((x) => v.agirlikYuzde?.[x]);
  const testler = [...new Set(turler.flatMap((x) => Object.keys(ptAgirliklari(v, x, dil)!)))];
  return (
    <div className="relative mt-2 overflow-x-auto">
      <table className="min-w-[24rem] border-collapse text-left text-xs" data-agirlik-tablosu>
        <caption className="mb-1 text-left text-soluk">Yüzde ağırlıklar · {v.agirlikKaynak}</caption>
        <thead><tr className="border-b border-metin"><th scope="col" className="py-1 pr-3 font-semibold">Test</th>{turler.map((x) => <th key={x} scope="col" className="px-2 text-right font-semibold">{x}</th>)}</tr></thead>
        <tbody>{testler.map((k) => (
          <tr key={k} className="border-b border-cizgi"><th scope="row" className="py-1 pr-3 font-normal">{v.testler[k]?.ad ?? AD_KISA[k] ?? k}{k.startsWith("tyt_") ? " (TYT)" : ""}</th>
            {turler.map((x) => { const w = ptAgirliklari(v, x, dil)![k]; return <td key={x} className="rakam px-2 text-right">{w == null ? "" : `%${netYaz(w)}`}</td>; })}</tr>))}</tbody>
      </table>
    </div>
  );
}

/**
 * Ağırlık ölçeği yokken de kılavuzun ara değeri: puan türü başına ağırlıklı standart puan ve
 * "hangi testin 1 neti daha değerli" (ağırlık × 10 ÷ standart sapma; 100–500 dönüşümü doğrusal olduğu için oran doğru).
 */
function AraDeger({ v, netler, grup, dil, pt, dy }: { v: HesapVerisi; netler: Record<string, { net: number; sinirli: boolean } | null>; grup: StandartGrup; dil: string; pt: PuanTuru; dy: Durum["dy"] }) {
  const [tur, setTur] = useState<PuanTuru>(pt);
  const n = Object.fromEntries(Object.entries(netler).map(([k, x]) => [k, x?.net ?? 0]));
  // Hiç doğru/yanlış girilmemiş türde ara değer gösterilmez ("—")
  const eksik = (w: Record<string, number>) => Object.keys(w).some((k) => netler[k] === null) || !Object.keys(w).some((k) => girildi(dy, k));
  const deger = netDegerleri(v.testler, ptAgirliklari(v, tur, dil), grup), enCok = deger[0]?.etki ?? 1;
  return (
    <section aria-labelledby="ara-baslik" className="mt-10">
      <h2 id="ara-baslik" className="ust mb-2">Kılavuzun ara değeri · ağırlıklı standart puan</h2>
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-kose border border-cizgi bg-cizgi sm:grid-cols-5">
        {SONUC_SIRASI.map((x) => { const w = ptAgirliklari(v, x, dil); const a = w && !eksik(w) ? agirlikliStandart(n, v.testler, w, grup) : null;
          return <li key={x} className="bg-kart p-3"><span className="block text-xs font-bold">A-{x}</span><span className="rakam text-lg font-bold" data-apt={a ?? ""}>{a == null ? "—" : netYaz(Math.round(a * 100) / 100)}</span></li>; })}
      </ul>
      <p className="mt-2 text-xs text-soluk">Ortalama aday her puan türünde 50 alır. Bu sayı YKS puanı değildir: ÖSYM onu 100–500 aralığına doğrusal dönüştürür, dönüşüm sabitlerini yayımlamaz. Yaklaşık puanın ve sıran yukarıdaki sonuç tablosunda.</p>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-2">
        <h3 className="text-sm font-bold">Hangi testin 1 neti daha değerli?</h3>
        <label className="text-sm"><span className="sr-only">Puan türü</span>
          <select className="min-h-11 rounded-kose border border-cizgi-alan bg-kart px-2 text-base" value={tur} onChange={(e) => setTur(e.target.value as PuanTuru)}>
            {SONUC_SIRASI.filter((x) => v.agirlikYuzde?.[x]).map((x) => <option key={x} value={x}>{x}</option>)}</select></label>
      </div>
      <ol className="mt-2 space-y-1" data-net-degeri={tur}>
        {deger.map((x) => (
          <li key={x.test} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-2 text-sm">
            <span className="truncate">{v.testler[x.test]!.ad}</span>
            <span aria-hidden className="h-2 rounded-full bg-marka" style={{ width: `${(x.etki / enCok) * 100}%` }} />
            <span className="rakam w-14 text-right text-xs" data-etki={x.etki}>%{Math.round((x.etki / enCok) * 100)}</span>
          </li>))}
      </ol>
      <p className="mt-2 text-xs text-soluk">1 fazla netin {tur} puanına katkısı, en değerli teste göre yüzde. Hesap: ağırlık × 10 ÷ standart sapma (kılavuz ağırlıkları, ÖSYM Sayısal Bilgiler sapmaları). Puana dönüşüm doğrusal olduğu için bu oran puanda da aynıdır; kalan soru sayını da hesaba kat.</p>
    </section>
  );
}

/** Klavyedeki İleri/Enter: aynı oturumdaki sonraki net alanına; sonuncudan sonra oturumun "geç" düğmesine */
function sonrakiAlan(e: TusOlayi) {
  const t = e.target as HTMLElement;
  if (e.key !== "Enter" || t.tagName !== "INPUT") return;
  const bolum = t.closest("section"); if (!bolum) return;
  const alanlar = [...bolum.querySelectorAll<HTMLInputElement>("table input")];
  const i = alanlar.indexOf(t as HTMLInputElement);
  e.preventDefault();
  const sonraki = alanlar[i + 1] ?? bolum.querySelector<HTMLElement>("[data-ileri] button, [data-ileri] a");
  if (sonraki) { sonraki.focus(); if (sonraki instanceof HTMLInputElement) sonraki.select(); }
}

/** Bir oturumun net girişi: kitapçık başlığı, testler, ara toplam. Mobilde yalnızca seçili oturum görünür, masaüstünde hepsi. */
function NetPaneli({ o, acik, v, d, g, netler, grup, toplam, ek, ileri, goster = () => true }: {
  o: { id: Oturum; ad: string; bolumler: Bolum[] }; acik: boolean; v: HesapVerisi; d: Durum; g: (x: Partial<Durum> | ((o: Durum) => Partial<Durum>)) => void;
  netler: Record<string, { net: number; sinirli: boolean } | null>; grup: StandartGrup; toplam: number; ek?: ReactNode; ileri?: ReactNode; goster?: (k: string) => boolean;
}) {
  const baslik = `net-${o.id}`;
  const tasan = o.bolumler.filter((b) => bolumTasiyor(b, d.dy));
  return (
    <section aria-labelledby={baslik} data-oturum={o.id} className={`${acik ? "" : "hidden"} lg:block`}>
      <h3 id={baslik} className="flex items-baseline justify-between border-b-2 border-metin pb-1 text-lg font-extrabold">
        {o.ad}<span className="text-sm font-semibold">Toplam <span className="rakam" data-toplam>{netYaz(toplam)}</span> net</span></h3>
      {ek && <div className="mt-3">{ek}</div>}
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[18rem] border-collapse text-left text-sm" onKeyDown={sonrakiAlan}>
          <thead><tr className="border-b border-cizgi text-xs text-soluk"><th scope="col" className="py-2 pr-2 font-medium">Test</th><th scope="col" className="w-[4.5rem] text-right font-medium">Doğru</th><th scope="col" className="w-[4.5rem] text-right font-medium">Yanlış</th><th scope="col" className="w-16 pr-1 text-right font-medium">Net</th></tr></thead>
          {o.bolumler.map((b) => {
            const gorunen = b.testler.filter(goster);
            if (!gorunen.length) return null;
            const cok = b.testler.length > 1;
            return (
              <tbody key={b.ad} data-bolum={b.ad} className="border-b border-cizgi">
                {cok && <tr><th scope="rowgroup" colSpan={4} className="pt-3 pb-1 text-left text-xs font-semibold">
                  {b.ad.replace(/^AYT /, "")} <span className="font-normal text-soluk" data-kitapcik>{kitapcikEtiketi(b, v.yil)}</span></th></tr>}
                {gorunen.map((k) => {
                  const t = v.testler[k]; if (!t) return null;
                  const sinir = t.soru + b.iptal, [a, y] = d.dy[k] ?? [0, 0], n = netler[k];
                  const deg = (i: 0 | 1, s: string) => {
                    const x = Math.max(0, Math.min(sinir, Number(s.replace(/\D/g, "")) || 0));
                    g((o) => { const [a0, y0] = o.dy[k] ?? [0, 0]; return { dy: { ...o.dy, [k]: i === 0 ? [x, y0] : [a0, x] } }; });
                  };
                  const testHatali = a + y > sinir;
                  return (
                    <tr key={k} className={cok ? "" : "border-t border-cizgi"}>
                      <th scope="row" className={`py-1.5 pr-2 font-medium ${cok ? "pl-3" : ""}`}>{t.ad}
                        {!cok && <span className="block text-xs font-normal text-soluk" data-kitapcik>{kitapcikEtiketi(b, v.yil)}</span>}
                        {cok && !b.iptal && <span className="ml-1 text-xs font-normal text-soluk">{t.soru} soru</span>}</th>
                      <td className="text-right"><input aria-label={`${t.ad} doğru`} inputMode="numeric" enterKeyHint="next" className="alan rakam w-16 scroll-mb-32 text-right placeholder:text-soluk" value={a || ""} placeholder="—" onChange={(e) => deg(0, e.target.value)} /></td>
                      <td className="text-right"><input aria-label={`${t.ad} yanlış`} inputMode="numeric" enterKeyHint="next" className="alan rakam w-16 scroll-mb-32 text-right placeholder:text-soluk" value={y || ""} placeholder="—" onChange={(e) => deg(1, e.target.value)} aria-invalid={testHatali} /></td>
                      <td className={`rakam pr-1 text-right font-semibold ${n == null ? "text-surpriz" : ""}`} data-net={n?.net ?? ""}>
                        {n == null ? "fazla" : netYaz(n.net)}{n?.sinirli && <span className="block text-[10px] font-normal text-soluk">en çok</span>}
                        {n != null && <span className="block text-[10px] font-normal whitespace-nowrap text-soluk" data-sp={girildi(d.dy, k) ? standartPuan(n.net, t, grup) : ""} title="Standart puan: 50 + 10 × (net − ortalama) ÷ standart sapma">SP {girildi(d.dy, k) ? netYaz(Math.round(standartPuan(n.net, t, grup) * 100) / 100) : "—"}</span>}</td>
                    </tr>);
                })}
              </tbody>);
          })}
        </table>
      </div>
      {tasan.map((b) => <p key={b.ad} role="alert" className="mt-2 text-sm text-surpriz">{b.ad}: doğru ve yanlış toplamı kitapçıktaki {b.kitapcik} soruyu aşamaz.</p>)}
      <p className="mt-2 text-xs text-soluk">SP: standart puan, netinin ortalamaya göre yeri; puan bundan hesaplanır. Klavyedeki İleri (Enter) tuşu sonraki kutuya geçer.</p>
      {ileri && <div className="mt-3" data-ileri>{ileri}</div>}
    </section>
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
            <span className="text-soluk"> ({SIRA_YILI} son sırası <span className="rakam">{sayi(araligi(sira)[0])}–{sayi(araligi(sira)[1])}</span>, yani senin sıranın %80'i ile %130'u arası; barajı geçilenler)</span></p>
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
