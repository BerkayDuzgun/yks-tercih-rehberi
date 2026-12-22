import type { Metadata } from "next";
import Link from "next/link";
import { BulunamadiOneri } from "@/components/BulunamadiOneri";
export const metadata: Metadata = { title: "Sayfa bulunamadı – Üniversite Yolu", description: "Aradığın sayfa bulunamadı.", robots: { index: false } };
export default function Yok() {
  return (
    <div className="yazi">
      <p className="ust"><span className="rakam">404</span> · Sayfa yok</p>
      <h1>Bu sayfa bulunamadı</h1>
      <p className="text-soluk">Adres değişmiş veya yanlış yazılmış olabilir. Tercih listen bu cihazda duruyor, bir şey kaybolmadı.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/" className="btn-ana no-underline">Program aramaya dön</Link>
        <Link href="/tercihlerim/" className="btn-sade no-underline">Tercih listem</Link>
      </div>
      <BulunamadiOneri />
    </div>
  );
}
