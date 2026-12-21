"use client";
import { useEffect, useId, useRef, useState } from "react";
import { PUAN_TURLERI, programlar, type Program } from "@/lib/data";
import { ayrintiAc, ayrintiKapat, useAyrintiParam } from "@/lib/ayrintiUrl";
import { usePuanTuru } from "@/lib/store";
import { AYRINTI_BASLIGI, AyrintiIcerik, ayrintiOdakla } from "./Ayrinti";
import { Pencere } from "./Pencere";

const KOD = /^\d{9}$/;

/** Önce adayın seçili puan türü, bulunamazsa diğer türler (programlar() önbellekli) */
async function bul(kod: string): Promise<Program | null> {
  const ilk = usePuanTuru.al();
  const sira = [ilk, ...PUAN_TURLERI.filter((t) => t !== ilk)];
  let hata = false;
  for (const t of sira) {
    try {
      const p = (await programlar(t)).find((x) => x.kod === kod);
      if (p) return p;
    } catch { hata = true; }
  }
  if (hata) throw new Error("yüklenemedi");
  return null;
}

/**
 * Adresteki ?ayrinti=KOD'u okuyup program ayrıntısını açar. Kod yoksa hiçbir şey çizmez.
 * Paylaşılan bağlantı doğrudan açılır; geri tuşu, Esc ve "Geri"/"Kapat" ayrintiKapat() ile kapatır.
 * Benzerleri arasında geçiş geçmişe kayıt eklemez (replaceState): bir geri basışı ayrıntıyı kapatır.
 */
export function AyrintiKatmani() {
  const ham = useAyrintiParam();
  const [sonuc, setSonuc] = useState<{ kod: string; p: Program | null; hata?: boolean } | null>(null);
  const baslikId = useId();
  const onceki = useRef<string | null>(null);
  const gecerli = !!ham && KOD.test(ham);

  useEffect(() => {
    if (!ham || !KOD.test(ham)) return;
    let canli = true;
    bul(ham).then((p) => canli && setSonuc({ kod: ham, p }), () => canli && setSonuc({ kod: ham, p: null, hata: true }));
    return () => { canli = false; };
  }, [ham]);

  const s = gecerli && sonuc?.kod === ham ? sonuc : null;
  // Benzerleri'nden geçişte yeni program gelene kadar öncekini göster (iskelet titremesi yok)
  const p = s ? s.p : gecerli && onceki.current && sonuc?.p ? sonuc.p : null;
  useEffect(() => {
    if (!ham) { onceki.current = null; return; }
    if (!p) return;
    if (onceki.current && onceki.current !== p.kod) ayrintiOdakla(baslikId);
    onceki.current = p.kod;
  }, [ham, p, baslikId]);

  if (!ham) return null;
  return (
    <Pencere tur="sayfa" baslik={AYRINTI_BASLIGI} kapat={ayrintiKapat} etiketId={p ? baslikId : undefined}>
      {p ? <AyrintiIcerik key={p.kod} p={p} baslikId={baslikId} gec={(q) => ayrintiAc(q.kod, { degistir: true })} />
        : gecerli && !s ? <div role="status" aria-busy="true" aria-label="Program yükleniyor" className="grid gap-4">
            <div className="h-4 w-40 animate-pulse bg-cizgi" /><div className="h-9 w-4/5 animate-pulse bg-cizgi" />
            <div className="h-28 animate-pulse bg-cizgi" /></div>
        : <div>
            <h3 className="text-xl font-bold">{s?.hata ? "Program bilgileri yüklenemedi" : "Bu kodla program bulunamadı"}</h3>
            <p className="mt-2 max-w-prose text-soluk">
              {s?.hata ? "Bağlantını kontrol edip sayfayı yenile."
                : <>Bağlantıdaki <span className="rakam text-metin">{ham}</span> kodu güncel ÖSYM verisindeki hiçbir programla eşleşmiyor. Kod yanlış yazılmış ya da program kaldırılmış olabilir.</>}
            </p>
            <button className="btn-ana mt-5" onClick={ayrintiKapat}>Kapat</button>
          </div>}
    </Pencere>
  );
}
