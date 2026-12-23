"use client";
import { useEffect, useState } from "react";
import { SIRA_YILI, sayi } from "@/lib/data";
import { PAYLASIM_PARAMETRESI, listeAktar, listeCoz, type AktarmaBicimi, type CozulmusListe } from "@/lib/paylasim";
import { TERCIH_SINIRI, useListe, yaz } from "@/lib/store";
import { useKayitlar } from "@/lib/useKayitlar";

/** Paylaşılan görünüm arama motorlarına girmez: sayfanın kendisi dizinde kalır, ?l= biçimi noindex olur (canonical zaten /tercihlerim/) */
function noindexEkle() {
  if (document.querySelector('meta[name="robots"][data-paylasim]')) return;
  const m = document.createElement("meta");
  m.name = "robots"; m.content = "noindex"; m.dataset.paylasim = "";
  document.head.appendChild(m);
}
function adrestenKaldir() {
  const q = new URLSearchParams(location.search);
  q.delete(PAYLASIM_PARAMETRESI);
  const s = q.toString();
  history.replaceState(history.state, "", location.pathname + (s ? `?${s}` : "") + location.hash);
}

/** /tercihlerim/?l=… ile gelen listeyi önizler; açan kişinin kendi listesi sorulmadan değişmez */
export function PaylasilanListe({ onDurum }: { onDurum: (m: string) => void }) {
  const [gelen, setGelen] = useState<CozulmusListe | null>(null);
  const liste = useListe();
  useEffect(() => {
    const ham = new URLSearchParams(location.search).get(PAYLASIM_PARAMETRESI);
    if (ham === null) return;
    noindexEkle();
    setGelen(listeCoz(ham, TERCIH_SINIRI));
  }, []);
  const { harita, hata } = useKayitlar(gelen?.kayitlar ?? []);
  if (!gelen) return null;

  // Güncel veride bulunmayan (kapanmış / kodu değişmiş) programlar aktarılmaz
  const bulunan = harita ? gelen.kayitlar.filter((k) => harita.get(k.kod)?.pt === k.pt) : [];
  const eskimis = harita ? gelen.kayitlar.length - bulunan.length : 0;
  const atlanan = gelen.bozuk + eskimis;
  const yukleniyor = gelen.kayitlar.length > 0 && !harita && !hata;
  const kapat = () => { adrestenKaldir(); setGelen(null); };
  const aktar = (bicim: AktarmaBicimi) => {
    if (bicim === "yerine" && liste.length && !window.confirm(`Kendi listendeki ${liste.length} tercih silinip yerine paylaşılan ${bulunan.length} program konulsun mu?`)) return;
    const s = listeAktar(liste, bulunan, bicim, TERCIH_SINIRI);
    yaz("liste", s.liste);
    const ekler = [s.zatenVar ? `${s.zatenVar} program zaten listendeydi` : "", s.sigmadi ? `${s.sigmadi} program ${TERCIH_SINIRI} sınırına sığmadı` : ""].filter(Boolean).join(", ");
    onDurum(`${s.eklenen} program listene ${bicim === "yerine" ? "aktarıldı" : "eklendi"}${ekler ? ` (${ekler})` : ""}.`);
    kapat();
    requestAnimationFrame(() => document.querySelector<HTMLElement>("main h1")?.focus());
  };

  return (
    <section data-paylasilan aria-labelledby="paylasilan-baslik" className="yazdirma mt-6 rounded-2xl border-2 border-vurgu p-4 sm:p-5">
      <h2 id="paylasilan-baslik" className="text-lg font-bold">Paylaşılan liste (<span className="rakam">{harita ? bulunan.length : gelen.kayitlar.length}</span> program)</h2>
      <p className="mt-1 max-w-prose text-sm text-soluk">Biri sana tercih listesini gönderdi. Bağlantıda yalnızca program kodları ve sıraları var; kimin gönderdiği, puanı ya da sırası yok. Aktarınca Güvenli, Hedef ve İddialı etiketleri senin başarı sıranla hesaplanır.</p>
      {(atlanan > 0 || gelen.kirpilan > 0) && <ul data-paylasim-uyari className="mt-3 grid gap-1 border-l-2 border-vurgu pl-3 text-sm">
        {gelen.bozuk > 0 && <li><span className="rakam">{gelen.bozuk}</span> kod okunamadı (bağlantı bozuk ya da eksik kopyalanmış); atlandı.</li>}
        {eskimis > 0 && <li><span className="rakam">{eskimis}</span> program güncel veride yok (kapanmış ya da kodu değişmiş); atlandı.</li>}
        {gelen.kirpilan > 0 && <li>Bağlantıda {TERCIH_SINIRI} programdan fazlası vardı; ilk <span className="rakam">{TERCIH_SINIRI}</span> program alındı, <span className="rakam">{gelen.kirpilan}</span> program kırpıldı.</li>}
      </ul>}
      {hata ? <p role="alert" className="mt-3">Program bilgileri yüklenemedi; sayfayı yenile.</p>
        : yukleniyor ? <div className="mt-3 h-24 animate-pulse rounded-kose bg-cizgi" />
        : bulunan.length ? <ol className="mt-3 max-h-80 overflow-y-auto border-y border-cizgi text-sm">
          {bulunan.map((k, i) => { const p = harita!.get(k.kod)!; return (
            <li key={k.kod} className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 border-b border-cizgi py-2 last:border-b-0">
              <span className="rakam font-bold">{i + 1}</span>
              <span className="min-w-0"><b className="font-semibold">{p.ad}</b> <span className="text-soluk">– {p.uni} ({p.sehir}) · <span className="rakam">{p.kod}</span> · {SIRA_YILI} sırası <span className="rakam">{sayi(p.sira)}</span></span></span>
            </li>); })}
        </ol> : <p className="mt-3">Bu bağlantıda aktarılabilecek program kalmadı.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {bulunan.length > 0 && (liste.length === 0
          ? <button className="btn-ana" onClick={() => aktar("yerine")}>Listeme aktar</button>
          : <>
            <button className="btn-ana" onClick={() => aktar("sona")}>Listemin sonuna ekle</button>
            <button className="btn-sade" onClick={() => aktar("yerine")}>Listemin yerine koy</button>
          </>)}
        <button className="btn-sade" onClick={kapat}>{bulunan.length ? "Vazgeç" : "Kapat"}</button>
      </div>
      {bulunan.length > 0 && liste.length > 0 && <p className="mt-2 text-sm text-soluk">Kendi listende <span className="rakam">{liste.length}</span> tercih var; sen seçmeden değişmez.</p>}
    </section>
  );
}
