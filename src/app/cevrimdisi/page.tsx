import type { Metadata } from "next";
export const metadata: Metadata = { title: "Bağlantı yok – Üniversite Yolu", description: "İnternet bağlantısı yok; kayıtlı tercih listen bu cihazda.", robots: { index: false } };
export default function Cevrimdisi() {
  return (
    <div className="yazi">
      <p className="ust">Çevrimdışı</p>
      <h1>Bağlantı yok; kayıtlı tercih listen burada</h1>
      <p className="text-soluk">Bu sayfayı daha önce açmadığın için bağlantısız gösteremiyoruz. Tercih listen ve deneme kayıtların bu cihazda duruyor; daha önce açtığın puan türlerinde arama da çalışır.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {/* Tam sayfa geçişi: bağlantısızken önbellekteki sayfa açılır */}
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/tercihlerim/`} className="btn-ana no-underline">Tercih listem</a>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/hesapla/`} className="btn-sade no-underline">Puan hesapla</a>
        <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/`} className="btn-sade no-underline">Program ara</a>
      </div>
    </div>
  );
}
